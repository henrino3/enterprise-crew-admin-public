import { NextResponse } from "next/server";
import { GATEWAYS, type GatewayId } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Channel = {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  gateway: GatewayId;
  config?: Record<string, unknown>;
};

export async function GET() {
  const channels: Channel[] = [];
  
  for (const gateway of GATEWAYS) {
    try {
      const configRaw = await sshExec(gateway, "cat ~/.clawdbot/openclaw.json 2>/dev/null || echo '{}'");
      const config = JSON.parse(configRaw);
      
      const channelConfigs = config.channels || config.hooks || {};
      
      for (const [channelId, channelConfig] of Object.entries(channelConfigs)) {
        const conf = channelConfig as Record<string, unknown>;
        const channel: Channel = {
          id: channelId,
          name: channelId,
          type: determineChannelType(channelId, conf),
          enabled: conf.enabled !== false,
          gateway,
          config: conf
        };
        
        // Add display name if available
        if (typeof conf.name === "string") {
          channel.name = conf.name;
        }
        
        channels.push(channel);
      }
      
      // Also check for channels directory
      const channelsDir = await sshExec(gateway, "ls -1 ~/.clawdbot/channels/ 2>/dev/null || echo ''", undefined, { trim: true });
      if (channelsDir) {
        for (const file of channelsDir.split("\n").filter(f => f && f.endsWith(".json"))) {
          const channelId = file.replace(".json", "");
          if (!channels.find(c => c.id === channelId && c.gateway === gateway)) {
            channels.push({
              id: channelId,
              name: channelId,
              type: "file",
              enabled: true,
              gateway
            });
          }
        }
      }
      
    } catch {
      // Gateway offline, skip
    }
  }
  
  return NextResponse.json({
    channels,
    total: channels.length
  });
}

function determineChannelType(channelId: string, config: Record<string, unknown>): string {
  const lower = channelId.toLowerCase();
  
  if (lower.includes("telegram") || config.telegram) return "telegram";
  if (lower.includes("slack") || config.slack) return "slack";
  if (lower.includes("discord") || config.discord) return "discord";
  if (lower.includes("whatsapp") || config.whatsapp) return "whatsapp";
  if (lower.includes("email") || config.smtp || config.gmail) return "email";
  if (lower.includes("webhook") || config.webhook) return "webhook";
  if (lower.includes("http") || config.http) return "http";
  
  return "unknown";
}
