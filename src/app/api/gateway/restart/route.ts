import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const gateway = body.gateway || "ada-gateway";
    
    // Set PATH to include pnpm global bin
    const env = { 
      ...process.env, 
      PATH: `${process.env.HOME}/.local/share/pnpm:${process.env.PATH}` 
    };
    
    let cmd: string;
    if (gateway === "ada-gateway") {
      cmd = "clawdbot gateway restart";
    } else if (gateway === "scotty") {
      cmd = "ssh your-user@YOUR_AGENT2_IP 'source ~/.bashrc && clawdbot gateway restart'";
    } else {
      return NextResponse.json({ ok: false, error: "Unknown gateway" }, { status: 400 });
    }
    
    try {
      const { stdout, stderr } = await execAsync(cmd, { timeout: 10000, env });
      return NextResponse.json({ 
        ok: true, 
        message: `Gateway ${gateway} restart initiated`,
        output: stdout || stderr
      });
    } catch (execError: any) {
      // Gateway restart might kill the connection, which is expected
      if (execError.killed || execError.signal === 'SIGTERM') {
        return NextResponse.json({ 
          ok: true, 
          message: `Gateway ${gateway} restart initiated`
        });
      }
      // Check if it contains "restart" in output (might have succeeded)
      if (execError.stdout?.includes('restart') || execError.stderr?.includes('restart')) {
        return NextResponse.json({ 
          ok: true, 
          message: `Gateway ${gateway} restart initiated`
        });
      }
      throw execError;
    }
  } catch (error: any) {
    console.error("Gateway restart error:", error);
    return NextResponse.json({ 
      ok: false, 
      error: error.message || "Failed to restart gateway" 
    }, { status: 500 });
  }
}
