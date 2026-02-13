export type AgentStatus = "active" | "paused" | "offline";

export type Agent = {
  id: string;
  name: string;
  model: string;
  status: AgentStatus;
  permissions: Record<string, boolean>;
};
