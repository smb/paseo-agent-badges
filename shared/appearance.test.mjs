import assert from "node:assert/strict";
import test from "node:test";
import { COLORS, colorName, colorValue, thinkingBars } from "./appearance.mjs";

test("maps providers by ID prefix and models by family, with a stable hash for the rest", () => {
  assert.equal(colorName("provider", "claude-work", null), "gold");
  assert.equal(colorName("provider", "copilot-sdk", null), "orange");
  assert.equal(colorName("provider", "codex", "claude-opus-5-6"), "blue");
  assert.equal(colorName("model", "copilot", "claude-opus-5-6"), "violet");
  assert.equal(colorName("model", "codex", "openai/gpt-6.2-sol[1m]"), "gold");
  assert.equal(colorName("model", "codex", null), "blue");
  assert.equal(colorName("provider", "someone", null), colorName("provider", "someone", null));
  assert.equal(colorName("model", "x", "custom-model"), colorName("model", "y", "custom-model"));
  assert.ok(colorName("provider", "someone", null) in COLORS);
  assert.ok(colorName("model", "x", "constructor") in COLORS);
});

test("gives known providers and model families fixed colors without false prefix hits", () => {
  assert.equal(colorName("provider", "pi", null), "lime");
  assert.equal(colorName("provider", "fx-work", null), "cyan");
  assert.equal(colorName("provider", "qwen-code", null), "violet");
  // Unknown IDs are hashed, even when they start like a short known one.
  for (const id of ["pilot", "fxyz", "ompx"]) assert.ok(["violet", "green", "pink", "teal", "red"].includes(colorName("provider", id, null)));
  const family = (id) => colorName("model", "x", id);
  assert.equal(family("gpt-6.1-terra"), "lime");
  assert.equal(family("gpt-6.2-sol"), "gold");
  assert.equal(family("gpt-5.5"), "blue");
  assert.equal(family("qwen3-coder-plus"), "violet");
  assert.equal(family("mai-code-2"), "green");
});

test("maps thinking levels to bars and never guesses", () => {
  assert.deepEqual(["off", "none", "minimal", "low", "medium", "high", "xhigh", "max"].map(thinkingBars), [0, 0, 0, 1, 2, 3, 4, 5]);
  for (const level of ["ultra", "persistent", "ultracode"]) assert.equal(thinkingBars(level), null);
  assert.equal(thinkingBars("turbo"), null);
  assert.equal(thinkingBars("constructor"), null);
  assert.equal(thinkingBars(null), null);
});

const rgb = (hex) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

function luminance(channels) {
  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test("keeps text at 4.5:1 or better on its own 15% tint in light and dark themes", () => {
  const surfaces = { light: ["#ffffff", "#f4f4f5"], dark: ["#101010", "#27272a"] };
  for (const [appearance, grounds] of Object.entries(surfaces)) {
    for (const name of Object.keys(COLORS)) {
      const text = rgb(colorValue(name, appearance));
      for (const ground of grounds) {
        const tint = rgb(ground).map((channel, i) => channel + (text[i] - channel) * (0x26 / 255));
        const [low, high] = [luminance(text), luminance(tint)].sort((a, b) => a - b);
        const ratio = (high + 0.05) / (low + 0.05);
        assert.ok(ratio >= 4.5, `${name} ${appearance} on ${ground}: ${ratio.toFixed(2)}`);
      }
    }
  }
});
