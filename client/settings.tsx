import { useSettings, useTranslation, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { SettingsCard, SettingsSection, SettingsSelect } from "@getpaseo/plugin/client/ui";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { AgentBadge } from "../shared/agent-badges.mjs";
import { COLOR_MODES, DEFAULTS, STYLES } from "../shared/appearance.mjs";
import type { BadgeStyle, ColorMode } from "../shared/appearance.mjs";
import { badgeSettings } from "../shared/settings";
import { BadgeChip } from "./chip";
import { messages } from "./messages";

const example = (providerId: string, modelId: string, name: string, level: string): AgentBadge => ({
  providerId,
  modelId,
  thinkingOptionId: level,
  modelName: name,
  label: `${name} · ${level}`,
  accessibilityLabel: `${providerId}, ${modelId}, ${level}`,
});

const EXAMPLES = [
  example("claude", "claude-opus-5-6", "Opus 5.6", "high"),
  example("copilot", "claude-opus-5.6", "Opus 5.6", "high"),
  example("codex", "gpt-6.2-sol", "GPT-6.2 Sol", "medium"),
];

export function BadgeSettingsScreen({ theme, layout }: PluginSurfaceProps) {
  const settings = useSettings(badgeSettings);
  const { t } = useTranslation(messages);
  const [failed, setFailed] = useState(false);
  const values = settings.status === "ready" ? settings.values : DEFAULTS;
  const locked = (settings.status !== "ready" && settings.status !== "invalid") || settings.saving;
  const fontSize = theme.fontSize?.base ?? 14;

  async function save(change: { style?: BadgeStyle; colorBy?: ColorMode }) {
    if (settings.status !== "ready" && settings.status !== "invalid") return;
    setFailed(false);
    setFailed(!(await settings.save({ ...values, ...change }, settings.revision)));
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.surface0 }}
      contentContainerStyle={{ padding: layout.compact ? 16 : 24, gap: 10 }}
    >
      <SettingsSection title={t("style")}>
        <SettingsCard>
          <View accessibilityRole="radiogroup">
            {STYLES.map((style) => {
              const active = values.style === style;
              return (
                <Pressable
                  key={style}
                  accessibilityRole="radio"
                  accessibilityLabel={t(`style_${style}`)}
                  accessibilityState={{ selected: active, checked: active, disabled: locked }}
                  aria-checked={active}
                  disabled={locked}
                  onPress={() => void save({ style })}
                  style={{
                    padding: 12,
                    gap: 8,
                    borderWidth: 1,
                    borderRadius: 8,
                    borderColor: active ? theme.colors.accent : "transparent",
                    backgroundColor: active ? theme.colors.surface2 : "transparent",
                  }}
                >
                  <Text style={{ color: theme.colors.foreground, fontSize }}>
                    {`${active ? "●" : "○"}  ${t(`style_${style}`)}`}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 20, overflow: "hidden" }}>
                    {EXAMPLES.map((badge) => (
                      <BadgeChip key={badge.providerId} theme={theme} style={style} colorBy={values.colorBy} badge={badge} />
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </SettingsCard>
      </SettingsSection>
      <SettingsCard>
        <SettingsSelect
          label={t("colorBy")}
          value={values.colorBy}
          options={COLOR_MODES.map((mode) => ({ value: mode, label: t(`colorBy_${mode}`) }))}
          disabled={locked || values.style === "text"}
          onValueChange={(colorBy) => void save({ colorBy })}
        />
      </SettingsCard>
      <Text style={{ minHeight: 22, color: theme.colors.statusDanger, fontSize: theme.fontSize?.sm ?? 12 }}>
        {failed || settings.status === "error" || settings.status === "invalid" ? t("settingsFailed") : " "}
      </Text>
    </ScrollView>
  );
}
