// ============================================================
//  EDIT ME — all business details & menu live here.
//  Items/flavours marked verified:true were mentioned in public posts
//  (Instagram/YouTube/Facebook). EVERYTHING ELSE (prices, hours, area,
//  descriptions) is a PLACEHOLDER — replace before going live.
// ============================================================
window.SITE = {
  name: "Daddy's Martabak",
  tagline: "Authentic Indonesian martabak, made fresh in Christchurch, New Zealand.",
  instagram: "https://www.instagram.com/daddys.martabaknz",
  instagramHandle: "@daddys.martabaknz",
  instagramDM: "https://ig.me/m/daddys.martabaknz",
  facebook: "https://www.facebook.com/people/Daddys-Martabak/100078820663994/",
  currency: "NZD",
  // PLACEHOLDERS (leave "" to hide). Don't invent — fill with real info:
  email: "",            // e.g. "hello@example.com"
  phone: "",            // e.g. "+64 ..."
  whatsapp: "",         // digits only, e.g. "64210000000"
  location: "Christchurch, New Zealand", // verified city only; add suburb/market/pickup point
  hours: "",            // e.g. "Fri–Sun 4pm–9pm" (placeholder: not publicly confirmed)
  announcement: "Order via Instagram DM — pre-orders recommended. (Edit this banner in menu-data.js)"
};

window.CATEGORIES = [
  { id: "sweet",   name: "Martabak Manis", sub: "Sweet, fluffy & crisp-edged", emoji: "🥞" },
  { id: "savoury", name: "Martabak Telur", sub: "Savoury, egg-filled & crispy", emoji: "🥟" },
  { id: "special", name: "Specials",       sub: "Limited & trending flavours",  emoji: "🔥" }
];

// price: NZD PLACEHOLDER values — update!  verified = flavour publicly seen/mentioned.
window.MENU = [
  { id: "dubai-choc", cat: "special", name: "Dubai Chocolate Martabak", verified: true,
    desc: "Sweet martabak with chocolate and crunchy kunafa (kanafeh).", price: 25, tag: "Popular" },
  { id: "choc-peanut-cheese", cat: "sweet", name: "Chocolate, Peanut & Cheese", verified: true,
    desc: "The classic Indonesian sweet combo: chocolate, peanuts and a little cheese.", price: 20, tag: "Classic" },
  { id: "manis-original", cat: "sweet", name: "Martabak Manis (choose toppings)", verified: true,
    desc: "Thick, fluffy sweet martabak. Ask us about topping options.", price: 18 },
  { id: "telur-beef", cat: "savoury", name: "Martabak Telur — Beef", verified: true,
    desc: "Crispy folded pancake filled with egg, beef and vegetables, served with dipping sauce.", price: 16, tag: "Savoury" }
];

window.HOW_TO_ORDER = [
  "Pick your martabak and add it to your order.",
  "Tap “Send order on Instagram” — your order text is copied and Instagram DM opens.",
  "Paste it to us, confirm pickup/delivery & time, and we'll cook it fresh."
];

window.FAQ = [
  ["Where are you based?", "Christchurch, New Zealand. Message us on Instagram for the current pickup/market location."],
  ["How do I pay?", "Placeholder: confirm payment method (bank transfer / cash on pickup) in your DM."],
  ["Do you take pre-orders?", "Placeholder: update with your real policy."],
  ["What is martabak?", "A beloved Indonesian street-food pancake. Martabak manis is sweet and fluffy; martabak telur is savoury and stuffed with egg, meat and vegetables."]
];
