import { NextRequest, NextResponse } from "next/server";
import { AGENTS } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Skill = {
  name: string;
  path: string;
  agentId: string;
  agentName: string;
};

export async function GET(request: NextRequest) {
  const agentFilter = request.nextUrl.searchParams.get("agent") || "";
  const skills: Skill[] = [];
  
  const agents = agentFilter ? AGENTS.filter((agent) => agent.id === agentFilter) : AGENTS;

  for (const agent of agents) {
    try {
      const raw = await sshExec(
        agent.gateway,
        `find ${agent.workspace}/skills -maxdepth 2 -type d 2>/dev/null | head -50`,
        undefined,
        { trim: true }
      );
      
      if (raw) {
        const dirs = raw.split("\n").filter(d => d && d.includes("/skills/"));
        for (const dir of dirs) {
          const skillName = dir.split("/skills/")[1]?.split("/")[0];
          if (skillName && !skillName.startsWith(".")) {
            skills.push({
              name: skillName,
              path: dir,
              agentId: agent.id,
              agentName: agent.name
            });
          }
        }
      }
    } catch {
      // Gateway offline, skip
    }
  }
  
  // Group by agent
  const byAgent: Record<string, { name: string; skills: Skill[] }> = {};
  for (const skill of skills) {
    if (!byAgent[skill.agentId]) {
      byAgent[skill.agentId] = { name: skill.agentName, skills: [] };
    }
    byAgent[skill.agentId].skills.push(skill);
  }
  
  return NextResponse.json({
    skills,
    byAgent,
    total: skills.length
  });
}
