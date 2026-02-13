import { NextResponse } from "next/server";
import { AGENTS, GATEWAYS, type GatewayId } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GatewayStatus = "online" | "offline";

const CONFIG_PATH = "~/.clawdbot/openclaw.json";

async function checkGateway(gateway: GatewayId): Promise<GatewayStatus> {
  try {
    await sshExec(gateway, "echo ok");
    return "online";
  } catch {
    return "offline";
  }
}

async function fetchGatewayConfig(gateway: GatewayId): Promise<Record<string, unknown> | null> {
  try {
    const raw = await sshExec(gateway, `cat ${CONFIG_PATH}`);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function extractModel(config: Record<string, any> | null, agentId: string): string | undefined {
  if (!config) return undefined;

  const list = config.agents?.list;
  if (Array.isArray(list)) {
    const match = list.find((agent: any) => agent.id === agentId || agent.name?.toLowerCase() === agentId);
    if (match?.model) return match.model;
    if (match?.provider) return match.provider;
  }

  const direct = config.agents?.[agentId];
  if (direct?.model) return direct.model;

  if (typeof config.model === "string") return config.model;
  if (config.models?.[agentId]) return config.models[agentId];

  return undefined;
}

export async function GET() {
  const statusEntries = await Promise.all(
    GATEWAYS.map(async (gateway) => [gateway, await checkGateway(gateway)] as const)
  );
  const statusMap = Object.fromEntries(statusEntries) as Record<GatewayId, GatewayStatus>;

  const configEntries = await Promise.all(
    GATEWAYS.map(async (gateway) => [gateway, await fetchGatewayConfig(gateway)] as const)
  );
  const configMap = Object.fromEntries(configEntries) as Record<GatewayId, Record<string, unknown> | null>;

  const agents = await Promise.all(
    AGENTS.map(async (agent) => {
      let skills = 0;
      if (statusMap[agent.gateway] === "online") {
        try {
          const raw = await sshExec(agent.gateway, `ls -1 ${agent.workspace}/skills 2>/dev/null | wc -l`);
          skills = Number.parseInt(raw, 10) || 0;
        } catch {
          skills = 0;
        }
      }

      return {
        id: agent.id,
        name: agent.name,
        emoji: agent.emoji,
        model: extractModel(configMap[agent.gateway] as Record<string, any> | null, agent.id),
        skills,
        status: statusMap[agent.gateway],
        workspace: agent.workspace,
        gateway: agent.gateway
      };
    })
  );

  return NextResponse.json({ agents });
}
