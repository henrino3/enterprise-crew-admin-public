import { NextRequest, NextResponse } from "next/server";
import { AGENTS } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: { id?: string } }) {
  const agentId = request.nextUrl.searchParams.get("agent") || context.params?.id;
  
  if (agentId) {
    const agent = AGENTS.find(a => a.id === agentId);
    if (!agent) {
      return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
    }
    
    try {
      const configRaw = await sshExec(agent.gateway, "cat ~/.clawdbot/openclaw.json");
      const config = JSON.parse(configRaw);
      
      // Find agent config
      const agentConfig = config.agents?.list?.find((a: any) => a.id === agentId) || {};
      
      return NextResponse.json({
        agent: agent.id,
        config: {
          enabled: agentConfig.enabled ?? true,
          model: agentConfig.model || config.model || "unknown",
          provider: agentConfig.provider || null,
          systemPrompt: agentConfig.systemPrompt || null,
          temperature: agentConfig.temperature ?? null,
          maxTokens: agentConfig.maxTokens ?? null,
          thinkingLevel: agentConfig.thinkingLevel ?? null,
          voice: agentConfig.voice ?? null,
          heartbeat: agentConfig.heartbeat ?? null
        }
      });
    } catch (error) {
      return NextResponse.json({ error: "Failed to fetch agent config" }, { status: 500 });
    }
  }
  
  // Return all agents with their configs
  const agents = await Promise.all(
    AGENTS.map(async (agent) => {
      try {
        const configRaw = await sshExec(agent.gateway, "cat ~/.clawdbot/openclaw.json");
        const config = JSON.parse(configRaw);
        const agentConfig = config.agents?.list?.find((a: any) => a.id === agent.id) || {};
        
        return {
          id: agent.id,
          name: agent.name,
          emoji: agent.emoji,
          role: agent.role,
          gateway: agent.gateway,
          workspace: agent.workspace,
          config: {
            enabled: agentConfig.enabled ?? true,
            model: agentConfig.model || config.model || "unknown",
            provider: agentConfig.provider || null
          }
        };
      } catch {
        return {
          id: agent.id,
          name: agent.name,
          emoji: agent.emoji,
          role: agent.role,
          gateway: agent.gateway,
          workspace: agent.workspace,
          config: {
            enabled: true,
            model: "unknown",
            provider: null
          }
        };
      }
    })
  );
  
  return NextResponse.json({ agents });
}

export async function PUT(request: NextRequest) {
  const body = await request.json().catch(() => null);
  
  if (!body || !body.agentId || typeof body.config !== "object") {
    return NextResponse.json({ error: "Missing agentId or config" }, { status: 400 });
  }
  
  const agent = AGENTS.find(a => a.id === body.agentId);
  if (!agent) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }
  
  try {
    // Get current config
    const currentConfigRaw = await sshExec(agent.gateway, "cat ~/.clawdbot/openclaw.json 2>/dev/null || echo '{}'");
    const currentConfig = JSON.parse(currentConfigRaw);
    
    // Update agent config
    const agentIndex = currentConfig.agents?.list?.findIndex((a: any) => a.id === body.agentId);
    
    if (agentIndex !== undefined && agentIndex >= 0) {
      currentConfig.agents.list[agentIndex] = {
        ...currentConfig.agents.list[agentIndex],
        ...body.config
      };
    } else {
      if (!currentConfig.agents) currentConfig.agents = {};
      if (!currentConfig.agents.list) currentConfig.agents.list = [];
      currentConfig.agents.list.push({
        id: body.agentId,
        ...body.config
      });
    }
    
    // Write updated config
    const newConfig = JSON.stringify(currentConfig, null, 2);
    await sshExec(agent.gateway, `cat > ~/.clawdbot/openclaw.json << 'EOF'\n${newConfig}\nEOF`);
    
    return NextResponse.json({ success: true, agent: body.agentId });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update agent config" }, { status: 500 });
  }
}
