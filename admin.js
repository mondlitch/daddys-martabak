(function () {
  "use strict";
  var T = {
    en: { title: "Shop Admin", welcome: "Welcome!", password: "Password", signIn: "Sign In", wrongPw: "Wrong password. Please try again.",
      tooMany: "Too many tries. Please wait 15 minutes.", tabMenu: "Menu", tabShop: "Shop Info", addNew: "+ Add New Item",
      toggleHint: "Tap the switch to mark an item Available or Sold Out. It saves straight away.",
      available: "Available", soldOut: "Sold Out", edit: "Edit", del: "Delete", confirmDel: "Delete \"{name}\"? This cannot be undone.",
      saved: "Saved!", deleted: "Deleted", failed: "Not saved — please try again", addTitle: "Add New Item", editTitle: "Edit Item",
      name: "Item name", category: "Category", price: "Price (NZD $)", desc: "Short description", photo: "Photo",
      choosePhoto: "Take / Choose Photo", removePhoto: "Remove photo", availableQ: "Available to order?", cancel: "Cancel", save: "Save",
      uploading: "Uploading photo…", photoTooBig: "Photo is too big (max 5 MB)", photoBad: "That file is not a photo",
      announcement: "Top banner message", minDays: "Minimum days to order ahead", pickup: "Pickup note", hours: "Opening hours",
      whatsapp: "WhatsApp number (numbers only, e.g. 6421…)", viewShop: "View the shop", signOut: "Sign Out", all: "All",
      sweet: "Sweet", savoury: "Savoury", special: "Specials", indo: "Indonesian", noItems: "No items here yet.",
      needName: "Please type a name", needPrice: "Please type a price", noServer: "The admin only works on the live shop server (Render), not on this preview link." },
    id: { title: "Admin Toko", welcome: "Selamat datang!", password: "Kata sandi", signIn: "Masuk", wrongPw: "Kata sandi salah. Coba lagi ya.",
      tooMany: "Terlalu banyak percobaan. Tunggu 15 menit.", tabMenu: "Menu", tabShop: "Info Toko", addNew: "+ Tambah Menu",
      toggleHint: "Ketuk tombol untuk menandai Tersedia atau Habis. Langsung tersimpan.",
      available: "Tersedia", soldOut: "Habis", edit: "Ubah", del: "Hapus", confirmDel: "Hapus \"{name}\"? Tidak bisa dibatalkan.",
      saved: "Tersimpan!", deleted: "Terhapus", failed: "Gagal menyimpan — coba lagi", addTitle: "Tambah Menu", editTitle: "Ubah Menu",
      name: "Nama menu", category: "Kategori", price: "Harga (NZD $)", desc: "Keterangan singkat", photo: "Foto",
      choosePhoto: "Ambil / Pilih Foto", removePhoto: "Hapus foto", availableQ: "Tersedia untuk dipesan?", cancel: "Batal", save: "Simpan",
      uploading: "Mengunggah foto…", photoTooBig: "Foto terlalu besar (maks 5 MB)", photoBad: "File itu bukan foto",
      announcement: "Pesan banner atas", minDays: "Minimal hari pesan sebelumnya", pickup: "Catatan pengambilan", hours: "Jam buka",
      whatsapp: "Nomor WhatsApp (angka saja, mis. 6421…)", viewShop: "Lihat toko", signOut: "Keluar", all: "Semua",
      sweet: "Manis", savoury: "Asin", special: "Spesial", indo: "Indonesia", noItems: "Belum ada menu di sini.",
      needName: "Tolong isi nama", needPrice: "Tolong isi harga", noServer: "Admin hanya bisa dipakai di server toko (Render), bukan di link pratinjau ini." }
  };
  var CATS = ["sweet", "savoury", "special", "indo"];
  var lang = localStorage.getItem("dm_admin_lang") || ((navigator.language || "").toLowerCase().indexOf("id") === 0 ? "id" : "en");
  var state = { items: [], settings: {}, cat: "all", editing: null, img: "" };
  var $ = function (id) { return document.getElementById(id); };
  var t = function (k) { return (T[lang] && T[lang][k]) || T.en[k] || k; };
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; };
  var money = function (n) { return "$" + Number(n || 0).toFixed(2); };

  function api(method, url, body) {
    var opt = { method: method, credentials: "same-origin", headers: {} };
    if (body instanceof FormData) opt.body = body;
    else if (body !== undefined) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(body); }
    return fetch(url, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && url.indexOf("/login") < 0) { showLogin(); }
        if (!r.ok) { var e = new Error(j.error || "error"); e.status = r.status; e.body = j; throw e; }
        return j;
      });
    });
  }
  var toastTimer;
  function toast(msg, bad) {
    var el = $("toast"); el.textContent = msg; el.classList.toggle("bad", !!bad); el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2000);
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.classList.toggle("on", b.dataset.lang === lang); b.setAttribute("aria-pressed", b.dataset.lang === lang); });
    $("fCat").innerHTML = CATS.map(function (c) { return '<option value="' + c + '">' + esc(t(c)) + "</option>"; }).join("");
    if (state.editing !== null) { $("formTitle").textContent = state.editing ? t("editTitle") : t("addTitle"); setSwitch($("fAvail"), $("fAvail").classList.contains("on")); }
    renderCats(); renderItems();
  }
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.onclick = function () { lang = b.dataset.lang; localStorage.setItem("dm_admin_lang", lang); applyLang(); };
  });

  function setSwitch(btn, on) {
    btn.classList.toggle("on", on); btn.setAttribute("aria-checked", on);
    btn.querySelector(".sw-text").textContent = on ? t("available") : t("soldOut");
  }

  // ----- views -----
  function showLogin() { $("mainView").hidden = true; $("sheet").hidden = true; $("loginView").hidden = false; setTimeout(function () { $("pw").focus(); }, 50); }
  function showMain() { $("loginView").hidden = true; $("mainView").hidden = false; load(); }
  document.querySelectorAll(".tab").forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll(".tab").forEach(function (x) { x.classList.toggle("on", x === b); });
      $("menuPane").hidden = b.dataset.view !== "menu"; $("shopPane").hidden = b.dataset.view !== "shop";
    };
  });

  $("loginForm").onsubmit = function (e) {
    e.preventDefault(); $("loginErr").textContent = "";
    api("POST", "/api/admin/login", { password: $("pw").value }).then(function () { $("pw").value = ""; showMain(); })
      .catch(function (err) { $("loginErr").textContent = err.status === 429 ? t("tooMany") : err.status === 401 ? t("wrongPw") : t("noServer"); });
  };
  $("logoutBtn").onclick = function () { api("POST", "/api/admin/logout").finally(showLogin); };

  function load() {
    return api("GET", "/api/admin/items").then(function (d) { state.items = d.items || []; state.settings = d.settings || {}; renderItems(); fillShop(); });
  }

  function renderCats() {
    var list = ["all"].concat(CATS);
    $("catTabs").innerHTML = list.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (state.cat === c ? "on" : "") + '">' + esc(t(c)) + "</button>"; }).join("");
    $("catTabs").querySelectorAll("button").forEach(function (b) { b.onclick = function () { state.cat = b.dataset.c; renderCats(); renderItems(); }; });
  }

  function renderItems() {
    var list = state.items.filter(function (i) { return state.cat === "all" || i.cat === state.cat; });
    if (!list.length) { $("itemList").innerHTML = '<p class="empty">' + esc(t("noItems")) + "</p>"; return; }
    $("itemList").innerHTML = list.map(function (i) {
      var img = i.img ? esc(i.img) : "assets/logo-256.webp";
      return '<article class="item' + (i.available ? "" : " sold") + '" data-id="' + esc(i.id) + '">' +
        '<img class="thumb" src="' + img + '" width="72" height="72" alt="" loading="lazy">' +
        '<div><h3>' + esc(i.name) + '</h3><div class="price">' + money(i.price) + '</div><div class="catname">' + esc(t(i.cat)) + "</div></div>" +
        '<button type="button" class="switch' + (i.available ? " on" : "") + '" role="switch" aria-checked="' + !!i.available + '" data-act="toggle"><span class="knob"></span><span class="sw-text">' + esc(i.available ? t("available") : t("soldOut")) + "</span></button>" +
        '<div class="item-actions"><button type="button" class="big ghost" data-act="edit">' + esc(t("edit")) + '</button><button type="button" class="big danger" data-act="delete">' + esc(t("del")) + "</button></div>" +
        "</article>";
    }).join("");
  }

  $("itemList").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]"); if (!btn) return;
    var id = btn.closest(".item").dataset.id;
    var item = state.items.filter(function (x) { return x.id === id; })[0]; if (!item) return;
    if (btn.dataset.act === "toggle") {
      btn.disabled = true; setSwitch(btn, !item.available);
      api("PATCH", "/api/admin/items/" + encodeURIComponent(id) + "/toggle").then(function (u) {
        Object.assign(item, u); renderItems(); toast(t("saved"));
      }).catch(function () { setSwitch(btn, item.available); btn.disabled = false; toast(t("failed"), true); });
    } else if (btn.dataset.act === "edit") openForm(item);
    else if (btn.dataset.act === "delete") {
      if (!confirm(t("confirmDel").replace("{name}", item.name))) return;
      api("DELETE", "/api/admin/items/" + encodeURIComponent(id)).then(function () {
        state.items = state.items.filter(function (x) { return x.id !== id; }); renderItems(); toast(t("deleted"));
      }).catch(function () { toast(t("failed"), true); });
    }
  });

  // ----- add / edit form -----
  function setPhoto(url) {
    state.img = url || ""; $("fPhotoPreview").src = state.img || "assets/logo-256.webp"; $("removePhoto").hidden = !state.img;
  }
  function openForm(item) {
    state.editing = item ? item.id : "";
    $("formTitle").textContent = item ? t("editTitle") : t("addTitle");
    $("fName").value = item ? item.name : "";
    $("fCat").value = item ? item.cat : (state.cat !== "all" ? state.cat : "sweet");
    $("fPrice").value = item ? item.price : "";
    $("fDesc").value = item ? item.desc || "" : "";
    setPhoto(item ? item.img : "");
    setSwitch($("fAvail"), item ? !!item.available : true);
    $("sheet").hidden = false; document.body.style.overflow = "hidden";
    setTimeout(function () { $("fName").focus(); }, 50);
  }
  function closeForm() { $("sheet").hidden = true; state.editing = null; document.body.style.overflow = ""; $("fPhoto").value = ""; }
  $("addBtn").onclick = function () { openForm(null); };
  $("cancelBtn").onclick = closeForm;
  $("sheet").addEventListener("click", function (e) { if (e.target === $("sheet")) closeForm(); });
  $("fAvail").onclick = function () { setSwitch(this, !this.classList.contains("on")); };
  $("removePhoto").onclick = function () { setPhoto(""); };
  $("fPhoto").onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast(t("photoTooBig"), true); this.value = ""; return; }
    var fd = new FormData(); fd.append("photo", f);
    toast(t("uploading")); $("saveItemBtn").disabled = true;
    api("POST", "/api/admin/upload", fd).then(function (r) { setPhoto(r.url); toast(t("saved")); })
      .catch(function (err) { toast(err.body && err.body.error === "file_too_large" ? t("photoTooBig") : t("photoBad"), true); })
      .finally(function () { $("saveItemBtn").disabled = false; $("fPhoto").value = ""; });
  };
  $("itemForm").onsubmit = function (e) {
    e.preventDefault();
    var name = $("fName").value.trim(), price = $("fPrice").value;
    if (!name) { toast(t("needName"), true); return; }
    if (price === "" || isNaN(Number(price))) { toast(t("needPrice"), true); return; }
    var body = { name: name, cat: $("fCat").value, price: Number(price), desc: $("fDesc").value.trim(), img: state.img, available: $("fAvail").classList.contains("on") };
    var req = state.editing ? api("PUT", "/api/admin/items/" + encodeURIComponent(state.editing), body) : api("POST", "/api/admin/items", body);
    $("saveItemBtn").disabled = true;
    req.then(function () { closeForm(); toast(t("saved")); return load(); })
      .catch(function () { toast(t("failed"), true); })
      .finally(function () { $("saveItemBtn").disabled = false; });
  };

  // ----- shop info -----
  function fillShop() {
    var s = state.settings;
    $("sAnn").value = s.announcement || ""; $("sDays").value = s.minPreorderDays != null ? s.minPreorderDays : 7;
    $("sPickup").value = s.pickupNote || ""; $("sHours").value = s.hours || ""; $("sWa").value = s.whatsapp || "";
  }
  $("shopForm").onsubmit = function (e) {
    e.preventDefault();
    api("PUT", "/api/admin/settings", { announcement: $("sAnn").value, minPreorderDays: $("sDays").value, pickupNote: $("sPickup").value, hours: $("sHours").value, whatsapp: $("sWa").value })
      .then(function (s) { state.settings = s; fillShop(); toast(t("saved")); })
      .catch(function () { toast(t("failed"), true); });
  };

  // ----- start -----
  applyLang();
  api("GET", "/api/admin/session").then(function (s) { s.authenticated ? showMain() : showLogin(); }).catch(showLogin);
})();
