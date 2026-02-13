import { NextRequest, NextResponse } from "next/server";
import { getAgentById } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "ada";
  const skillName = request.nextUrl.searchParams.get("skill");
  
  if (!skillName) {
    return NextResponse.json({ error: "Missing skill parameter" }, { status: 400 });
  }

  const agent = getAgentById(agentId);
  if (!agent) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }

  const skillPath = `${agent.workspace}/skills/${skillName}/SKILL.md`;

  try {
    const content = await sshExec(agent.gateway, `cat ${skillPath}`, undefined, { trim: false });
    return NextResponse.json({ 
      agent: agent.id, 
      skill: skillName,
      content, 
      path: skillPath 
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("No such file") || message.includes("not found")) {
      // Try to get skill description from skill folder
      try {
        const lsOutput = await sshExec(agent.gateway, `ls -la ${agent.workspace}/skills/${skillName}/`, undefined, { trim: true });
        return NextResponse.json({ 
          agent: agent.id,
          skill: skillName,
          content: `# ${skillName}\n\nNo SKILL.md found.\n\n## Files in skill folder:\n\`\`\`\n${lsOutput}\n\`\`\``,
          path: skillPath
        });
      } catch {
        return NextResponse.json({ error: "Skill not found" }, { status: 404 });
      }
    }
    return NextResponse.json({ error: "Failed to read skill" }, { status: 500 });
  }
}
