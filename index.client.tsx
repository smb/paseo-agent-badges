import type { PluginClientContext } from "@getpaseo/plugin/client";
import { AgentModelBadge } from "./client/badge";
import { messages } from "./client/messages";
import { BadgeSettingsScreen } from "./client/settings";

export default function contribute(client: PluginClientContext) {
  const removeSettings = client.addSettingsScreen({
    id: "settings",
    title: messages.message("settingsTitle"),
    icon: "Settings",
    Component: BadgeSettingsScreen,
  });
  const removeBadge = client.addWorkspaceRowBadgeItem({
    id: "agent-model",
    title: messages.message("agentModel"),
    icon: "Bot",
    Component: AgentModelBadge,
  });
  return () => {
    removeBadge();
    removeSettings();
  };
}
