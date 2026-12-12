// Daddy's Martabak — storefront + admin API
"use strict";
require("dotenv").config();
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const { db, cleanItem, cleanSettings } = require("./db");

const PROD = process.env.NODE_ENV === "production";
const PORT = parseInt(process.env.PORT, 10) || 3000;
const ROOT = __dirname;

// ---------- config ----------
let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
if (!ADMIN_PASSWORD) {
  if (PROD) { console.error("FATAL: ADMIN_PASSWORD must be set in production."); process.exit(1); }
  ADMIN_PASSWORD = "martabak123";
  console.warn("WARNING: ADMIN_PASSWORD not set — using development default 'martabak123'. Never use this in production.");
}
let SESSION_SECRET = process.env.SESSION_SECRET || "";
if (!SESSION_SECRET) {
  SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  console.warn("WARNING: SESSION_SECRET not set — using a random one (logins reset when the server restarts).");
}
const COOKIE = "dm_admin";
const SESSION_HOURS = 24 * 30; // parents stay signed in for 30 days

// ---------- session helpers (HMAC-signed cookie) ----------
const sign = (data) => crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600e3, n: crypto.randomBytes(8).toString("hex") })).toString("base64url");
  return payload + "." + sign(payload);
}
function verifyToken(tok) {
  if (!tok || typeof tok !== "string" || !tok.includes(".")) return false;
  const [payload, sig] = tok.split(".");
  const expected = sign(payload);
  const a = Buffer.from(sig || ""), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}
function readCookie(req, name) {
  const h = req.headers.cookie || "";
  for (const part of h.split(";")) {
    const i = part.indexOf("="); if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}
const cookieOpts = { httpOnly: true, sameSite: "lax", secure: PROD, path: "/", maxAge: SESSION_HOURS * 3600e3 };
function passwordOk(input) {
  const a = crypto.createHash("sha256").update(String(input || "")).digest();
  const b = crypto.createHash("sha256").update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}
const isAuthed = (req) => verifyToken(readCookie(req, COOKIE));
function requireAuth(req, res, next) {
  if (!isAuthed(req)) return res.status(401).json({ error: "not_signed_in" });
  next();
}

// Simple login rate limit: 10 failed attempts per IP per 15 minutes.
const attempts = new Map();
function rateLimited(ip) {
  const now = Date.now(); const rec = attempts.get(ip);
  if (!rec || now - rec.start > 15 * 60e3) { attempts.set(ip, { start: now, n: 0 }); return false; }
  return rec.n >= 10;
}
const noteFail = (ip) => { const r = attempts.get(ip); if (r) r.n++; };

// ---------- app ----------
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => { res.set("X-Content-Type-Options", "nosniff"); res.set("Referrer-Policy", "strict-origin-when-cross-origin"); next(); });
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Public API
app.get("/api/health", (req, res) => res.json({ ok: true, storage: db.mode }));
app.get("/api/menu", wrap(async (req, res) => {
  const [settings, items] = await Promise.all([db.getSettings(), db.listItems()]);
  res.set("Cache-Control", "no-store");
  res.json({ settings, items });
}));

// Auth
app.post("/api/admin/login", (req, res) => {
  const ip = req.ip;
  if (rateLimited(ip)) return res.status(429).json({ error: "too_many_attempts" });
  if (!passwordOk(req.body && req.body.password)) { noteFail(ip); return res.status(401).json({ error: "wrong_password" }); }
  attempts.delete(ip);
  res.cookie(COOKIE, makeToken(), cookieOpts);
  res.json({ ok: true });
});
app.post("/api/admin/logout", (req, res) => { res.clearCookie(COOKIE, { ...cookieOpts, maxAge: undefined }); res.json({ ok: true }); });
app.get("/api/admin/session", (req, res) => { res.set("Cache-Control", "no-store"); res.json({ authenticated: isAuthed(req), storage: db.mode }); });

// Admin API
app.get("/api/admin/items", requireAuth, wrap(async (req, res) => {
  const [settings, items] = await Promise.all([db.getSettings(), db.listItems()]);
  res.set("Cache-Control", "no-store"); res.json({ settings, items });
}));
app.post("/api/admin/items", requireAuth, wrap(async (req, res) => {
  const { item, errors } = cleanItem(req.body || {}, false);
  if (errors.length) return res.status(400).json({ error: "invalid", fields: errors });
  res.status(201).json(await db.createItem(item));
}));
app.put("/api/admin/items/:id", requireAuth, wrap(async (req, res) => {
  const body = { ...(req.body || {}) }; delete body.id;
  const { item, errors } = cleanItem(body, true);
  if (errors.length) return res.status(400).json({ error: "invalid", fields: errors });
  const updated = await db.updateItem(req.params.id, item);
  if (!updated) return res.status(404).json({ error: "not_found" });
  res.json(updated);
}));
app.patch("/api/admin/items/:id/toggle", requireAuth, wrap(async (req, res) => {
  const cur = await db.getItem(req.params.id);
  if (!cur) return res.status(404).json({ error: "not_found" });
  res.json(await db.updateItem(req.params.id, { available: !cur.available }));
}));
app.delete("/api/admin/items/:id", requireAuth, wrap(async (req, res) => {
  const ok = await db.deleteItem(req.params.id);
  if (!ok) return res.status(404).json({ error: "not_found" });
  res.json({ ok: true });
}));
const MIME_EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/heic": "heic", "image/heif": "heif" };
// Check the file really starts like the image type it claims to be.
function looksLikeImage(buf, mime) {
  if (!buf || buf.length < 12) return false;
  const hex = buf.subarray(0, 12).toString("hex");
  if (mime === "image/jpeg") return hex.startsWith("ffd8ff");
  if (mime === "image/png") return hex.startsWith("89504e470d0a1a0a");
  if (mime === "image/gif") return hex.startsWith("47494638");
  if (mime === "image/webp") return hex.startsWith("52494646") && buf.subarray(8, 12).toString() === "WEBP";
  if (mime === "image/heic" || mime === "image/heif") return buf.subarray(4, 8).toString() === "ftyp";
  return false;
}
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => cb(null, !!MIME_EXT[file.mimetype]) });
app.post("/api/admin/upload", requireAuth, (req, res, next) => {
  upload.single("photo")(req, res, async (err) => {
    try {
      if (err) return res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "file_too_large" : "upload_failed" });
      if (!req.file || !looksLikeImage(req.file.buffer, req.file.mimetype)) return res.status(400).json({ error: "not_an_image" });
      const url = await db.uploadPhoto(req.file.buffer, MIME_EXT[req.file.mimetype], req.file.mimetype);
      res.status(201).json({ url });
    } catch (e) { next(e); }
  });
});
app.put("/api/admin/settings", requireAuth, wrap(async (req, res) => {
  res.json(await db.updateSettings(cleanSettings(req.body || {})));
}));
app.use("/api", (req, res) => res.status(404).json({ error: "not_found" }));

// Static files — only the public site files (never server code, data or .env)
const send = (file) => (req, res) => res.sendFile(path.join(ROOT, file));
app.get(["/", "/index.html"], send("index.html"));
for (const f of ["styles.css", "app.js", "menu-data.js", "admin.css", "admin.js"]) app.get("/" + f, send(f));
app.get(["/admin", "/admin/", "/admin.html"], (req, res) => { res.set("Cache-Control", "no-store"); send("admin.html")(req, res); });
app.use("/assets", express.static(path.join(ROOT, "assets"), { maxAge: "7d" }));
app.use("/uploads", express.static(path.join(ROOT, "uploads"), { maxAge: "30d" }));
app.use((req, res) => res.status(404).send("Not found"));

// Errors
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: "server_error" });
});

app.listen(PORT, () => console.log("Daddy's Martabak running on http://localhost:" + PORT + " (storage: " + db.mode + ")"));
