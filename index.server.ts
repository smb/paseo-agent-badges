import type { PluginServerContext } from "@getpaseo/plugin/server";
import { badgeSettings } from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  server.registerSettings(badgeSettings);
  return () => {};
}
