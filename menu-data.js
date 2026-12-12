// ============================================================
//  EDIT ME — all business details & menu live here.
//  verified:true  = flavour/dish seen in public posts (Instagram/YouTube/Facebook).
//  PRICES, hours, payment, phone/email/WhatsApp are EXAMPLES / PLACEHOLDERS — replace them.
//  icon: which bespoke SVG icon to show (see <symbol> ids in index.html):
//        manis | telur | dubai | pan | steam | bag | indo
// ============================================================
window.SITE = {
  name: "Daddy's Martabak",
  tagline: "Thick, honeycomb-soft martabak manis and crisp, savoury martabak telur — cooked fresh to order in Christchurch. Plus Indonesian pantry & specialty items.",
  instagram: "https://www.instagram.com/daddys.martabaknz",
  instagramHandle: "@daddys.martabaknz",
  instagramDM: "https://ig.me/m/daddys.martabaknz",
  facebook: "https://www.facebook.com/people/Daddys-Martabak/100078820663994/",
  currency: "NZD",
  // PLACEHOLDERS (leave "" to hide). Don't invent — fill with real info:
  email: "",
  phone: "",
  whatsapp: "",         // digits only, e.g. "64210000000"
  location: "Christchurch, New Zealand", // verified city only; add suburb / market / pickup point
  hours: "",            // e.g. "Fri–Sun 4pm–9pm"
  announcement: "Pre-order at least 1 week in advance · Christchurch, NZ · Order via Instagram DM"
};

window.CATEGORIES = [
  { id: "sweet",   name: "Martabak Manis", alt: "Terang Bulan", icon: "manis",
    sub: "Thick, fluffy and honeycomb-pored, brushed with butter and loaded with sweet toppings." },
  { id: "savoury", name: "Martabak Telur", alt: "Martabak Asin", icon: "telur",
    sub: "Crisp golden pastry packed with egg, spiced beef and scallions, with acar and dipping sauce." },
  { id: "special", name: "Specials", alt: "Dubai Chocolate", icon: "dubai",
    sub: "Trending toppings like chocolate with crunchy kunafa and pistachio." },
  { id: "indo",    name: "Indonesian Items", alt: "Pantry & Specialty", icon: "indo",
    sub: "Tempeh, sambal, snacks & pantry" }
];

// price = NZD EXAMPLE price — update!   img = "" shows the martabak icon; or set a path to a REAL photo, e.g. "assets/my-photo.jpg"
window.MENU = [
  { id: "dubai-choc", cat: "special", icon: "dubai", img: "", verified: true, tag: "Popular",
    name: "Dubai Chocolate Martabak", price: 25,
    desc: "Fluffy martabak manis finished with chocolate, crunchy golden kunafa and pistachio." },
  { id: "choc-peanut-cheese", cat: "sweet", icon: "manis", img: "", verified: true, tag: "Classic",
    name: "Chocolate, Peanut & Cheese", price: 20,
    desc: "The Indonesian favourite: chocolate, crushed peanuts and grated cheese, finished with condensed milk." },
  { id: "manis-original", cat: "sweet", icon: "pan", verified: true,
    name: "Martabak Manis (your toppings)", price: 18,
    desc: "Thick honeycomb-pored pancake, brushed with butter. Ask us about topping options." },
  { id: "telur-beef", cat: "savoury", icon: "telur", img: "", verified: true, tag: "Savoury",
    name: "Martabak Telur — Beef", price: 16,
    desc: "Crisp pastry filled with egg, beef and scallions, cut into squares. Served with acar and dipping sauce." },

  // ------------------------------------------------------------
  //  INDONESIAN ITEMS (cat: "indo") — EXAMPLE items only.
  //  To add one, copy a block below and change id (unique), name,
  //  price (NZD), desc. Set img to a REAL photo path if you have one.
  //  Set verified: true once the item is real/confirmed, and remove
  //  or rename tag "Example".
  //  { id: "indo-new", cat: "indo", icon: "indo", img: "", verified: false,
  //    name: "New item", price: 10, desc: "Short description." }
  // ------------------------------------------------------------
  { id: "indo-tempeh", cat: "indo", icon: "indo", img: "", verified: false, tag: "Example",
    name: "Fresh Indonesian Tempeh", price: 8,
    desc: "EXAMPLE item — replace with your real tempeh product and details." },
  { id: "indo-sambal", cat: "indo", icon: "indo", img: "", verified: false, tag: "Example",
    name: "Homemade Sambal Jar", price: 10,
    desc: "EXAMPLE item — replace with your real sambal and details." },
  { id: "indo-snacks", cat: "indo", icon: "indo", img: "", verified: false, tag: "Example",
    name: "Indonesian Snacks & Kerupuk Pack", price: 9,
    desc: "EXAMPLE item — replace with your real snacks and details." },
  { id: "indo-bundle", cat: "indo", icon: "indo", img: "", verified: false, tag: "Example",
    name: "Indonesian Pantry Bundle", price: 12,
    desc: "EXAMPLE item — replace with your real pantry staples and details." }
];

window.HOW_TO_ORDER = [
  { icon: "manis-art", title: "Pick your martabak", text: "Choose sweet, savoury or a special and add it to your order." },
  { icon: "ig",    title: "Send it on Instagram", text: "Tap “Send order on Instagram” — your order is copied and our DMs open. Please order at least 1 week in advance." },
  { icon: "steam-art", title: "We cook it fresh", text: "We confirm your date (at least 1 week ahead) and have it hot off the pan for you." }
];

window.FAQ = [
  ["What is martabak manis?", "Also called terang bulan, it is a thick, fluffy Indonesian pancake with a honeycomb of tiny pores, cooked in a heavy pan, brushed with butter and folded around sweet toppings such as chocolate, peanuts, cheese and condensed milk. It's cut into thick squares."],
  ["What is martabak telur?", "The savoury cousin (martabak asin): a crisp, golden pastry filled with egg, spiced minced beef and scallions, cut into squares and served with acar (sweet-sour cucumber pickle) and a dipping sauce."],
  ["Where are you based?", "Christchurch, New Zealand. Message us on Instagram for the current pickup / market location."],
  ["How do I pay?", "EXAMPLE: confirm payment method (bank transfer / cash on pickup) in your DM. Update this answer."],
  ["How far in advance do I need to order?", "Please place your order at least 1 week in advance via Instagram DM."]
];
