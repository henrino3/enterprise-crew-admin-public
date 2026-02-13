import { NextRequest, NextResponse } from "next/server";
import { getAgentById, getAgentSoulPath } from "@/lib/openclaw";
import { sshExec, sshWriteFile } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "ada";
  const agent = getAgentById(agentId);

  if (!agent) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }

  const path = getAgentSoulPath(agent);

  try {
    const content = await sshExec(agent.gateway, `cat ${path}`, undefined, { trim: false });
    return NextResponse.json({ agent: agent.id, content, path });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("No such file") || message.includes("not found")) {
      return NextResponse.json({ error: "SOUL.md not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to read SOUL.md" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "ada";
  const agent = getAgentById(agentId);

  if (!agent) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.content !== "string") {
    return NextResponse.json({ error: "Missing content" }, { status: 400 });
  }

  const path = getAgentSoulPath(agent);

  try {
    await sshWriteFile(agent.gateway, path, body.content);
    return NextResponse.json({ success: true, saved: path });
  } catch (error) {
    return NextResponse.json({ error: "Failed to write SOUL.md" }, { status: 500 });
  }
}
