/*
 * ai-visibility-kit — app.js
 * Free, browser-only starter kit for AI visibility (AEO).
 *
 * Honest limits (stated everywhere, on purpose):
 *   - This tool PREPARES a site for AI answers. It does NOT track rankings.
 *   - It cannot guarantee mentions in ChatGPT, Gemini, Perplexity or any assistant.
 *   - llms.txt is an emerging convention; no assistant is required to read it.
 *   - robots.txt is honoured voluntarily by compliant crawlers.
 *
 * Privacy: no backend, no external requests. Everything runs and stays in your
 * browser (localStorage autosave). Pure vanilla JS — zero dependencies.
 */
"use strict";

/* ============================================================
   Constants
   ============================================================ */

const AIVK_STORAGE_KEY = "aivk-state-v1";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_NAMES = {
  mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday",
  fri: "Friday", sat: "Saturday", sun: "Sunday"
};
const DAY_SHORT = { mon: "Mo", tue: "Tu", wed: "We", thu: "Th", fri: "Fr", sat: "Sa", sun: "Su" };

/* id, select label, question noun, plural, schema.org type */
const CATEGORIES = [
  { id: "barber",         label: "Barber shop",           q: "barber",        plural: "barbers",           type: "Barber" },
  { id: "hair_salon",     label: "Hair salon",            q: "hair salon",    plural: "hair salons",       type: "HairSalon" },
  { id: "beauty_salon",   label: "Beauty salon & spa",    q: "beauty salon",  plural: "beauty salons",     type: "BeautySalon" },
  { id: "dental_clinic",  label: "Dental clinic",         q: "dentist",       plural: "dentists",          type: "Dentist" },
  { id: "medical_clinic", label: "Medical clinic",        q: "clinic",        plural: "clinics",           type: "MedicalClinic" },
  { id: "cafe",           label: "Café / coffee shop",    q: "café",          plural: "cafés",             type: "CafeOrCoffeeShop" },
  { id: "restaurant",     label: "Restaurant",            q: "restaurant",    plural: "restaurants",       type: "Restaurant" },
  { id: "bakery",         label: "Bakery",                q: "bakery",        plural: "bakeries",          type: "Bakery" },
  { id: "plumber",        label: "Plumber",               q: "plumber",       plural: "plumbers",          type: "Plumber" },
  { id: "electrician",    label: "Electrician",           q: "electrician",   plural: "electricians",      type: "Electrician" },
  { id: "gym",            label: "Gym / fitness studio",  q: "gym",           plural: "gyms",              type: "ExerciseGym" },
  { id: "auto_repair",    label: "Auto repair / garage",  q: "garage",        plural: "garages",           type: "AutoRepair" },
  { id: "other",          label: "Other (describe below)", q: "local business", plural: "local businesses", type: "LocalBusiness" }
];

const CHECKLIST_ITEMS = [
  { id: "ck1",  title: "Save llms.txt to your site root",
    detail: "Upload it so that https://yoursite.com/llms.txt opens in a browser. Some AI assistants look for this file; none are required to." },
  { id: "ck2",  title: "Paste the LocalBusiness JSON-LD into your homepage head",
    detail: "Copy the whole script block just before </head>. Then check the page at validator.schema.org. If your CMS has an SEO/head field, that is the right spot." },
  { id: "ck3",  title: "Paste the FAQPage JSON-LD on the page with your visible FAQ",
    detail: "Google removed FAQ rich results from Search on May 7, 2026, so this markup no longer earns an FAQ dropdown there; it remains valid, harmless schema.org that other tools can read, and the visible Q&A text is what helps most. — never add hidden FAQs." },
  { id: "ck4",  title: "Merge the AI-crawler rules into your existing robots.txt",
    detail: "Add the allow blocks to the robots.txt at your site root. Keep any rules you already have instead of replacing the whole file." },
  { id: "ck5",  title: "Keep prices, hours and services as real text on your site",
    detail: "AI assistants read page text, not images or PDFs. Make sure the same details appear in visible HTML on your pages." },
  { id: "ck6",  title: "Complete your Google Business Profile",
    detail: "Hours, services, photos and category. Assistants lean on this data when answering 'near me' questions." },
  { id: "ck7",  title: "Collect and refresh reviews",
    detail: "Ask happy customers to review you on Google and on the directories your industry actually reads." },
  { id: "ck8",  title: "Keep name, address and phone identical everywhere",
    detail: "Use exactly the same details on your website, Google Business Profile and every directory listing." },
  { id: "ck9",  title: "Run the 20 buyer questions in ChatGPT, Gemini and Perplexity",
    detail: "A manual spot-check: paste each question and note when your business is mentioned. Repeat monthly. This is not automated tracking." },
  { id: "ck10", title: "Regenerate these files after any change",
    detail: "Changed prices or hours? Update your site first, then rebuild the outputs here so nothing goes stale." }
];

/* AI crawlers offered in the robots.txt snippet: [name, plain-English note] */
const AI_BOTS = [
  ["GPTBot",            "OpenAI's crawler — collects public content that can be used to train ChatGPT models."],
  ["ChatGPT-User",      "OpenAI — fetches a page only when a ChatGPT user asks ChatGPT to open that specific link."],
  ["OAI-SearchBot",     "OpenAI — builds the index ChatGPT search uses when it cites and links to sites."],
  ["ClaudeBot",         "Anthropic — crawls public content to improve Claude (may be used for model training)."],
  ["Claude-User",       "Anthropic — fetches a page when a Claude user asks Claude to open that specific link."],
  ["Claude-SearchBot",  "Anthropic — powers the index Claude's search uses for citations and links."],
  ["PerplexityBot",     "Perplexity — crawls the web to answer user questions and cite sources."],
  ["Perplexity-User",   "Perplexity — fetches a page when a user asks Perplexity to open that specific page."],
  ["Google-Extended",   "Google — controls only whether your content may be used to train future Gemini models and to ground Gemini responses outside Search. It does not affect inclusion or ranking in Google Search, and it does not control AI Overviews or AI Mode (Google points to the generative-AI controls in Search Console for that), and allowing it does not boost Search/AI Overview visibility. Switch Allow to Disallow only if you want to opt out of that Gemini use; disallowing it will not keep a business out of Google's AI answers."],
  ["Applebot-Extended", "Apple — optional crawler used for Apple Intelligence. Keep the regular Applebot rules (if any) untouched for Siri and Spotlight."],
  ["Amazonbot",         "Amazon — crawls the web, including for Alexa and Amazon AI services."],
  ["Meta-ExternalAgent", "Meta — crawls public content for Meta AI products and training."]
];

const FILE_NAMES = {
  llms: "llms.txt",
  schema: "local-business-jsonld.html",
  faq: "faq-jsonld.html",
  robots: "robots.txt",
  questions: "buyer-questions.txt",
  checklist: "checklist.txt"
};

/* ============================================================
   Sample + default state
   ============================================================ */

const SAMPLE_DATA = {
  business: {
    name: "The Corner Barbers",
    url: "https://barbers.example.com",
    category: "barber",
    categoryOther: "",
    city: "Manchester",
    phone: "+44 161 555 0139",
    email: "hello@barbers.example.com",
    hours: {
      mon: "09:00-18:00", tue: "09:00-18:00", wed: "09:00-18:00",
      thu: "09:00-18:00", fri: "09:00-18:00", sat: "09:00-16:00", sun: "Closed"
    },
    description: "Traditional barbershop in central Manchester offering classic haircuts, skin fades and beard grooming for walk-ins and appointments."
  },
  services: [
    { name: "Classic haircut", price: "£15" },
    { name: "Skin fade", price: "£18" },
    { name: "Beard trim & shape", price: "£10" },
    { name: "Kids haircut (under 12)", price: "£10" }
  ],
  faqs: [
    { q: "Do I need an appointment?", a: "Walk-ins are welcome, but you can book ahead by phone to skip the queue." },
    { q: "How long does a skin fade take?", a: "Around 30–40 minutes depending on the style." },
    { q: "Do you cut children's hair?", a: "Yes — kids under 12 get the £10 cut all week." },
    { q: "Do you take card payments?", a: "Yes, card and contactless are accepted." }
  ],
  links: [
    { label: "Instagram", url: "https://instagram.com/thecornerbarbers.example" },
    { label: "Google Maps", url: "https://maps.google.com/?q=example" }
  ],
  checklist: {},
  isSample: true,
  version: 1
};

function defaultState() {
  return {
    business: {
      name: "", url: "", category: "other", categoryOther: "", city: "",
      phone: "", email: "",
      hours: { mon: "", tue: "", wed: "", thu: "", fri: "", sat: "", sun: "" },
      description: ""
    },
    services: [],
    faqs: [],
    links: [],
    checklist: {},
    isSample: false,
    version: 1
  };
}

function cloneJson(x) { return JSON.parse(JSON.stringify(x)); }

function sampleState() {
  const st = sanitizeState(cloneJson(SAMPLE_DATA));
  st.isSample = true;
  return st;
}

/* ============================================================
   Small utils
   ============================================================ */

function trimVal(v) { return String(v == null ? "" : v).trim(); }

function normalizeUrl(raw) {
  let u = trimVal(raw);
  if (!u) return "";
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  return u;
}

function urlLooksValid(u) {
  if (!u) return false;
  try {
    const p = new URL(u);
    return (p.protocol === "https:" || p.protocol === "http:") &&
      !!p.hostname && p.hostname.indexOf(".") > -1;
  } catch (e) { return false; }
}

function categoryMeta(s) {
  const id = s.business.category || "other";
  let cat = null;
  for (const c of CATEGORIES) if (c.id === id) cat = c;
  if (!cat) cat = CATEGORIES[CATEGORIES.length - 1];
  if (cat.id === "other") {
    const o = trimVal(s.business.categoryOther);
    return {
      q: o ? o.toLowerCase() : "local business",
      plural: o ? o.toLowerCase() + "s" : "local businesses",
      type: "LocalBusiness"
    };
  }
  return { q: cat.q, plural: cat.plural, type: cat.type };
}

/* ============================================================
   Hours parsing
   ============================================================ */

/*
 * Parses one day's free-text hours.
 * Returns { kind: "unset" | "closed" | "times" | "text", ... }
 */
function parseDayHours(text) {
  const t = trimVal(text);
  if (!t) return { kind: "unset" };
  if (/^(closed|shut|none|-|–|—)$/i.test(t)) return { kind: "closed" };
  const m = t.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|—|to|until)\s*(\d{1,2})(?:[:.](\d{2}))?$/i);
  if (!m) return { kind: "text", raw: t };
  const h1 = parseInt(m[1], 10), m1 = m[2] === undefined ? 0 : parseInt(m[2], 10);
  const h2 = parseInt(m[3], 10), m2 = m[4] === undefined ? 0 : parseInt(m[4], 10);
  if (h1 > 23 || h2 > 23 || m1 > 59 || m2 > 59 || h2 < h1) return { kind: "text", raw: t };
  const p2 = (n) => (n < 10 ? "0" : "") + n;
  return { kind: "times", open: p2(h1) + ":" + p2(m1), close: p2(h2) + ":" + p2(m2) };
}

/*
 * Summarises all 7 days.
 * If every non-closed day parses to real times → openingHoursSpecification array.
 * Otherwise falls back to a plain openingHours text array (still valid schema.org).
 */
function hoursSummary(s) {
  const perDay = DAYS.map((d) => ({ day: d, p: parseDayHours(s.business.hours[d]) }));
  const any = perDay.some((x) => x.p.kind !== "unset");
  const allParse = perDay.every((x) => x.p.kind !== "text");
  const closed = perDay.filter((x) => x.p.kind === "closed").map((x) => DAY_NAMES[x.day]);
  let openFirst = null;
  for (const x of perDay) {
    if (x.p.kind === "times") { openFirst = { day: DAY_NAMES[x.day], open: x.p.open, close: x.p.close }; break; }
  }
  let specs = null, text = null;
  if (any && allParse) {
    const groups = {};
    for (const x of perDay) {
      if (x.p.kind !== "times") continue;
      const key = x.p.open + "-" + x.p.close;
      (groups[key] = groups[key] || []).push(x.day);
    }
    specs = Object.keys(groups).map((key) => {
      const days = groups[key].map((d) => DAY_NAMES[d]);
      return {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days.length === 1 ? days[0] : days,
        opens: key.split("-")[0],
        closes: key.split("-")[1]
      };
    });
  } else if (any) {
    text = [];
    for (const x of perDay) {
      if (x.p.kind === "times") text.push(DAY_NAMES[x.day] + " " + x.p.open + "-" + x.p.close);
      else if (x.p.kind === "text") text.push(DAY_NAMES[x.day] + ": " + x.p.raw);
    }
  }
  return { any: any, specs: specs, text: text, closed: closed, openFirst: openFirst };
}

/* ============================================================
   Price parsing
   ============================================================ */

function parsePrice(raw) {
  const t = trimVal(raw);
  if (!t) return null;
  let cur = null;
  if (t.indexOf("£") > -1) cur = "GBP";
  else if (t.indexOf("$") > -1) cur = "USD";
  else if (t.indexOf("€") > -1) cur = "EUR";
  else {
    const cm = t.match(/\b(USD|EUR|GBP|CAD|AUD|NZD|CHF|SEK|NOK|DKK|INR|AED|ZAR|SGD|JPY)\b/i);
    if (cm) cur = cm[1].toUpperCase();
  }
  const cleaned = t.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const nm = cleaned.match(/(\d+(?:\.\d{1,2})?)/);
  if (!nm) return null;
  const num = parseFloat(nm[1]);
  if (!isFinite(num) || num <= 0 || num > 1000000) return null;
  return { amount: num, currency: cur };
}

function priceRangeFor(s) {
  const syms = { GBP: "£", USD: "$", EUR: "€" };
  let currency = null;
  const amounts = [];
  for (const sv of (s.services || [])) {
    const p = parsePrice(sv.price);
    if (!p) continue;
    if (!currency) currency = p.currency;
    if (p.currency === currency) amounts.push(p.amount);
  }
  if (!amounts.length || !currency || !syms[currency]) return null;
  const min = Math.min.apply(null, amounts);
  const max = Math.max.apply(null, amounts);
  const sym = syms[currency];
  return min === max ? sym + min : sym + min + "–" + sym + max;
}

/* ============================================================
   Output 1 — llms.txt
   ============================================================ */

function buildLlmsTxt(s) {
  const b = s.business;
  const name = trimVal(b.name) || "Your business";
  const city = trimVal(b.city);
  const meta = categoryMeta(s);
  const url = normalizeUrl(b.url);
  const L = [];

  L.push("# " + name, "");
  const desc = trimVal(b.description);
  if (desc) L.push("> " + desc, "");
  L.push(name + " is a " + meta.q + (city ? " in " + city : "") + ".");
  L.push("", "The details below were provided by the business.", "");

  if (url || trimVal(b.phone) || trimVal(b.email) || city) {
    L.push("## Contact", "");
    if (url) L.push("- Website: " + url);
    if (trimVal(b.phone)) L.push("- Phone: " + trimVal(b.phone));
    if (trimVal(b.email)) L.push("- Email: " + trimVal(b.email));
    if (city) L.push("- City / area: " + city);
    L.push("");
  }

  const hs = hoursSummary(s);
  if (hs.any) {
    L.push("## Opening hours", "");
    for (const d of DAYS) {
      const p = parseDayHours(b.hours[d]);
      if (p.kind === "closed") L.push("- " + DAY_NAMES[d] + ": Closed");
      else if (p.kind === "times") L.push("- " + DAY_NAMES[d] + ": " + p.open + "–" + p.close);
      else if (p.kind === "text") L.push("- " + DAY_NAMES[d] + ": " + p.raw);
    }
    L.push("");
  }

  const svcs = (s.services || []).filter((x) => trimVal(x.name));
  if (svcs.length) {
    L.push("## Services & prices", "");
    for (const x of svcs) {
      const pr = trimVal(x.price);
      L.push("- " + trimVal(x.name) + (pr ? " — " + pr : ""));
    }
    L.push("");
  }

  const faqs = (s.faqs || []).filter((f) => trimVal(f.q) && trimVal(f.a));
  if (faqs.length) {
    L.push("## Frequently asked questions", "");
    for (const f of faqs) L.push("### " + trimVal(f.q), "", trimVal(f.a), "");
  }

  const links = (s.links || []).filter((l) => trimVal(l.url));
  if (links.length) {
    L.push("## Find us online", "");
    for (const l of links) {
      const lu = normalizeUrl(l.url);
      const label = trimVal(l.label) || lu.replace(/^https?:\/\//, "").replace(/\/$/, "");
      L.push("- [" + label + "](" + lu + ")");
    }
    L.push("");
  }

  L.push("---", "",
    "Generated with ai-visibility-kit (free, runs entirely in your browser).",
    "Note: llms.txt is an emerging convention — AI assistants are not required to read it, and listing details here does not guarantee mentions or rankings.", "");
  return L.join("\n");
}

/* ============================================================
   Output 2 — LocalBusiness JSON-LD
   ============================================================ */

function localBusinessData(s) {
  const b = s.business;
  const meta = categoryMeta(s);
  const data = { "@context": "https://schema.org", "@type": meta.type, "name": trimVal(b.name) || "Your business" };

  const desc = trimVal(b.description);
  if (desc) data.description = desc;

  const url = normalizeUrl(b.url);
  if (url && urlLooksValid(url)) data.url = url;

  if (trimVal(b.phone)) data.telephone = trimVal(b.phone);
  if (trimVal(b.email)) data.email = trimVal(b.email);

  const city = trimVal(b.city);
  if (city) {
    data.address = { "@type": "PostalAddress", "addressLocality": city };
    data.areaServed = city;
  }

  const pr = priceRangeFor(s);
  if (pr) data.priceRange = pr;

  const hs = hoursSummary(s);
  if (hs.specs) data.openingHoursSpecification = hs.specs;
  else if (hs.text) data.openingHours = hs.text;

  const svcs = (s.services || []).filter((x) => trimVal(x.name)).slice(0, 25);
  if (svcs.length) {
    data.makesOffer = svcs.map((x) => {
      const offer = { "@type": "Offer", "itemOffered": { "@type": "Service", "name": trimVal(x.name) } };
      const p = parsePrice(x.price);
      if (p && p.currency) { offer.price = p.amount; offer.priceCurrency = p.currency; }
      else if (trimVal(x.price)) offer.description = "Price: " + trimVal(x.price);
      return offer;
    });
  }

  const sameAs = (s.links || [])
    .map((l) => normalizeUrl(l.url))
    .filter((u) => u && urlLooksValid(u));
  if (sameAs.length) data.sameAs = sameAs;

  return data;
}

function scriptBlock(obj) {
  return '<script type="application/ld+json">\n' + JSON.stringify(obj, null, 2) + "\n<\/script>";
}

function buildLocalBusinessJsonLd(s) {
  return scriptBlock(localBusinessData(s));
}

/* ============================================================
   Output 3 — FAQPage JSON-LD
   ============================================================ */

function buildFaqJsonLd(s) {
  const items = (s.faqs || [])
    .filter((f) => trimVal(f.q) && trimVal(f.a))
    .map((f) => ({
      "@type": "Question",
      "name": trimVal(f.q),
      "acceptedAnswer": { "@type": "Answer", "text": trimVal(f.a) }
    }));
  const data = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items };
  return scriptBlock(data);
}

/* ============================================================
   Output 4 — robots.txt AI-crawler snippet
   ============================================================ */

function buildRobotsTxt(s) {
  const name = trimVal(s.business.name);
  const L = [];
  L.push("# robots.txt" + (name ? " for " + name : ""));
  L.push("# AI-crawler access rules generated with ai-visibility-kit.");
  L.push("# Merge these rules into your existing robots.txt — do not delete rules you already have.");
  L.push("# Note: robots.txt is honoured voluntarily. Compliant crawlers obey it; it cannot force");
  L.push("# any AI assistant to mention or rank your business.");
  L.push("");
  for (const bot of AI_BOTS) {
    L.push("# " + bot[0] + ": " + bot[1]);
    L.push("User-agent: " + bot[0]);
    L.push("Allow: /");
    L.push("");
  }
  L.push("# Any crawler not listed above is allowed by default (no global Disallow is set here).");
  L.push("");
  const url = normalizeUrl(s.business.url);
  if (url && urlLooksValid(url)) {
    L.push("# Optional: point crawlers at your sitemap if you have one.");
    L.push("Sitemap: " + url.replace(/\/$/, "") + "/sitemap.xml");
    L.push("");
  }
  L.push("# End of AI-crawler section.");
  return L.join("\n");
}

/* ============================================================
   Output 5 — 20 buyer questions
   ============================================================ */

function fillTpl(tpl, ctx) {
  return tpl
    .replace(/\{name\}/g, ctx.name)
    .replace(/\{city\}/g, ctx.city)
    .replace(/\{q\}/g, ctx.q)
    .replace(/\{plural\}/g, ctx.plural)
    .replace(/\{s1\}/g, ctx.s1 || "")
    .replace(/\{s2\}/g, ctx.s2 || "")
    .replace(/\{s3\}/g, ctx.s3 || "");
}

/* Type-specific templates (use {city}, {name}, {q}, {plural}) */
const TYPE_QUESTIONS = {
  barber: [
    "Where can I get a skin fade in {city}?",
    "Best walk-in barber in {city}",
    "Who does the best beard trim in {city}?",
    "Which barbers in {city} take walk-ins today?",
    "Best barbershop for kids' haircuts in {city}",
    "Which {q} in {city} has the best reviews?"
  ],
  hair_salon: [
    "Best hair colourist in {city}",
    "Which salon in {city} does great balayage?",
    "Hair salons open late in {city}",
    "Best blow dry in {city}",
    "Hair salon recommendations in {city}"
  ],
  beauty_salon: [
    "Best facial in {city}",
    "Where can I get a good massage in {city}?",
    "Best nail salon in {city}",
    "Beauty treatments worth booking in {city}"
  ],
  dental_clinic: [
    "Emergency dentist in {city}",
    "Which dentists in {city} are accepting new patients?",
    "Best teeth whitening in {city}",
    "Kid-friendly dentist in {city}"
  ],
  medical_clinic: [
    "Walk-in clinic in {city}",
    "Private clinics in {city} with same-day appointments",
    "Which clinic in {city} has the best patient reviews?"
  ],
  cafe: [
    "Best coffee in {city}",
    "Dog-friendly cafés in {city}",
    "Cafés with good wifi in {city}",
    "Best brunch spot in {city}",
    "Where is a quiet café to work from in {city}?"
  ],
  restaurant: [
    "Best restaurant in {city} tonight",
    "Restaurants with vegan options in {city}",
    "Where should I book a table for two in {city}?",
    "Family-friendly restaurants in {city}"
  ],
  bakery: [
    "Best sourdough in {city}",
    "Who makes birthday cakes in {city}?",
    "Bakeries open early in {city}"
  ],
  plumber: [
    "Emergency plumber in {city}",
    "Plumbers in {city} with no call-out fee",
    "Same-day leak repair in {city}",
    "Reliable 24 hour plumber in {city}"
  ],
  electrician: [
    "Emergency electrician in {city}",
    "EV charger installation in {city}",
    "Fuse board upgrade cost in {city}"
  ],
  gym: [
    "Gyms in {city} with day passes",
    "Cheapest gym membership in {city}",
    "Best personal trainers in {city}",
    "24 hour gyms in {city}"
  ],
  auto_repair: [
    "MOT garage in {city}",
    "Car service near me in {city}",
    "Best mechanic in {city}",
    "Tyre replacement in {city}"
  ],
  other: []
};

/* Service-based templates: [serviceIndexNeeded, template] */
const SERVICE_QUESTIONS = [
  [1, "How much does {s1} cost in {city}?"],
  [1, "Average price of {s1} in {city}"],
  [1, "Cheap {s1} in {city}"],
  [1, "Best place for {s1} in {city}"],
  [1, "How long does {s1} usually take?"],
  [2, "Can I book {s2} in {city} this week?"],
  [2, "Best place for {s2} in {city}"],
  [3, "Is {s3} worth it in {city}?"]
];

/* Generic templates that always apply */
const GENERIC_QUESTIONS = [
  "Best {q} in {city}",
  "Top-rated {plural} near me in {city}",
  "Which {q} in {city} would you recommend?",
  "Who are the most reliable {plural} in {city}?",
  "What do customers say about {name} in {city}?",
  "Does {name} take bookings?",
  "How do I contact {name}?",
  "Is {name} open today?",
  "What services does {name} offer?",
  "Where exactly is {name} located in {city}?",
  "Is {name} worth visiting in {city}?",
  "How does {name} compare with other {plural} in {city}?",
  "Does {name} have any current offers or deals?",
  "Do I need an appointment at {name}?"
];

/* Zero-dependency padding templates */
const EXTRAS_QUESTIONS = [
  "{name} prices and options",
  "What makes {name} different from other {plural}?",
  "Is {name} family friendly?",
  "Are there any discounts at {name}?",
  "How busy does {name} get?",
  "{name} opening hours and location",
  "Is {name} easy to find in {city}?",
  "What do locals think of {name}?",
  "Does {name} have parking nearby?",
  "Which {plural} in {city} have the best ratings?",
  "New customers at {name} — what should I know?",
  "Does {name} accept card payments?"
];

function buildQuestions(s) {
  const b = s.business;
  const meta = categoryMeta(s);
  const ctx = {
    name: trimVal(b.name) || "this business",
    city: trimVal(b.city) || "your area",
    q: meta.q,
    plural: meta.plural,
    s1: "", s2: "", s3: ""
  };
  const names = (s.services || []).map((x) => trimVal(x.name)).filter(Boolean);
  if (names[0]) ctx.s1 = names[0];
  if (names[1]) ctx.s2 = names[1];
  if (names[2]) ctx.s3 = names[2];

  const hs = hoursSummary(s);
  const closedDay = hs.closed.length ? hs.closed[0] : null;
  const openDay = hs.openFirst ? hs.openFirst.day : null;

  const pool = [];

  /* 1. hours-aware questions (highest value checks) */
  if (closedDay) pool.push("Is {name} open on " + closedDay + "s?");
  else pool.push("What are {name}'s opening hours?");
  if (openDay) pool.push("What time does {name} open on " + openDay + "s?");
  else pool.push("Is {name} open on Sundays?");

  /* 2. type-specific */
  const bank = TYPE_QUESTIONS[b.category] || [];
  for (const t of bank) pool.push(t);

  /* 3. service-based (only when enough services exist) */
  for (const entry of SERVICE_QUESTIONS) {
    const need = entry[0];
    if (ctx["s" + need]) pool.push(entry[1]);
  }

  /* 4. generic */
  for (const t of GENERIC_QUESTIONS) pool.push(t);

  /* 5. padding */
  for (const t of EXTRAS_QUESTIONS) pool.push(t);

  const seen = new Set();
  const out = [];
  for (const raw of pool) {
    const q = fillTpl(raw, ctx).replace(/\s+/g, " ").trim();
    if (!q || seen.has(q)) continue;
    seen.add(q);
    out.push(q);
    if (out.length === 20) break;
  }
  return out;
}

/* ============================================================
   Output 6 — checklist
   ============================================================ */

function buildChecklistText(s) {
  const name = trimVal(s.business.name) || "your business";
  const L = [];
  L.push("# AI visibility checklist — " + name, "");
  L.push("Generated " + new Date().toISOString().slice(0, 10) + " with ai-visibility-kit (free, browser-only).", "");
  L.push("Honest note: this kit prepares your site for AI answers. It does NOT track rankings and");
  L.push("cannot guarantee that ChatGPT, Gemini or Perplexity will mention you.", "");
  CHECKLIST_ITEMS.forEach((it, i) => {
    const done = !!s.checklist[it.id];
    L.push((done ? "[x] " : "[ ] ") + (i + 1) + ". " + it.title);
    L.push("      " + it.detail);
  });
  L.push("");
  return L.join("\n");
}

/* ============================================================
   Download-all ZIP pack (stored, uncompressed — no libraries)
   ============================================================ */

function buildPackReadme(state) {
  const name = trimVal(state.business.name) || "your business";
  const L = [];
  L.push("ai-visibility-kit — export pack for " + name);
  L.push("Generated " + new Date().toISOString().slice(0, 10) + " in your browser. Nothing was uploaded anywhere.");
  L.push("");
  L.push("What is inside and where each file goes:");
  L.push("  1. llms.txt — upload to your site root so https://yoursite.com/llms.txt opens.");
  L.push("  2. local-business-jsonld.html — copy its contents into the <head> of your homepage (just before </head>).");
  L.push("  3. faq-jsonld.html — paste into the <head> of the page where the same FAQ text is visible.");
  L.push("  4. robots.txt — merge the allow rules into your existing robots.txt at the site root.");
  L.push("  5. buyer-questions.txt — paste the questions one at a time into ChatGPT, Gemini or Perplexity");
  L.push("     and note whether your business is mentioned. Manual spot-check only.");
  L.push("  6. checklist.txt — plain steps to finish setup.");
  L.push("");
  L.push("Honest limits: this kit prepares your site for AI answers. It does NOT track rankings and");
  L.push("cannot guarantee mentions. llms.txt is an emerging convention — assistants are not required");
  L.push("to read it. robots.txt rules are voluntary for compliant crawlers.");
  return L.join("\n");
}

function buildZipFiles(state) {
  const g = generateAll(state);
  return [
    { name: "llms.txt", text: g.llms },
    { name: "local-business-jsonld.html", text: g.schema },
    { name: "faq-jsonld.html", text: g.faq },
    { name: "robots.txt", text: g.robots },
    { name: "buyer-questions.txt", text: g.questions },
    { name: "checklist.txt", text: g.checklist },
    { name: "README.txt", text: buildPackReadme(state) }
  ];
}

/* ---- minimal ZIP writer (STORE method, UTF-8 names, no deps) ---- */

let CRC_TABLE = null;
function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let c = 0 ^ (-1);
  for (let i = 0; i < bytes.length; i++) c = (c >>> 8) ^ CRC_TABLE[(c ^ bytes[i]) & 0xFF];
  return (c ^ (-1)) >>> 0;
}

function dosDateTime(d) {
  const time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((Math.floor(d.getSeconds() / 2)) & 31);
  const date = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
  return { time: time, date: date };
}

function createZip(files, now) {
  const enc = new TextEncoder();
  const dt = dosDateTime(now || new Date());
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const f of files) {
    const nameB = enc.encode(f.name);
    const dataB = enc.encode(f.text);
    const crc = crc32(dataB);

    const lh = new Uint8Array(30 + nameB.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dt.time, true);
    lv.setUint16(12, dt.date, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataB.length, true);
    lv.setUint32(22, dataB.length, true);
    lv.setUint16(26, nameB.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameB, 30);
    locals.push(lh, dataB);

    const ch = new Uint8Array(46 + nameB.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dt.time, true);
    cv.setUint16(14, dt.date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataB.length, true);
    cv.setUint32(24, dataB.length, true);
    cv.setUint16(28, nameB.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameB, 46);
    centrals.push(ch);

    offset += lh.length + dataB.length;
  }

  let cdSize = 0;
  for (const c of centrals) cdSize += c.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const out = new Uint8Array(offset + cdSize + 22);
  let pos = 0;
  for (const part of locals) { out.set(part, pos); pos += part.length; }
  for (const part of centrals) { out.set(part, pos); pos += part.length; }
  out.set(eocd, pos);
  return out;
}

/* ============================================================
   Aggregation
   ============================================================ */

function generateAll(state) {
  const qs = buildQuestions(state);
  return {
    llms: buildLlmsTxt(state),
    schema: buildLocalBusinessJsonLd(state),
    faq: buildFaqJsonLd(state),
    robots: buildRobotsTxt(state),
    questionsList: qs,
    questions: qs.map((q, i) => (i + 1) + ". " + q).join("\n"),
    checklist: buildChecklistText(state)
  };
}

/* ============================================================
   State persistence (localStorage) + JSON import/export
   ============================================================ */

function saveState(state) {
  try {
    localStorage.setItem(AIVK_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) { return false; }
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(AIVK_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return null; }
}

/* Validates/coerces arbitrary parsed JSON into a safe state object. */
function sanitizeState(obj) {
  const base = defaultState();
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
  const data = (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) ? obj.data : obj;

  if (data.business && typeof data.business === "object" && !Array.isArray(data.business)) {
    for (const key of Object.keys(base.business)) {
      if (key === "hours") {
        if (data.business.hours && typeof data.business.hours === "object") {
          for (const d of DAYS) {
            base.business.hours[d] = typeof data.business.hours[d] === "string" ? data.business.hours[d] : "";
          }
        }
      } else if (typeof data.business[key] === "string" || typeof data.business[key] === "number") {
        base.business[key] = String(data.business[key]);
      }
    }
  }

  const toArr = (v, make) =>
    Array.isArray(v) ? v.filter((x) => x && typeof x === "object" && !Array.isArray(x)).map(make) : [];

  base.services = toArr(data.services, (x) => ({ name: String(x.name == null ? "" : x.name), price: String(x.price == null ? "" : x.price) }));
  base.faqs = toArr(data.faqs, (x) => ({ q: String(x.q == null ? "" : x.q), a: String(x.a == null ? "" : x.a) }));
  base.links = toArr(data.links, (x) => ({ label: String(x.label == null ? "" : x.label), url: String(x.url == null ? "" : x.url) }));

  if (data.checklist && typeof data.checklist === "object" && !Array.isArray(data.checklist)) {
    base.checklist = Object.assign({}, data.checklist);
  }
  base.isSample = !!data.isSample;
  return base;
}

function importData(parsed) {
  const st = sanitizeState(parsed);
  if (!st) throw new Error("not an ai-visibility-kit file");
  return st;
}

function exportData(state) {
  return {
    app: "ai-visibility-kit",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: cloneJson(state)
  };
}

/* ============================================================
   Browser UI (only runs when a DOM is present)
   ============================================================ */

let state = null;
let generated = {};
let activeTab = "llms";

function $(id) { return document.getElementById(id); }

const FIELD_MAP = {
  bizName: (v) => { state.business.name = v; },
  bizUrl: (v) => { state.business.url = v; },
  bizCat: (v) => { state.business.category = v; $("catOtherWrap").hidden = v !== "other"; },
  bizCatOther: (v) => { state.business.categoryOther = v; },
  bizCity: (v) => { state.business.city = v; },
  bizPhone: (v) => { state.business.phone = v; },
  bizEmail: (v) => { state.business.email = v; },
  bizDesc: (v) => { state.business.description = v; }
};

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2200);
}

let saveTimer = null;
function persistSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistNow, 400);
}

function persistNow() {
  const ok = saveState(state);
  const el = $("saveState");
  el.textContent = ok ? "Saved" : "Autosave unavailable in this browser";
  el.classList.add("on");
  clearTimeout(persistNow._t);
  persistNow._t = setTimeout(() => { el.textContent = ""; el.classList.remove("on"); }, 1800);
}

/* ---------- static builders (run once per structural change) ---------- */

function buildCategoryOptions() {
  const sel = $("bizCat");
  sel.textContent = "";
  for (const c of CATEGORIES) {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.label;
    sel.append(o);
  }
}

function buildHoursGrid() {
  const grid = $("hoursGrid");
  for (const d of DAYS) {
    const cell = document.createElement("div");
    cell.className = "hcell";
    const lab = document.createElement("label");
    lab.textContent = DAY_NAMES[d];
    lab.setAttribute("for", "hours-" + d);
    const inp = document.createElement("input");
    inp.type = "text";
    inp.id = "hours-" + d;
    inp.dataset.day = d;
    inp.autocomplete = "off";
    inp.placeholder = d === "sun" ? "Closed" : "09:00-17:30";
    cell.append(lab, inp);
    grid.append(cell);
  }
}

function mkBtn(sym, label, act, kind, idx) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "icon-btn";
  b.textContent = sym;
  b.setAttribute("aria-label", label);
  b.dataset.act = act;
  b.dataset.kind = kind;
  b.dataset.idx = String(idx);
  return b;
}

function rowActions(idx, total, kind) {
  const wrap = document.createElement("div");
  wrap.className = "row-actions";
  const up = mkBtn("↑", "Move " + kind + " up", "up", kind, idx);
  up.disabled = idx === 0;
  const down = mkBtn("↓", "Move " + kind + " down", "down", kind, idx);
  down.disabled = idx === total - 1;
  const del = mkBtn("×", "Delete " + kind, "del", kind, idx);
  wrap.append(up, down, del);
  return wrap;
}

function rowFor(kind, item, idx, total) {
  const row = document.createElement("div");
  row.dataset.row = kind;
  row.dataset.idx = String(idx);

  if (kind === "service") {
    row.className = "row svc-row";
    const name = document.createElement("input");
    name.type = "text";
    name.placeholder = "Service (e.g. Classic haircut)";
    name.value = item.name;
    name.dataset.field = "name";
    name.setAttribute("aria-label", "Service name");
    const price = document.createElement("input");
    price.type = "text";
    price.placeholder = "£0";
    price.value = item.price;
    price.dataset.field = "price";
    price.setAttribute("aria-label", "Price");
    row.append(name, price, rowActions(idx, total, kind));
    return row;
  }

  if (kind === "faq") {
    row.className = "row faq-row";
    const q = document.createElement("input");
    q.type = "text";
    q.placeholder = "Question (e.g. Do I need an appointment?)";
    q.value = item.q;
    q.dataset.field = "q";
    q.setAttribute("aria-label", "FAQ question");
    const a = document.createElement("textarea");
    a.rows = 2;
    a.placeholder = "Answer";
    a.value = item.a;
    a.dataset.field = "a";
    a.setAttribute("aria-label", "FAQ answer");
    row.append(q, a, rowActions(idx, total, kind));
    return row;
  }

  row.className = "row link-row";
  const label = document.createElement("input");
  label.type = "text";
  label.placeholder = "Label (e.g. Instagram)";
  label.value = item.label;
  label.dataset.field = "label";
  label.setAttribute("aria-label", "Link label");
  const url = document.createElement("input");
  url.type = "text";
  url.placeholder = "https://…";
  url.value = item.url;
  url.dataset.field = "url";
  url.setAttribute("aria-label", "Link URL");
  row.append(label, url, rowActions(idx, total, kind));
  return row;
}

function renderRows(kind) {
  const cont = kind === "service" ? $("svcRows") : kind === "faq" ? $("faqRows") : $("linkRows");
  cont.textContent = "";
  const arr = kind === "service" ? state.services : kind === "faq" ? state.faqs : state.links;
  arr.forEach((item, i) => cont.append(rowFor(kind, item, i, arr.length)));
}

function buildChecklistDom() {
  const ul = $("checkList");
  ul.textContent = "";
  for (const it of CHECKLIST_ITEMS) {
    const li = document.createElement("li");
    li.className = "check";
    const lab = document.createElement("label");
    lab.className = "check-label";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.dataset.ck = it.id;
    cb.checked = !!state.checklist[it.id];
    const box = document.createElement("span");
    box.className = "check-txt";
    const st = document.createElement("strong");
    st.textContent = it.title;
    const sm = document.createElement("small");
    sm.textContent = it.detail;
    box.append(st, sm);
    lab.append(cb, box);
    li.append(lab);
    ul.append(li);
  }
  updateChecklistProgress();
}

function updateChecklistProgress() {
  const done = CHECKLIST_ITEMS.filter((it) => state.checklist[it.id]).length;
  $("checkProgress").textContent = done + "/" + CHECKLIST_ITEMS.length + " done";
  $("checkBar").style.width = Math.round((done / CHECKLIST_ITEMS.length) * 100) + "%";
}

function updateSampleBanner() {
  $("sampleBanner").hidden = !state.isSample;
}

function updateNameHint() {
  const ok = !!trimVal(state.business.name);
  $("bizName").classList.toggle("invalid", !ok);
  $("nameHint").hidden = ok;
}

function renderForm() {
  const b = state.business;
  $("bizName").value = b.name;
  $("bizUrl").value = b.url;
  if (!CATEGORIES.some((c) => c.id === b.category)) state.business.category = "other";
  $("bizCat").value = state.business.category;
  $("catOtherWrap").hidden = state.business.category !== "other";
  $("bizCatOther").value = b.categoryOther;
  $("bizCity").value = b.city;
  $("bizPhone").value = b.phone;
  $("bizEmail").value = b.email;
  $("bizDesc").value = b.description;
  for (const d of DAYS) $("hours-" + d).value = b.hours[d] || "";
  renderRows("service");
  renderRows("faq");
  renderRows("link");
  buildChecklistDom();
  updateSampleBanner();
  updateNameHint();
}

/* ---------- outputs rendering ---------- */

function renderOutputs() {
  generated = generateAll(state);
  $("out-llms").textContent = generated.llms;
  $("out-schema").textContent = generated.schema;
  $("out-faq").textContent = generated.faq;
  $("out-robots").textContent = generated.robots;
  $("out-questions").textContent = generated.questions;
  $("qCount").textContent = generated.questionsList.length + " questions · rebuilt live from your details";
  updateChecklistProgress();
  renderValidation();
}

function renderValidation() {
  const warns = [];
  if (!trimVal(state.business.name)) {
    warns.push("Business name is empty — outputs use a placeholder until you add it.");
  }
  const u = normalizeUrl(state.business.url);
  if (!u) {
    warns.push("No website URL yet — llms.txt and the schema will skip website fields.");
  } else if (!urlLooksValid(u)) {
    warns.push("That website URL doesn't look complete — expected something like https://example.com.");
  }
  if (!(state.services || []).some((x) => trimVal(x.name))) {
    warns.push("No services yet — price-based buyer questions and JSON-LD offers are skipped.");
  }
  if (!(state.faqs || []).some((f) => trimVal(f.q) && trimVal(f.a))) {
    warns.push("No complete FAQ pairs yet — the FAQPage output will be empty.");
  }
  const box = $("validationBox");
  const list = $("validationList");
  list.textContent = "";
  for (const w of warns) {
    const li = document.createElement("li");
    li.textContent = w;
    list.append(li);
  }
  box.hidden = warns.length === 0;
}

/* ---------- tabs ---------- */

const TAB_ORDER = ["llms", "schema", "faq", "robots", "questions", "checklist"];

function setTab(id) {
  if (TAB_ORDER.indexOf(id) === -1) return;
  activeTab = id;
  for (const b of $("tabs").querySelectorAll("[role=tab]")) {
    const on = b.dataset.tab === id;
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.tabIndex = on ? 0 : -1;
    const panel = $("panel-" + b.dataset.tab);
    if (panel) panel.hidden = !on;
  }
}

/* ---------- copy / download ---------- */

async function copyText(text) {
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch (err) { ok = false; }
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    } catch (err) { ok = false; }
  }
  toast(ok ? "Copied to clipboard" : "Copy blocked by the browser — select the text and copy manually");
}

function downloadFile(filename, text, mime) {
  const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadOutput(key) {
  const fname = FILE_NAMES[key] || "output.txt";
  const mime = (key === "schema" || key === "faq") ? "text/html;charset=utf-8" : "text/plain;charset=utf-8";
  downloadFile(fname, generated[key] || "", mime);
  toast("Downloading " + fname);
}

function downloadZip() {
  try {
    const u8 = createZip(buildZipFiles(state));
    const blob = new Blob([u8], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-visibility-pack.zip";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("ZIP built in your browser — 7 files, no libraries");
  } catch (err) {
    toast("ZIP failed — use the individual Download buttons instead");
  }
}

/* ---------- events ---------- */

function onFormInput(e) {
  const t = e.target;
  let handled = false;

  if (t.dataset && t.dataset.day) {
    state.business.hours[t.dataset.day] = t.value;
    handled = true;
  } else if (t.id && FIELD_MAP[t.id]) {
    FIELD_MAP[t.id](t.value, t);
    handled = true;
  } else if (t.dataset && t.dataset.field) {
    const row = t.closest("[data-row]");
    if (row) {
      const i = parseInt(row.dataset.idx, 10);
      const kind = row.dataset.row;
      const arr = kind === "service" ? state.services : kind === "faq" ? state.faqs : state.links;
      if (arr && arr[i]) { arr[i][t.dataset.field] = t.value; handled = true; }
    }
  }

  if (!handled) return;

  state.isSample = false;
  updateSampleBanner();
  updateNameHint();
  persistSoon();
  renderOutputs();
}

function onFormClick(e) {
  const add = e.target.closest("[data-add]");
  if (add) {
    const kind = add.dataset.add;
    if (kind === "service") state.services.push({ name: "", price: "" });
    else if (kind === "faq") state.faqs.push({ q: "", a: "" });
    else state.links.push({ label: "", url: "" });
    renderForm();
    renderOutputs();
    persistNow();
    return;
  }

  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const kind = btn.dataset.kind;
  const i = parseInt(btn.dataset.idx, 10);
  const arr = kind === "service" ? state.services : kind === "faq" ? state.faqs : state.links;
  if (!arr || !arr[i]) return;

  if (btn.dataset.act === "del") {
    arr.splice(i, 1);
  } else if (btn.dataset.act === "up" && i > 0) {
    const tmp = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = tmp;
  } else if (btn.dataset.act === "down" && i < arr.length - 1) {
    const tmp = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = tmp;
  } else {
    return;
  }
  renderForm();
  renderOutputs();
  persistNow();
}

function bindEvents() {
  $("formCol").addEventListener("input", onFormInput);

  /* URL auto-https on blur/change */
  $("formCol").addEventListener("change", (e) => {
    if (e.target && e.target.id === "bizUrl") {
      const n = normalizeUrl(e.target.value);
      if (n && n !== e.target.value) {
        e.target.value = n;
        state.business.url = n;
        persistSoon();
        renderOutputs();
      }
    }
  });

  $("formCol").addEventListener("click", onFormClick);

  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) setTab(b.dataset.tab);
  });

  $("tabs").addEventListener("keydown", (e) => {
    const i = TAB_ORDER.indexOf(activeTab);
    let j = null;
    if (e.key === "ArrowRight") j = (i + 1) % TAB_ORDER.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = TAB_ORDER.length - 1;
    if (j !== null) {
      e.preventDefault();
      setTab(TAB_ORDER[j]);
      $("tab-" + TAB_ORDER[j]).focus();
    }
  });

  $("panels").addEventListener("click", (e) => {
    const c = e.target.closest("[data-copy]");
    const d = e.target.closest("[data-download]");
    if (c) copyText(generated[c.dataset.copy] || "");
    else if (d) downloadOutput(d.dataset.download);
  });

  $("checkList").addEventListener("change", (e) => {
    const cb = e.target.closest("input[data-ck]");
    if (!cb) return;
    state.checklist[cb.dataset.ck] = cb.checked;
    updateChecklistProgress();
    generated.checklist = buildChecklistText(state);
    persistSoon();
  });

  $("btnResetChecks").addEventListener("click", () => {
    if (confirm("Untick all checklist items?")) {
      state.checklist = {};
      buildChecklistDom();
      generated.checklist = buildChecklistText(state);
      persistNow();
    }
  });

  $("btnSample").addEventListener("click", () => {
    if (!confirm("Replace the current details with the sample business?")) return;
    state = sampleState();
    persistNow();
    renderForm();
    renderOutputs();
    toast("Sample business loaded — it is fictional (example.com)");
  });

  $("btnClear").addEventListener("click", () => {
    if (!confirm("Clear all details? Consider Export JSON first — this cannot be undone.")) return;
    state = defaultState();
    persistNow();
    renderForm();
    renderOutputs();
    toast("Cleared — start filling in your details");
  });

  $("btnExport").addEventListener("click", () => {
    downloadFile("ai-visibility-data.json", JSON.stringify(exportData(state), null, 2), "application/json");
    toast("Exported ai-visibility-data.json");
  });

  $("btnImport").addEventListener("click", () => $("importFile").click());

  $("importFile").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        state = importData(JSON.parse(String(r.result)));
        persistNow();
        renderForm();
        renderOutputs();
        toast("Imported — details replaced");
      } catch (err) {
        toast("Import failed: " + (err && err.message ? err.message : "invalid file"));
      }
    };
    r.onerror = () => toast("Import failed: could not read the file");
    r.readAsText(f);
  });

  $("btnZip").addEventListener("click", downloadZip);

  window.addEventListener("beforeunload", persistNow);
}

/* ---------- init ---------- */

function init() {
  state = loadSavedState() || sampleState();
  buildCategoryOptions();
  buildHoursGrid();
  renderForm();
  renderOutputs();
  bindEvents();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}

/* Node-friendly exports for testing (ignored in the browser) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    DAYS, DAY_NAMES, DAY_SHORT, CATEGORIES, CHECKLIST_ITEMS, AI_BOTS, FILE_NAMES,
    SAMPLE_DATA, defaultState, sampleState, sanitizeState, importData, exportData, cloneJson,
    normalizeUrl, urlLooksValid, trimVal, categoryMeta,
    parseDayHours, hoursSummary, parsePrice, priceRangeFor,
    buildLlmsTxt, localBusinessData, buildLocalBusinessJsonLd, buildFaqJsonLd,
    buildRobotsTxt, buildQuestions, buildChecklistText, buildPackReadme,
    buildZipFiles, createZip, generateAll, crc32
  };
}
