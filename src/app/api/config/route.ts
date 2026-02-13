import { NextRequest, NextResponse } from "next/server";
import { type GatewayId, GATEWAYS, GATEWAY_CONFIG_PATH } from "@/lib/openclaw";
import { sshExec, sshWriteFile } from "@/lib/ssh";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveGateway(id?: string | null): GatewayId {
  if (id && GATEWAYS.includes(id as GatewayId)) return id as GatewayId;
  return "ada-gateway";
}

async function fetchGatewayConfig(gateway: GatewayId): Promise<Record<string, any> | null> {
  try {
    const raw = await sshExec(gateway, `cat ${GATEWAY_CONFIG_PATH}`);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T extends Record<string, any>>(target: T, source: Record<string, any>): T {
  const result: Record<string, any> = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (isObject(value) && isObject(result[key])) {
      result[key] = deepMerge(result[key], value);
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

async function restartGateway(gateway: GatewayId): Promise<boolean> {
  try {
    await sshExec(gateway, "openclaw gateway restart");
    return true;
  } catch {
    try {
      await sshExec(gateway, "pkill -HUP -f openclaw");
      return true;
    } catch {
      return false;
    }
  }
}

export async function GET(request: NextRequest) {
  const gatewayId = resolveGateway(request.nextUrl.searchParams.get("gateway"));

  try {
    const config = await fetchGatewayConfig(gatewayId);
    if (!config) {
      return NextResponse.json({ error: "Config not found" }, { status: 404 });
    }
    return NextResponse.json({ gateway: gatewayId, config, path: GATEWAY_CONFIG_PATH });
  } catch (error) {
    return NextResponse.json({ error: "Failed to read config" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const gatewayId = resolveGateway(request.nextUrl.searchParams.get("gateway"));
  const body = await request.json().catch(() => null);

  if (!body || !isObject(body.config)) {
    return NextResponse.json({ error: "Missing config" }, { status: 400 });
  }

  try {
    const shouldReplace = body.replace === true;
    const existing = (await fetchGatewayConfig(gatewayId)) || {};
    const nextConfig = shouldReplace
      ? (body.config as Record<string, any>)
      : deepMerge(existing, body.config as Record<string, any>);
    const payload = JSON.stringify(nextConfig, null, 2);
    const backupPath = `${GATEWAY_CONFIG_PATH}.backup.${Date.now()}`;

    await sshExec(gatewayId, `cp ${GATEWAY_CONFIG_PATH} ${backupPath} 2>/dev/null || true`);
    await sshWriteFile(gatewayId, GATEWAY_CONFIG_PATH, payload);

    const restarted = await restartGateway(gatewayId);
    return NextResponse.json({
      success: true,
      restarted,
      backupPath,
      path: GATEWAY_CONFIG_PATH,
      mode: shouldReplace ? "replace" : "merge"
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  return PUT(request);
}
