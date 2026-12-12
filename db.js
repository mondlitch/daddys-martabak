// Storage driver: Supabase (when env vars set) or local JSON fallback.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "data", "store.json");
const UPLOAD_DIR = path.join(ROOT, "uploads");
const BUCKET = process.env.SUPABASE_BUCKET || "item-photos";

const CATEGORY_ICON = { sweet: "manis", savoury: "telur", special: "dubai", indo: "indo" };
const CATEGORIES = Object.keys(CATEGORY_ICON);

const DEFAULT_SETTINGS = {
  announcement: "Pre-order at least 1 week in advance · Christchurch, NZ · Order via Instagram DM",
  minPreorderDays: 7,
  whatsapp: "",
  hours: "",
  pickupNote: ""
};

// ---------- helpers ----------
function slugId(name) {
  const s = String(name || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
  return s + "-" + crypto.randomBytes(3).toString("hex");
}

// Read starter data from menu-data.js (the same file the static site uses).
function loadSeed() {
  const src = fs.readFileSync(path.join(ROOT, "menu-data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { timeout: 1000 });
  const w = sandbox.window;
  const items = (w.MENU || []).map((m, i) => ({
    id: m.id, name: m.name, cat: m.cat, price: Number(m.price) || 0,
    desc: m.desc || "", tag: m.tag || "", icon: m.icon || CATEGORY_ICON[m.cat] || "manis",
    img: m.img || "", available: true, sort_order: (i + 1) * 10
  }));
  const S = w.SITE || {};
  const settings = { ...DEFAULT_SETTINGS, announcement: S.announcement || DEFAULT_SETTINGS.announcement,
    whatsapp: S.whatsapp || "", hours: S.hours || "" };
  return { items, settings };
}

// Validate/normalise item input. partial=true for updates.
function cleanItem(input, partial) {
  const out = {}; const errors = [];
  const has = (k) => Object.prototype.hasOwnProperty.call(input, k);
  if (!partial || has("name")) {
    const name = String(input.name || "").trim();
    if (!name || name.length > 80) errors.push("name"); else out.name = name;
  }
  if (!partial || has("cat")) {
    if (!CATEGORIES.includes(input.cat)) errors.push("cat"); else out.cat = input.cat;
  }
  if (!partial || has("price")) {
    const p = Number(input.price);
    if (!Number.isFinite(p) || p < 0 || p > 10000) errors.push("price"); else out.price = Math.round(p * 100) / 100;
  }
  if (has("desc")) out.desc = String(input.desc || "").trim().slice(0, 300);
  if (has("tag")) out.tag = String(input.tag || "").trim().slice(0, 24);
  if (has("img")) {
    const img = String(input.img || "").trim();
    if (img && !/^(https:\/\/|\/uploads\/|assets\/)/.test(img)) errors.push("img"); else out.img = img.slice(0, 500);
  }
  if (has("available")) out.available = input.available === true || input.available === "true";
  if (has("sort_order")) out.sort_order = parseInt(input.sort_order, 10) || 0;
  if (out.cat) out.icon = CATEGORY_ICON[out.cat];
  return { item: out, errors };
}

function cleanSettings(input) {
  const out = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(input, k);
  if (has("announcement")) out.announcement = String(input.announcement || "").trim().slice(0, 200);
  if (has("minPreorderDays")) out.minPreorderDays = Math.max(0, Math.min(60, parseInt(input.minPreorderDays, 10) || 0));
  if (has("whatsapp")) out.whatsapp = String(input.whatsapp || "").replace(/[^0-9]/g, "").slice(0, 16);
  if (has("hours")) out.hours = String(input.hours || "").trim().slice(0, 120);
  if (has("pickupNote")) out.pickupNote = String(input.pickupNote || "").trim().slice(0, 200);
  return out;
}

const sortItems = (a, b) => (a.sort_order || 0) - (b.sort_order || 0) || String(a.name).localeCompare(b.name);

// ---------- Local JSON driver ----------
function localDriver() {
  let cache = null;
  function load() {
    if (cache) return cache;
    if (fs.existsSync(DATA_FILE)) {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    } else {
      cache = loadSeed();
      persist();
    }
    return cache;
  }
  function persist() {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    const tmp = DATA_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(cache, null, 2));
    fs.renameSync(tmp, DATA_FILE);
  }
  return {
    mode: "local",
    async getSettings() { return { ...DEFAULT_SETTINGS, ...load().settings }; },
    async updateSettings(s) { const d = load(); d.settings = { ...DEFAULT_SETTINGS, ...d.settings, ...s }; persist(); return d.settings; },
    async listItems() { return load().items.slice().sort(sortItems); },
    async getItem(id) { return load().items.find((i) => i.id === id) || null; },
    async createItem(it) {
      const d = load();
      const maxSort = d.items.reduce((m, i) => Math.max(m, i.sort_order || 0), 0);
      const item = { id: slugId(it.name), desc: "", tag: "", img: "", available: true, sort_order: maxSort + 10, ...it };
      d.items.push(item); persist(); return item;
    },
    async updateItem(id, patch) {
      const d = load(); const i = d.items.findIndex((x) => x.id === id);
      if (i < 0) return null; d.items[i] = { ...d.items[i], ...patch }; persist(); return d.items[i];
    },
    async deleteItem(id) {
      const d = load(); const n = d.items.length; d.items = d.items.filter((x) => x.id !== id); persist(); return d.items.length < n;
    },
    async uploadPhoto(buffer, ext) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      const name = crypto.randomUUID() + "." + ext;
      fs.writeFileSync(path.join(UPLOAD_DIR, name), buffer);
      return "/uploads/" + name;
    }
  };
}

// ---------- Supabase driver ----------
function supabaseDriver() {
  const { createClient } = require("@supabase/supabase-js");
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const toItem = (r) => r && ({ id: r.id, name: r.name, cat: r.cat, price: Number(r.price), desc: r.desc_text || "", tag: r.badge || "",
    icon: r.icon || CATEGORY_ICON[r.cat], img: r.img || "", available: !!r.available, sort_order: r.sort_order || 0 });
  const toRow = (it) => {
    const r = {};
    for (const [k, v] of Object.entries(it)) {
      if (k === "desc") r.desc_text = v; else if (k === "tag") r.badge = v; else r[k] = v;
    }
    return r;
  };
  const toSettings = (r) => ({ ...DEFAULT_SETTINGS, ...(r ? { announcement: r.announcement || "", minPreorderDays: r.min_preorder_days ?? 7,
    whatsapp: r.whatsapp || "", hours: r.hours || "", pickupNote: r.pickup_note || "" } : {}) });
  const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  return {
    mode: "supabase",
    async getSettings() { return toSettings(must(await sb.from("store_settings").select("*").eq("id", 1).maybeSingle())); },
    async updateSettings(s) {
      const row = { id: 1, updated_at: new Date().toISOString() };
      if ("announcement" in s) row.announcement = s.announcement;
      if ("minPreorderDays" in s) row.min_preorder_days = s.minPreorderDays;
      if ("whatsapp" in s) row.whatsapp = s.whatsapp;
      if ("hours" in s) row.hours = s.hours;
      if ("pickupNote" in s) row.pickup_note = s.pickupNote;
      return toSettings(must(await sb.from("store_settings").upsert(row).select().single()));
    },
    async listItems() { return must(await sb.from("menu_items").select("*").order("sort_order").order("name")).map(toItem); },
    async getItem(id) { return toItem(must(await sb.from("menu_items").select("*").eq("id", id).maybeSingle())); },
    async createItem(it) {
      const last = must(await sb.from("menu_items").select("sort_order").order("sort_order", { ascending: false }).limit(1));
      const row = toRow({ id: slugId(it.name), desc: "", tag: "", img: "", available: true, sort_order: ((last[0] && last[0].sort_order) || 0) + 10, ...it });
      return toItem(must(await sb.from("menu_items").insert(row).select().single()));
    },
    async updateItem(id, patch) {
      const row = { ...toRow(patch), updated_at: new Date().toISOString() };
      return toItem(must(await sb.from("menu_items").update(row).eq("id", id).select().maybeSingle()));
    },
    async deleteItem(id) { return must(await sb.from("menu_items").delete().eq("id", id).select()).length > 0; },
    async uploadPhoto(buffer, ext, mime) {
      const name = "items/" + crypto.randomUUID() + "." + ext;
      must(await sb.storage.from(BUCKET).upload(name, buffer, { contentType: mime, upsert: false }));
      return sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
    }
  };
}

const useSupabase = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
module.exports = { db: useSupabase ? supabaseDriver() : localDriver(), cleanItem, cleanSettings, CATEGORIES, loadSeed };
