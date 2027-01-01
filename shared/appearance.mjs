export const STYLES = ["text", "pill", "outline", "compact"];
export const COLOR_MODES = ["provider", "model"];
export const DEFAULTS = { style: "pill", colorBy: "provider" };

// Dark shades for light themes, light shades for dark themes, so text stays readable on its own tint.
export const COLORS = {
  gold: { light: "#7a5510", dark: "#d9b36c" },
  orange: { light: "#9a3f0c", dark: "#fdba74" },
  blue: { light: "#1d4ed8", dark: "#93c5fd" },
  violet: { light: "#6d28d9", dark: "#c4b5fd" },
  green: { light: "#166534", dark: "#86efac" },
  pink: { light: "#9d174d", dark: "#f9a8d4" },
  teal: { light: "#115e59", dark: "#5eead4" },
  red: { light: "#b91c1c", dark: "#fca5a5" },
  cyan: { light: "#155e75", dark: "#67e8f9" },
  lime: { light: "#3f6212", dark: "#bef264" },
  indigo: { light: "#3730a3", dark: "#a5b4fc" },
  neutral: { light: "#52525b", dark: "#b4b4bb" },
};

const PROVIDERS = [
  ["claude", "gold"], ["copilot", "orange"], ["codex", "blue"],
  // Paseo's other built-in providers.
  ["opencode", "teal"], ["pi", "lime"], ["omp", "pink"], ["antigravity", "indigo"], ["mistral-vibe", "red"], ["muse", "violet"],
  // The best known ACP agents.
  ["cursor", "neutral"], ["gemini", "cyan"], ["grok", "neutral"], ["kimi", "indigo"], ["qwen-code", "violet"],
  ["minimax-code", "red"], ["kiro", "violet"], ["goose", "lime"], ["devin", "green"], ["amp-acp", "red"],
  ["cline", "teal"], ["hermes", "pink"], ["fx", "cyan"], ["hoplite", "green"],
];
const PROVIDER_FALLBACK = ["violet", "green", "pink", "teal", "red"];
const FAMILIES = {
  opus: "violet", sonnet: "blue", fable: "pink", haiku: "green", sol: "gold", astra: "red", luna: "teal", terra: "lime",
  gemini: "cyan", grok: "neutral", deepseek: "indigo", qwen: "violet", kimi: "pink", glm: "teal", minimax: "red",
  mistral: "orange", devstral: "orange", codestral: "orange", llama: "blue", muse: "indigo", composer: "neutral",
  nova: "cyan", mai: "green",
  gpt: "blue",
};
const MODEL_FALLBACK = ["orange", "violet", "blue", "pink", "green", "gold", "red", "teal"];

function hashed(value, palette) {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return palette[hash % palette.length];
}

export function colorName(colorBy, providerId, modelId) {
  if (colorBy === "model" && modelId) {
    const words = modelId.split("/").at(-1).toLowerCase().split(/[^a-z]+/);
    const known = words.filter((word) => Object.hasOwn(FAMILIES, word));
    // "gpt" only counts when nothing narrower, such as "sol", is in the ID.
    const family = known.find((word) => word !== "gpt") ?? known[0];
    return family ? FAMILIES[family] : hashed(modelId, MODEL_FALLBACK);
  }
  const id = providerId.toLowerCase();
  const known = PROVIDERS.find(([prefix]) => id === prefix || id.startsWith(`${prefix}-`));
  return known ? known[1] : hashed(id, PROVIDER_FALLBACK);
}

export function colorValue(name, appearance) {
  return COLORS[name][appearance === "light" ? "light" : "dark"];
}

export const BAR_COUNT = 5;
const LEVELS = { off: 0, none: 0, minimal: 0, low: 1, medium: 2, high: 3, xhigh: 4, max: 5 };

/** Filled bars for a thinking level, or null for a level we do not know. */
export function thinkingBars(level) {
  return level && Object.hasOwn(LEVELS, level) ? LEVELS[level] : null;
}
