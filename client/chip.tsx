import type { PluginTheme } from "@getpaseo/plugin";
import type { PluginIcon, PluginIconProps } from "@getpaseo/plugin/client";
import { ProviderIcon, WorkspaceRowBadge } from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";
import type { AgentBadge } from "../shared/agent-badges.mjs";
import { BAR_COUNT, colorName, colorValue, thinkingBars } from "../shared/appearance.mjs";
import type { BadgeStyle, ColorMode } from "../shared/appearance.mjs";

const providerIcons = new Map<string, PluginIcon>();

function getProviderIcon(provider: string): PluginIcon {
  let icon = providerIcons.get(provider);
  if (!icon) {
    icon = ({ size, color }: PluginIconProps) => <ProviderIcon provider={provider} size={size} color={color} />;
    providerIcons.set(provider, icon);
  }
  return icon;
}

interface Look {
  theme: PluginTheme;
  style: BadgeStyle;
}

// The sidebar's meta line is 16 high: no vertical padding, and the outline is an overlay so it adds nothing.
const LINE = 16;

function Chip({ theme, style, color, textColor, label, accessibilityLabel, icon, bars }: Look & {
  color: string;
  textColor: string;
  label: string;
  accessibilityLabel: string;
  icon?: string;
  bars?: number | null;
}) {
  const framed = style === "pill" || style === "outline";
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        // The "+n" counter has no icon and stays whole; named badges give way first.
        flexShrink: icon === undefined ? 0 : 1,
        minWidth: 0,
        paddingHorizontal: framed ? 6 : 0,
        borderRadius: 999,
        backgroundColor: style === "pill" ? `${color}26` : "transparent",
      }}
    >
      {style === "outline" && (
        <View
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: 999, borderWidth: 1, borderColor: `${color}80` }}
        />
      )}
      {icon !== undefined && (
        <View style={{ flexShrink: 0 }}>
          <ProviderIcon provider={icon} size={12} color={color} />
        </View>
      )}
      <Text
        numberOfLines={1}
        style={{ color: textColor, fontSize: theme.fontSize?.sm ?? 12, lineHeight: LINE, flexShrink: 1, minWidth: 0 }}
      >
        {label}
      </Text>
      {bars != null && (
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 1, flexShrink: 0 }}>
          {Array.from({ length: BAR_COUNT }, (_, index) => (
            <View
              key={index}
              style={{ width: 2, height: 3 + index * 1.5, backgroundColor: textColor, opacity: index < bars ? 1 : 0.25 }}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export function BadgeChip({ theme, style, colorBy, badge }: Look & { colorBy: ColorMode; badge: AgentBadge }) {
  if (style === "text") {
    return (
      <WorkspaceRowBadge
        icon={getProviderIcon(badge.providerId)}
        label={badge.label}
        tone="muted"
        accessibilityLabel={badge.accessibilityLabel}
      />
    );
  }
  const color = colorValue(colorName(colorBy, badge.providerId, badge.modelId), theme.appearance);
  const compact = style === "compact";
  const bars = compact ? thinkingBars(badge.thinkingOptionId) : null;
  return (
    <Chip
      theme={theme}
      style={style}
      color={color}
      textColor={compact ? theme.colors.foregroundMuted : color}
      // With bars the level needs no word; an unknown level keeps it.
      label={bars === null ? badge.label : badge.modelName}
      accessibilityLabel={badge.accessibilityLabel}
      icon={badge.providerId}
      bars={bars}
    />
  );
}

export function OverflowChip({ theme, style, count, accessibilityLabel }: Look & {
  count: number;
  accessibilityLabel: string;
}) {
  if (style === "text") {
    return <WorkspaceRowBadge label={`+${count}`} tone="muted" accessibilityLabel={accessibilityLabel} />;
  }
  const color = colorValue("neutral", theme.appearance);
  return (
    <Chip
      theme={theme}
      style={style}
      color={color}
      textColor={style === "compact" ? theme.colors.foregroundMuted : color}
      label={`+${count}`}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
