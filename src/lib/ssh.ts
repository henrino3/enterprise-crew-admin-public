import { spawn } from "node:child_process";
import { type GatewayId } from "./openclaw";
import { loadAdminConfig, resolveGatewayHost, resolveGatewayUser, resolveSshKeyPath } from "./admin-config";

const BASE_SSH_OPTIONS = [
  "-o",
  "BatchMode=yes",
  "-o",
  "StrictHostKeyChecking=no",
  "-o",
  "UserKnownHostsFile=/dev/null",
  "-o",
  "ConnectTimeout=6"
];

async function buildSshArgs(host: GatewayId, command: string): Promise<string[]> {
  const config = await loadAdminConfig();
  const args = [...BASE_SSH_OPTIONS];
  const keyPath = resolveSshKeyPath(config);
  if (keyPath) {
    args.push("-i", keyPath);
  }
  const sshHost = `${resolveGatewayUser(config, host)}@${resolveGatewayHost(config, host)}`;
  args.push(sshHost);
  args.push(command);
  return args;
}

export async function sshExec(
  host: GatewayId,
  command: string,
  input?: string,
  options: { trim?: boolean } = {}
): Promise<string> {
  const args = await buildSshArgs(host, command);
  return new Promise((resolve, reject) => {
    const proc = spawn("ssh", args, { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("error", (error) => {
      reject(error);
    });

    proc.on("close", (code) => {
      if (code === 0) {
        const shouldTrim = options.trim !== false;
        resolve(shouldTrim ? stdout.trim() : stdout);
        return;
      }
      const error = new Error(stderr.trim() || `SSH command failed with code ${code}`);
      reject(error);
    });

    if (input) {
      proc.stdin.write(input);
    }
    proc.stdin.end();
  });
}

export async function sshWriteFile(host: GatewayId, remotePath: string, content: string): Promise<void> {
  await sshExec(host, `cat > ${remotePath}`, content);
}
