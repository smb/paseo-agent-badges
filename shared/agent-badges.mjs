function modelPart(modelId) {
  const lastPart = modelId.split("/").at(-1)?.trim() ?? "";
  return lastPart.replace(/\s*\[[^\]]*\]/g, "").trim();
}

// Spellings that plain capitalization gets wrong.
const SPELLINGS = {
  gpt: "GPT", glm: "GLM", oss: "OSS", vl: "VL", tts: "TTS", ai: "AI",
  deepseek: "DeepSeek", minimax: "MiniMax", mimo: "MiMo", qwq: "QwQ",
};
// IDs without a version number are only reformatted when they start with one of these; anything else stays as it is.
const KNOWN = new Set([
  "auto", "default", "opus", "sonnet", "haiku", "fable", "gemini", "grok", "kimi", "qwen", "mistral", "devstral",
  "codestral", "composer", "llama", "muse", "nova", ...Object.keys(SPELLINGS),
]);

function word(token) {
  const lower = token.toLowerCase();
  if (Object.hasOwn(SPELLINGS, lower)) return SPELLINGS[lower];
  if (/^o\d/.test(lower)) return lower;
  // Sizes and short codes: 120b, k2.5, v4, a3b.
  if (/^\d+(?:\.\d+)?[bkm]$|^[a-z]\d+(?:\.\d+)?$|^[a-z]\d+[a-z]$/.test(lower)) return lower.toUpperCase();
  return token[0].toUpperCase() + token.slice(1);
}

export function formatModelName(modelId) {
  const [base = "", ...extras] = modelPart(modelId).split(":");
  const undated = base.replace(/[-@_](?:\d{8}|\d{4}-\d{2}-\d{2})(?=$|-)/g, "");
  const trimmed = undated.replace(/-latest$/i, "").replace(/^~/, "");
  const tokens = trimmed.split(/[-_\s]+/).filter(Boolean);
  const claude = tokens[0]?.toLowerCase() === "claude";
  if (claude) tokens.shift();
  if (tokens.length === 0) return modelPart(modelId) || modelId;

  // "5-6" is the version 5.6; longer or zero-padded numbers are dates and sizes and stay apart.
  const parts = [];
  for (const token of tokens) {
    if (/^(?:0|[1-9]\d?)$/.test(token) && /^\d{1,2}(?:\.\d{1,2})?$/.test(parts.at(-1) ?? "")) {
      parts[parts.length - 1] += `.${token}`;
    } else parts.push(token);
  }
  // The old Claude order: claude-3-5-sonnet.
  if (claude && /^\d/.test(parts[0]) && /^(?:opus|sonnet|haiku)$/i.test(parts[1] ?? "")) {
    [parts[0], parts[1]] = [parts[1], parts[0]];
  }

  const known = claude || trimmed !== undated || KNOWN.has(parts[0].toLowerCase().replace(/[\d.]+$/, ""));
  if (!known && !/\d/.test(parts.join(""))) return modelPart(modelId);

  const words = [...parts, ...extras.filter(Boolean)].map(word);
  if ((words[0] === "GPT" || words[0] === "GLM") && /^\d/.test(words[1] ?? "")) words.splice(0, 2, `${words[0]}-${words[1]}`);
  return words.join(" ");
}

function cleanCatalogLabel(label) {
  return label
    .trim()
    .replace(/^(?:[A-Za-z][\w .-]{1,19}:\s+|(?:Anthropic|OpenAI|Google)\/)/, "")
    .replace(/^Claude (\d+(?:\.\d+)?) (Opus|Sonnet|Haiku)/, "$2 $1")
    .replace(/^Claude (?=\S)/, "")
    .replace(/\s*\(latest\)$/i, "")
    .replace(/^(GPT-\d+(?:\.\d+)*o?)-(.+)$/, (_, version, rest) => `${version} ${rest.replaceAll("-", " ")}`);
}

/** The name Paseo's model catalog gives this model, else the formatted ID. */
export function modelName(catalog, providerId, modelId) {
  const models = catalog?.find((entry) => entry.provider === providerId)?.models ?? [];
  const model = models.find((m) => m.id === modelId) ?? models.find((m) => m.aliases?.includes(modelId));
  const label = cleanCatalogLabel(model?.label ?? "");
  // Some providers just repeat the ID as the name.
  return /[A-Z ]/.test(label) ? label : formatModelName(modelId);
}

// updatedAt changes constantly while an agent runs, so two running agents would keep swapping places.
function activityTime(agent) {
  return Date.parse(agent.lastUserMessageAt ?? agent.updatedAt ?? "") || 0;
}

export function selectAgentBadges(agents, workspaceId, catalog) {
  const relevant = agents
    .map((agent, index) => ({ agent, index }))
    .filter(
      ({ agent }) =>
        agent.workspaceId === workspaceId &&
        !agent.archivedAt &&
        agent.background !== true &&
        !agent.parentAgentId,
    )
    .sort((left, right) => activityTime(right.agent) - activityTime(left.agent) || left.index - right.index);

  const distinct = [];
  const seen = new Set();
  for (const { agent } of relevant) {
    const providerId = agent.runtimeInfo?.provider || agent.provider;
    if (!providerId) continue;

    const modelId = agent.runtimeInfo?.model ?? agent.model ?? null;
    const thinkingOptionId =
      agent.effectiveThinkingOptionId ?? agent.runtimeInfo?.thinkingOptionId ?? agent.thinkingOptionId ?? null;
    const key = JSON.stringify([providerId, modelId, thinkingOptionId]);
    if (seen.has(key)) continue;
    seen.add(key);

    const name = modelId ? modelName(catalog, providerId, modelId) : providerId;
    const label = thinkingOptionId ? `${name} · ${thinkingOptionId}` : name;
    const accessibilityLabel = [providerId, modelId, thinkingOptionId].filter(Boolean).join(", ");
    distinct.push({ providerId, modelId, thinkingOptionId, modelName: name, label, accessibilityLabel });
  }

  if (distinct.length === 0) return null;
  return { badges: distinct.slice(0, 2), overflow: Math.max(0, distinct.length - 2) };
}
