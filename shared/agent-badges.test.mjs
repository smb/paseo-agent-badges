import assert from "node:assert/strict";
import test from "node:test";
import { formatModelName, modelName, selectAgentBadges } from "./agent-badges.mjs";

test("formats versioned model IDs without provider prefixes or bracketed suffixes", () => {
  assert.equal(formatModelName("claude-opus-5-6"), "Opus 5.6");
  assert.equal(formatModelName("claude-opus-5.6"), "Opus 5.6");
  assert.equal(formatModelName("claude-fable-5-2"), "Fable 5.2");
  assert.equal(formatModelName("claude-haiku-5-5-20261001"), "Haiku 5.5");
  assert.equal(formatModelName("openai/gpt-6.2-sol[1m]"), "GPT-6.2 Sol");
  assert.equal(formatModelName("gpt-6-luna"), "GPT-6 Luna");
});

test("keeps an unknown model format unchanged after provider and bracket cleanup", () => {
  assert.equal(formatModelName("vendor/custom-model-alpha[1m]"), "custom-model-alpha");
});

test("selects recent distinct runtime combinations and excludes archived, background, and child agents", () => {
  const agents = [
    {
      id: "old-duplicate",
      workspaceId: "workspace-a",
      provider: "claude",
      model: "claude-fable-5-2",
      effectiveThinkingOptionId: "high",
      updatedAt: "2026-12-30T10:00:00.000Z",
    },
    {
      id: "runtime-wins",
      workspaceId: "workspace-a",
      provider: "configured-provider",
      model: "claude-opus-5-6",
      runtimeInfo: {
        provider: "claude",
        model: "claude-fable-5-2",
        thinkingOptionId: "runtime-level",
      },
      effectiveThinkingOptionId: "high",
      thinkingOptionId: "configured-level",
      status: "idle",
      updatedAt: "2026-12-31T12:00:00.000Z",
    },
    {
      id: "second",
      workspaceId: "workspace-a",
      provider: "codex",
      model: "gpt-6.2-sol",
      thinkingOptionId: "medium",
      status: "closed",
      updatedAt: "2026-12-31T11:00:00.000Z",
    },
    {
      id: "third",
      workspaceId: "workspace-a",
      provider: "claude",
      model: "claude-opus-5-6",
      thinkingOptionId: "high",
      updatedAt: "2026-12-31T10:00:00.000Z",
    },
    {
      id: "fourth",
      workspaceId: "workspace-a",
      provider: "claude",
      model: "claude-haiku-5-5-20261001",
      updatedAt: "2026-12-31T09:00:00.000Z",
    },
    {
      id: "archived",
      workspaceId: "workspace-a",
      provider: "claude",
      model: "archived-model-1",
      archivedAt: "2026-12-31T13:00:00.000Z",
      updatedAt: "2026-12-31T13:00:00.000Z",
    },
    {
      id: "background",
      workspaceId: "workspace-a",
      provider: "claude",
      model: "background-model-1",
      background: true,
      updatedAt: "2026-12-31T14:00:00.000Z",
    },
    {
      id: "child",
      workspaceId: "workspace-a",
      provider: "claude",
      model: "child-model-1",
      parentAgentId: "parent",
      updatedAt: "2026-12-31T15:00:00.000Z",
    },
    {
      id: "other-workspace",
      workspaceId: "workspace-b",
      provider: "claude",
      model: "other-model-1",
      updatedAt: "2026-12-31T16:00:00.000Z",
    },
  ];

  const selection = selectAgentBadges(agents, "workspace-a");
  assert.deepEqual(selection, {
    badges: [
      {
        providerId: "claude",
        modelId: "claude-fable-5-2",
        thinkingOptionId: "high",
        modelName: "Fable 5.2",
        label: "Fable 5.2 · high",
        accessibilityLabel: "claude, claude-fable-5-2, high",
      },
      {
        providerId: "codex",
        modelId: "gpt-6.2-sol",
        thinkingOptionId: "medium",
        modelName: "GPT-6.2 Sol",
        label: "GPT-6.2 Sol · medium",
        accessibilityLabel: "codex, gpt-6.2-sol, medium",
      },
    ],
    overflow: 2,
  });
});

test("returns null when the workspace has no eligible agent", () => {
  assert.equal(
    selectAgentBadges(
      [
        {
          workspaceId: "workspace-a",
          provider: "claude",
          model: "claude-opus-5-6",
          archivedAt: "2026-12-31T12:00:00.000Z",
        },
      ],
      "workspace-a",
    ),
    null,
  );
});

test("uses the provider name when the model is unknown and keeps distinct thinking levels", () => {
  assert.deepEqual(
    selectAgentBadges(
      [
        {
          workspaceId: "workspace-a",
          provider: "codex",
          model: null,
          effectiveThinkingOptionId: "high",
          updatedAt: "2026-12-31T12:00:00.000Z",
        },
        {
          workspaceId: "workspace-a",
          provider: "codex",
          model: null,
          effectiveThinkingOptionId: "low",
          updatedAt: "2026-12-31T11:00:00.000Z",
        },
      ],
      "workspace-a",
    ),
    {
      badges: [
        {
          providerId: "codex",
          modelId: null,
          thinkingOptionId: "high",
          modelName: "codex",
          label: "codex · high",
          accessibilityLabel: "codex, high",
        },
        {
          providerId: "codex",
          modelId: null,
          thinkingOptionId: "low",
          modelName: "codex",
          label: "codex · low",
          accessibilityLabel: "codex, low",
        },
      ],
      overflow: 0,
    },
  );
});

test("keeps the order stable while a running agent updates", () => {
  const agent = (model, lastUserMessageAt, updatedAt) => ({
    workspaceId: "workspace-a", provider: "claude", model, lastUserMessageAt, updatedAt,
  });
  const selection = selectAgentBadges(
    [
      agent("claude-opus-5-6", "2026-12-31T10:00:00.000Z", "2026-12-31T12:00:00.000Z"),
      agent("claude-fable-5-2", "2026-12-31T11:00:00.000Z", "2026-12-31T11:00:00.000Z"),
    ],
    "workspace-a",
  );
  assert.deepEqual(selection.badges.map((badge) => badge.label), ["Fable 5.2", "Opus 5.6"]);
});

test("formats unversioned, dated, and old-style IDs without losing the version", () => {
  const cases = {
    "kimi-k2.5": "Kimi K2.5",
    "deepseek-v4": "DeepSeek V4",
    "qwen3-coder-plus": "Qwen3 Coder Plus",
    "minimax-m3": "MiniMax M3",
    "gpt-4o-mini": "GPT-4o Mini",
    "gpt-4o-2024-11-20": "GPT-4o",
    "o3-mini": "o3 Mini",
    "claude-3-5-sonnet-20241022": "Sonnet 3.5",
    "claude-haiku-latest": "Haiku",
    "devstral-medium-latest": "Devstral Medium",
    "gpt-5.3-codex": "GPT-5.3 Codex",
    "grok-4.6": "Grok 4.6",
    "glm-5.1": "GLM-5.1",
    "gemini-3-pro-preview": "Gemini 3 Pro Preview",
    "composer-2": "Composer 2",
    "auto": "Auto",
    "qwen3.7-flash:thinking": "Qwen3.7 Flash Thinking",
    "mistral-large-2411": "Mistral Large 2411",
  };
  for (const [id, name] of Object.entries(cases)) assert.equal(formatModelName(id), name, id);
  assert.equal(formatModelName("claude"), "claude");
});

test("takes the name from the model catalog, by ID or alias, and unifies it", () => {
  const catalog = [
    {
      provider: "copilot",
      models: [
        { id: "claude-opus-5.5", label: "Claude Opus 5.5" },
        { id: "a", aliases: ["alias-a"], label: "Anthropic: Claude 3.5 Sonnet" },
        { id: "gpt-6.2-sol", label: "GPT-6.2-Sol" },
        { id: "gpt-5.3-codex", label: "GPT-5.3-Codex" },
        { id: "kimi-k2.5", label: "kimi-k2.5" },
      ],
    },
  ];
  const name = (id) => modelName(catalog, "copilot", id);
  assert.deepEqual(
    ["claude-opus-5.5", "alias-a", "gpt-6.2-sol", "gpt-5.3-codex", "kimi-k2.5"].map(name),
    ["Opus 5.5", "Sonnet 3.5", "GPT-6.2 Sol", "GPT-5.3 Codex", "Kimi K2.5"],
  );
  assert.equal(modelName(catalog, "codex", "claude-opus-5.5"), "Opus 5.5");
  assert.equal(modelName(undefined, "copilot", "gpt-6-luna"), "GPT-6 Luna");
  const agent = { workspaceId: "w", provider: "copilot", model: "alias-a", thinkingOptionId: "high" };
  assert.equal(selectAgentBadges([agent], "w", catalog).badges[0].label, "Sonnet 3.5 · high");
});
