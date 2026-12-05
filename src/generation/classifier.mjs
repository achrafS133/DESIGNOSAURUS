// Keyword intent classifier for the offline provider.
// A model provider can replace document filling later; this stays the local default.

const INDUSTRY_KEYWORDS = {
  fintech: ["bank", "finance", "fintech", "money", "payment", "account", "transaction", "crypto", "wallet", "invest", "loan", "credit"],
  healthtech: ["health", "medical", "clinic", "patient", "doctor", "hospital", "care", "symptom", "appointment", "pharmacy", "wellness"],
  devtools: ["code", "developer", "dev", "api", "tool", "github", "deploy", "debug", "console", "terminal", "ide", "software"],
  ecommerce: ["shop", "store", "product", "cart", "buy", "order", "ecommerce", "retail", "checkout", "catalog", "item"]
};

const MODE_KEYWORDS = {
  dark: ["dark mode", "dark", "night", "black"],
  light: ["light mode", "light", "bright", "white"]
};

const PAGE_KEYWORDS = [
  ["form", ["sign in", "login", "register", "form", "appointment"]],
  ["dashboard", ["dashboard", "overview", "console"]],
  ["catalog", ["catalog", "products", "product grid", "grid", "cart", "checkout"]]
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesKeyword(text, keyword) {
  const parts = keyword.trim().toLowerCase().split(/\s+/).map(escapeRegExp);
  const body = parts.length === 1 ? `${parts[0]}s?` : parts.join("\\s+");
  return new RegExp(`\\b${body}\\b`, "i").test(text);
}

function bestIndustry(text) {
  let industry = "fintech";
  let maxScore = 0;
  for (const [name, keywords] of Object.entries(INDUSTRY_KEYWORDS)) {
    const score = keywords.reduce((total, keyword) => total + (matchesKeyword(text, keyword) ? 1 : 0), 0);
    if (score > maxScore) {
      maxScore = score;
      industry = name;
    }
  }
  return { industry, confidence: maxScore > 0 ? "high" : "low" };
}

function detectMode(text) {
  for (const [mode, keywords] of Object.entries(MODE_KEYWORDS)) {
    if (keywords.some(keyword => matchesKeyword(text, keyword))) return mode;
  }
  return "light";
}

function detectPageType(text) {
  for (const [pageType, keywords] of PAGE_KEYWORDS) {
    if (keywords.some(keyword => matchesKeyword(text, keyword))) return pageType;
  }
  return "landing";
}

export function classifyIntent(prompt = "") {
  const text = String(prompt).toLowerCase();
  const { industry, confidence } = bestIndustry(text);
  let mode = detectMode(text);
  if (industry === "devtools" && !matchesKeyword(text, "light")) mode = "dark";
  return { industry, mode, pageType: detectPageType(text), confidence };
}

export function classifyPrompt(prompt = "") {
  return classifyIntent(prompt);
}
