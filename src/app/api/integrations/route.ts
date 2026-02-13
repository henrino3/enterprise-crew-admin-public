import { NextResponse } from "next/server";
import { GATEWAYS, type GatewayId } from "@/lib/openclaw";
import { sshExec } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type IntegrationId =
  | "telegram"
  | "slack"
  | "discord"
  | "elevenlabs"
  | "google-workspace"
  | "fireflies"
  | "openrouter";

type IntegrationStatus = {
  id: IntegrationId;
  label: string;
  status: "configured" | "missing" | "unknown";
  details?: string;
};

type GatewayIntegrationReport = {
  gateway: GatewayId;
  ok: boolean;
  integrations: IntegrationStatus[];
  error?: string;
};

function safeLower(value: unknown) {
  return typeof value === "string" ? value.toLowerCase() : "";
}

function findKeyDeep(obj: unknown, predicate: (key: string, value: unknown) => boolean, depth = 0): boolean {
  if (depth > 6) return false;
  if (!obj || typeof obj !== "object") return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => findKeyDeep(item, predicate, depth + 1));
  }
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (predicate(key, value)) return true;
    if (findKeyDeep(value, predicate, depth + 1)) return true;
  }
  return false;
}

function detectIntegrations(config: Record<string, unknown>): IntegrationStatus[] {
  const raw = JSON.stringify(config).toLowerCase();

  const channelConfigured = (needle: string) =>
    findKeyDeep(config, (key, value) => safeLower(key).includes(needle) || safeLower(value).includes(needle));

  const has = (needle: string) =>
    raw.includes(needle) || channelConfigured(needle);

  return [
    {
      id: "telegram",
      label: "Telegram",
      status: has("telegram") ? "configured" : "missing"
    },
    {
      id: "slack",
      label: "Slack",
      status: has("slack") ? "configured" : "missing"
    },
    {
      id: "discord",
      label: "Discord",
      status: has("discord") ? "configured" : "missing"
    },
    {
      id: "elevenlabs",
      label: "ElevenLabs",
      status: has("elevenlabs") || has("tts") ? "configured" : "missing"
    },
    {
      id: "google-workspace",
      label: "Google Workspace",
      status: has("google") || has("gmail") || has("workspace") ? "configured" : "missing"
    },
    {
      id: "fireflies",
      label: "Fireflies",
      status: has("fireflies") ? "configured" : "missing"
    },
    {
      id: "openrouter",
      label: "OpenRouter",
      status: has("openrouter") ? "configured" : "missing"
    }
  ];
}

export async function GET() {
  const reports: GatewayIntegrationReport[] = [];

  for (const gateway of GATEWAYS) {
    try {
      const configRaw = await sshExec(gateway, "cat ~/.clawdbot/openclaw.json 2>/dev/null || echo '{}'");
      const config = JSON.parse(configRaw) as Record<string, unknown>;
      reports.push({
        gateway,
        ok: true,
        integrations: detectIntegrations(config)
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to read config";
      reports.push({
        gateway,
        ok: false,
        integrations: [
          { id: "telegram", label: "Telegram", status: "unknown" },
          { id: "slack", label: "Slack", status: "unknown" },
          { id: "discord", label: "Discord", status: "unknown" },
          { id: "elevenlabs", label: "ElevenLabs", status: "unknown" },
          { id: "google-workspace", label: "Google Workspace", status: "unknown" },
          { id: "fireflies", label: "Fireflies", status: "unknown" },
          { id: "openrouter", label: "OpenRouter", status: "unknown" }
        ],
        error: message
      });
    }
  }

  return NextResponse.json({ reports });
}

