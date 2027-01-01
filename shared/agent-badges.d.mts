export interface AgentBadgeAgent {
  id?: string;
  workspaceId?: string | null;
  provider: string;
  model?: string | null;
  runtimeInfo?: {
    provider?: string;
    model?: string | null;
    thinkingOptionId?: string | null;
  } | null;
  effectiveThinkingOptionId?: string | null;
  thinkingOptionId?: string | null;
  archivedAt?: string | null;
  background?: boolean | null;
  parentAgentId?: string | null;
  updatedAt?: string | null;
  lastUserMessageAt?: string | null;
}

export interface AgentBadge {
  providerId: string;
  modelId: string | null;
  thinkingOptionId: string | null;
  modelName: string;
  label: string;
  accessibilityLabel: string;
}

export interface AgentBadgeSelection {
  badges: AgentBadge[];
  overflow: number;
}

export function formatModelName(modelId: string): string;
export interface CatalogEntry {
  provider: string;
  models?: { id: string; aliases?: string[]; label: string }[];
}

export function modelName(catalog: readonly CatalogEntry[] | undefined, providerId: string, modelId: string): string;
export function selectAgentBadges(
  agents: readonly AgentBadgeAgent[],
  workspaceId: string,
  catalog?: readonly CatalogEntry[],
): AgentBadgeSelection | null;
