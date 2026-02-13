import { NextRequest, NextResponse } from "next/server";
import { GATEWAYS, getAgentById, type GatewayId } from "@/lib/openclaw";
import { sshExec, sshWriteFile } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CronJob = {
  id: string;
  schedule: string;
  command: string;
  enabled: boolean;
  gateway: GatewayId;
  agent?: string;
  name?: string;
};

export async function GET(request: NextRequest) {
  const agentFilter = (request.nextUrl.searchParams.get("agent") || "").toLowerCase();
  const cronJobs: CronJob[] = [];
  
  for (const gateway of GATEWAYS) {
    try {
      // Try to read crontab
      const crontab = await sshExec(gateway, "crontab -l 2>/dev/null || echo ''", undefined, { trim: false });
      
      if (crontab && crontab.includes("@")) {
        for (const line of crontab.split("\n")) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) continue;
          
          // Parse cron line
          const match = trimmed.match(/^(@[a-z]+|\S+\s+\S+\s+\S+\s+\S+\s+\S+)\s+(.+)$/);
          if (match) {
            cronJobs.push({
              id: `${gateway}:${cronJobs.length}`,
              schedule: match[1],
              command: match[2],
              enabled: !trimmed.startsWith("#"),
              gateway,
              agent: extractAgentFromCommand(match[2])
            });
          }
        }
      }
      
      // Also check for cron.d files
      const cronDir = await sshExec(gateway, "ls -1 /etc/cron.d/ 2>/dev/null || echo ''", undefined, { trim: true });
      if (cronDir) {
        for (const file of cronDir.split("\n").filter(f => f)) {
          const cronContent = await sshExec(gateway, `cat /etc/cron.d/${file} 2>/dev/null || echo ''`, undefined, { trim: false });
          if (cronContent) {
            for (const line of cronContent.split("\n")) {
              const trimmed = line.trim();
              if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("PATH") || trimmed.startsWith("HOME")) continue;
              
              const parts = trimmed.split(/\s+/);
              if (parts.length >= 5) {
                const schedule = parts.slice(0, 5).join(" ");
                const command = parts.slice(5).join(" ");
                
                cronJobs.push({
                  id: `${gateway}:${file}:${cronJobs.length}`,
                  schedule,
                  command,
                  enabled: true,
                  gateway,
                  agent: extractAgentFromCommand(command)
                });
              }
            }
          }
        }
      }
      
      // Check for openclaw-specific cron files
      const openclawCron = await sshExec(gateway, "cat ~/.clawdbot/cron.json 2>/dev/null || echo ''", undefined, { trim: false });
      if (openclawCron) {
        try {
          const cronConfig = JSON.parse(openclawCron);
          for (const [id, job] of Object.entries(cronConfig)) {
            const j = job as Record<string, unknown>;
            cronJobs.push({
              id: `${gateway}:${id}`,
              name: typeof j.name === "string" ? j.name : undefined,
              schedule: (j.schedule as string) || "* * * * *",
              command: (j.command as string) || "",
              enabled: (j.enabled as boolean) ?? true,
              gateway,
              agent: (j.agent as string) || extractAgentFromCommand(j.command as string || "")
            });
          }
        } catch {
          // Not valid JSON
        }
      }
      
    } catch {
      // Gateway offline, skip
    }
  }
  
  const filtered = agentFilter
    ? cronJobs.filter((job) => (job.agent || "").toLowerCase() === agentFilter)
    : cronJobs;

  return NextResponse.json({
    cronJobs: filtered,
    total: filtered.length
  });
}

export async function PUT(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Missing payload" }, { status: 400 });
  }

  const agentId = typeof body.agentId === "string" ? body.agentId : "";
  const jobId = typeof body.jobId === "string" ? body.jobId : "";
  const schedule = typeof body.schedule === "string" ? body.schedule : "";
  const command = typeof body.command === "string" ? body.command : "";
  const enabled = typeof body.enabled === "boolean" ? body.enabled : Boolean(body.enabled);

  if (!agentId || !jobId || !schedule || !command) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const agent = getAgentById(agentId);
  if (!agent) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }

  const raw = await sshExec(agent.gateway, "cat ~/.clawdbot/cron.json 2>/dev/null || echo '{}'", undefined, {
    trim: false
  });
  let cronConfig: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(raw || "{}");
    if (parsed && typeof parsed === "object") cronConfig = parsed as Record<string, unknown>;
  } catch {
    cronConfig = {};
  }

  const normalizedId = jobId.includes(":") ? jobId.split(":").slice(1).join(":") : jobId;
  const existing = cronConfig[normalizedId] as Record<string, unknown> | undefined;
  const existingName = existing && typeof existing.name === "string" ? existing.name : undefined;
  cronConfig[normalizedId] = {
    ...(existingName ? { name: existingName } : {}),
    schedule,
    command,
    enabled,
    agent: agent.id
  };

  const payload = JSON.stringify(cronConfig, null, 2);
  await sshWriteFile(agent.gateway, "~/.clawdbot/cron.json", payload);

  return NextResponse.json({
    success: true,
    id: `${agent.gateway}:${normalizedId}`,
    job: cronConfig[normalizedId]
  });
}

export async function PATCH(request: NextRequest) {
  return PUT(request);
}

function extractAgentFromCommand(command: string): string {
  const lower = command.toLowerCase();
  
  if (lower.includes("ada")) return "ada";
  if (lower.includes("spock")) return "spock";
  if (lower.includes("scotty")) return "scotty";
  
  return "";
}
