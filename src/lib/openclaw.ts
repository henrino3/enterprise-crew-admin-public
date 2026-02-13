export type GatewayId = "ada-gateway" | "scotty";
export type AgentId = "ada" | "spock" | "scotty";

export type AgentDefinition = {
  id: AgentId;
  name: string;
  emoji: string;
  role: string;
  gateway: GatewayId;
  workspace: string;
};

export const AGENTS: AgentDefinition[] = [
  {
    id: "ada",
    name: "Ada",
    emoji: "🔮",
    role: "Brain + BD/Sales",
    gateway: "ada-gateway",
    workspace: "/home/user/agent-workspace"
  },
  {
    id: "spock",
    name: "Spock",
    emoji: "🖖",
    role: "Research & Ops",
    gateway: "ada-gateway",
    workspace: "/home/user/agent-spock"
  },
  {
    id: "scotty",
    name: "Scotty",
    emoji: "🔧",
    role: "Builder",
    gateway: "scotty",
    workspace: "/home/user/agent-workspace"
  }
];

export const GATEWAY_CONFIG_PATH = "~/.clawdbot/openclaw.json";

const ADA_GATEWAY_HOST = process.env.ADA_GATEWAY_HOST || "YOUR_GATEWAY_IP";
const SCOTTY_GATEWAY_HOST = process.env.SCOTTY_GATEWAY_HOST || "YOUR_AGENT2_IP";

export const DEFAULT_GATEWAY_USERS: Record<GatewayId, string> = {
  "ada-gateway": "your-username",
  scotty: "your-user"
};

export const DEFAULT_GATEWAY_HOSTS: Record<GatewayId, string> = {
  "ada-gateway": ADA_GATEWAY_HOST,
  scotty: SCOTTY_GATEWAY_HOST
};

export function getAgentById(id: string): AgentDefinition | undefined {
  return AGENTS.find((agent) => agent.id === id);
}

export function getAgentSoulPath(agent: AgentDefinition): string {
  return `${agent.workspace}/SOUL.md`;
}

export function getAgentSkillsDir(agent: AgentDefinition): string {
  return `${agent.workspace}/skills`;
}

export const GATEWAYS: GatewayId[] = ["ada-gateway", "scotty"];
