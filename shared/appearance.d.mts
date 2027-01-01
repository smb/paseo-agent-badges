export type BadgeStyle = "text" | "pill" | "outline" | "compact";
export type ColorMode = "provider" | "model";
export type ColorName =
  | "gold" | "orange" | "blue" | "violet" | "green" | "pink" | "teal" | "red" | "cyan" | "lime" | "indigo" | "neutral";

export const STYLES: readonly ["text", "pill", "outline", "compact"];
export const COLOR_MODES: readonly ["provider", "model"];
export const DEFAULTS: { style: BadgeStyle; colorBy: ColorMode };
export const COLORS: Record<ColorName, { light: string; dark: string }>;
export const BAR_COUNT: number;
export function colorName(colorBy: ColorMode, providerId: string, modelId: string | null): ColorName;
export function colorValue(name: ColorName, appearance: "light" | "dark" | undefined): string;
export function thinkingBars(level: string | null): number | null;
