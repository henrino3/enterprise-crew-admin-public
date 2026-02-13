import { NextResponse } from "next/server";
import { AGENTS, GATEWAYS, type GatewayId } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type UserFileSource = {
  gateway: GatewayId;
  agentId: string;
  workspace: string;
  path: string;
  content: string;
  error?: string;
};

function gatewayPrimaryAgent(gateway: GatewayId) {
  return AGENTS.find((agent) => agent.gateway === gateway);
}

export async function GET() {
  const sources: UserFileSource[] = [];

  for (const gateway of GATEWAYS) {
    const agent = gatewayPrimaryAgent(gateway);
    if (!agent) continue;

    const path = `${agent.workspace}/USER.md`;
    try {
      const content = await sshExec(gateway, `cat ${path}`, undefined, { trim: false });
      sources.push({ gateway, agentId: agent.id, workspace: agent.workspace, path, content });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to read USER.md";
      sources.push({
        gateway,
        agentId: agent.id,
        workspace: agent.workspace,
        path,
        content: "",
        error: message
      });
    }
  }

  const primary = sources.find((s) => s.gateway === "ada-gateway") ?? sources[0];
  const content = primary?.content ?? "";

  const comparable = sources.filter((s) => !s.error);
  const mismatch =
    comparable.length > 1 && comparable.some((s) => s.content !== comparable[0].content);

  return NextResponse.json({
    scope: "global",
    content,
    primary: primary
      ? { gateway: primary.gateway, agentId: primary.agentId, path: primary.path }
      : null,
    mismatch,
    sources: sources.map((s) => ({
      gateway: s.gateway,
      agentId: s.agentId,
      path: s.path,
      ok: !s.error,
      error: s.error || null
    }))
  });
}

