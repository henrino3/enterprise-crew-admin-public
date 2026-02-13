import { NextRequest, NextResponse } from "next/server";
import { getAgentById } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE_MAP: Record<string, string> = {
  user: "USER.md",
  agents: "AGENTS.md", 
  identity: "IDENTITY.md",
  memory: "memory.md",
  heartbeat: "HEARTBEAT.md",
  tools: "TOOLS.md",
};

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "ada";
  const fileType = request.nextUrl.searchParams.get("type") || "user";
  
  const agent = getAgentById(agentId);
  if (!agent) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }

  const fileName = FILE_MAP[fileType];
  if (!fileName) {
    return NextResponse.json({ error: "Unknown file type" }, { status: 400 });
  }

  const path = `${agent.workspace}/${fileName}`;

  try {
    const content = await sshExec(agent.gateway, `cat ${path}`, undefined, { trim: false });
    return NextResponse.json({ agent: agent.id, content, path, type: fileType });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("No such file") || message.includes("not found")) {
      return NextResponse.json({ error: `${fileName} not found` }, { status: 404 });
    }
    return NextResponse.json({ error: `Failed to read ${fileName}` }, { status: 500 });
  }
}
