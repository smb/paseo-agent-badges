import {
  usePaseo,
  useSettings,
  useTranslation,
  type PluginPaseoApi,
  type PluginWorkspaceRowBadgeItemProps,
} from "@getpaseo/plugin/client";
import { useQuery } from "@tanstack/react-query";
import { selectAgentBadges, type AgentBadgeAgent, type CatalogEntry } from "../shared/agent-badges.mjs";
import { DEFAULTS } from "../shared/appearance.mjs";
import { badgeSettings } from "../shared/settings";
import { BadgeChip, OverflowChip } from "./chip";
import { messages } from "./messages";

const queryKey = ["agent-model-badges"] as const;
const catalogKey = ["agent-model-badges", "catalog"] as const;

async function loadAgents(paseo: PluginPaseoApi, signal: AbortSignal): Promise<AgentBadgeAgent[]> {
  const agents: AgentBadgeAgent[] = [];
  const seenCursors = new Set<string>();
  let cursor: string | undefined;

  while (true) {
    const page = await paseo.agents.list({
      filter: {
        includeArchived: false,
        includeBackground: false,
        excludeSubagents: true,
      },
      page: { limit: 100, ...(cursor ? { cursor } : {}) },
      signal,
    });

    for (const { agent } of page.entries) {
      agents.push({
        id: agent.id,
        workspaceId: agent.workspaceId,
        provider: agent.provider,
        runtimeInfo: agent.runtimeInfo
          ? {
              provider: agent.runtimeInfo.provider,
              model: agent.runtimeInfo.model,
              thinkingOptionId: agent.runtimeInfo.thinkingOptionId,
            }
          : null,
        model: agent.model,
        effectiveThinkingOptionId: agent.effectiveThinkingOptionId,
        thinkingOptionId: agent.thinkingOptionId,
        archivedAt: agent.archivedAt,
        background: agent.background,
        updatedAt: agent.updatedAt,
        lastUserMessageAt: agent.lastUserMessageAt,
      });
    }

    const nextCursor = page.pageInfo.nextCursor;
    if (!page.pageInfo.hasMore) return agents;
    if (!nextCursor) throw new Error("Agent list reported another page without a cursor.");
    if (seenCursors.has(nextCursor)) throw new Error("Agent list returned a repeated page cursor.");
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }
}

// Only IDs and model names are kept: the provider's own display name can hold private text.
async function loadCatalog(paseo: PluginPaseoApi): Promise<CatalogEntry[]> {
  // A cold daemon discovers models lazily; wait briefly so names do not change after the first paint.
  const { entries } = await paseo.providers.waitForReady({ timeoutMs: 3000 }).catch(() => paseo.providers.snapshot());
  return entries.map(({ provider, models }) => ({
    provider,
    models: models?.map(({ id, aliases, label }) => ({ id, aliases, label })),
  }));
}

export function AgentModelBadge({ workspaceId, theme }: PluginWorkspaceRowBadgeItemProps) {
  const settings = useSettings(badgeSettings);
  const paseo = usePaseo();
  const { t } = useTranslation(messages);
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => loadAgents(paseo, signal),
    refetchInterval: 5000,
    placeholderData: (previous) => previous,
  });
  // One query for all rows.
  const catalog = useQuery({
    queryKey: catalogKey,
    queryFn: () => loadCatalog(paseo),
    staleTime: 300_000,
    refetchInterval: 300_000,
    retry: false,
  });
  const selection = selectAgentBadges(query.data ?? [], workspaceId, catalog.data);

  // While settings or the catalog load, show nothing rather than a style or name that changes a moment later.
  // isFetched, not isPending: a failed catalog goes back to pending on every retry.
  if (!selection || !catalog.isFetched || settings.status === "loading") return null;
  const { style, colorBy } = settings.status === "ready" ? settings.values : DEFAULTS;

  return (
    <>
      {selection.badges.map((badge) => (
        <BadgeChip
          key={`${badge.providerId}:${badge.modelId ?? ""}:${badge.thinkingOptionId ?? ""}`}
          theme={theme}
          style={style}
          colorBy={colorBy}
          badge={badge}
        />
      ))}
      {selection.overflow > 0 && (
        <OverflowChip
          key="more"
          theme={theme}
          style={style}
          count={selection.overflow}
          accessibilityLabel={t("moreModels", { count: selection.overflow })}
        />
      )}
    </>
  );
}
