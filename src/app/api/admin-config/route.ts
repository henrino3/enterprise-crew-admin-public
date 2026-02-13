import { NextRequest, NextResponse } from "next/server";
import {
  buildEffectiveConfig,
  getConfigPath,
  loadAdminConfig,
  sanitizeAdminConfig,
  saveAdminConfig
} from "@/lib/admin-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const config = await loadAdminConfig();
  const effective = buildEffectiveConfig(config);
  return NextResponse.json({
    config,
    effective,
    path: getConfigPath()
  });
}

export async function PUT(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !body.config) {
    return NextResponse.json({ error: "Missing config" }, { status: 400 });
  }

  const sanitized = sanitizeAdminConfig(body.config);
  await saveAdminConfig(sanitized);

  const effective = buildEffectiveConfig(sanitized);
  return NextResponse.json({
    success: true,
    config: sanitized,
    effective,
    path: getConfigPath()
  });
}

export async function PATCH(request: NextRequest) {
  return PUT(request);
}
