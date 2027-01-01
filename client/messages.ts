import { defineTranslations } from "@getpaseo/plugin/client";

export const messages = defineTranslations({
  resources: {
    en: {
      agentModel: "Agent model",
      settingsTitle: "Agent badges",
      style: "Style",
      style_text: "Text",
      style_pill: "Pill",
      style_outline: "Outline",
      style_compact: "Compact",
      colorBy: "Color by",
      colorBy_provider: "Provider",
      colorBy_model: "Model",
      settingsFailed: "Settings could not be loaded or saved.",
      moreModels_one: "{{count}} more agent model",
      moreModels_other: "{{count}} more agent models",
    },
    de: {
      agentModel: "Agentenmodell",
      settingsTitle: "Agenten-Badges",
      style: "Darstellung",
      style_text: "Text",
      style_pill: "Pille",
      style_outline: "Umriss",
      style_compact: "Kompakt",
      colorBy: "Farbe nach",
      colorBy_provider: "Provider",
      colorBy_model: "Modell",
      settingsFailed: "Einstellungen konnten nicht geladen oder gespeichert werden.",
      moreModels_one: "{{count}} weiteres Agentenmodell",
      moreModels_other: "{{count}} weitere Agentenmodelle",
    },
  },
});
