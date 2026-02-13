import { NextRequest, NextResponse } from "next/server";
import { getAgentById, getAgentSoulPath } from "@/lib/openclaw";
import { sshWriteFile } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE_MAP: Record<string, string> = {
  identity: "IDENTITY.md",
  agents: "AGENTS.md",
  memory: "memory.md",
  heartbeat: "HEARTBEAT.md",
  tools: "TOOLS.md"
};

function resolveFilePath(agentId: string, fileType: string) {
  const agent = getAgentById(agentId);
  if (!agent) return null;

  if (fileType === "soul") {
    return { agent, path: getAgentSoulPath(agent) };
  }

  const fileName = FILE_MAP[fileType];
  if (!fileName) return null;

  return { agent, path: `${agent.workspace}/${fileName}` };
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Missing payload" }, { status: 400 });
  }

  const agentId = typeof body.agentId === "string" ? body.agentId : "";
  const fileType = typeof body.type === "string" ? body.type : "";
  const content = typeof body.content === "string" ? body.content : null;

  if (!agentId || !fileType || content === null) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const resolved = resolveFilePath(agentId, fileType);
  if (!resolved) {
    return NextResponse.json({ error: "Unknown agent or file type" }, { status: 404 });
  }

  try {
    await sshWriteFile(resolved.agent.gateway, resolved.path, content);
    return NextResponse.json({ success: true, saved: resolved.path, agent: resolved.agent.id, type: fileType });
  } catch {
    return NextResponse.json({ error: "Failed to save file" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  return POST(request);
}
