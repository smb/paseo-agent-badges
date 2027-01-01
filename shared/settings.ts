import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";
import { COLOR_MODES, DEFAULTS, STYLES } from "./appearance.mjs";

export const badgeSettings = defineSettings({
  id: "badge-settings",
  scope: "host",
  version: 1,
  schema: z.object({
    style: z.enum(STYLES).default(DEFAULTS.style),
    colorBy: z.enum(COLOR_MODES).default(DEFAULTS.colorBy),
  }),
});
