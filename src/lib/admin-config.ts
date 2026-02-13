import { promises as fs } from "node:fs";
import path from "node:path";
import {
  DEFAULT_GATEWAY_HOSTS,
  DEFAULT_GATEWAY_USERS,
  type GatewayId
} from "./openclaw";

export type AdminGatewayConfig = {
  host?: string;
  user?: string;
};

export type AdminVoiceConfig = {
  provider?: string;
  voiceId?: string;
  voiceName?: string;
};

export type AdminModelConfig = {
  primaryModel?: string;
  fallbackModel?: string;
  thinkingLevel?: string;
  imageModel?: string;
};

export type AdminHeartbeatConfig = {
  intervalMinutes?: number;
};

export type AdminConfig = {
  gateways?: Partial<Record<GatewayId, AdminGatewayConfig>>;
  ssh?: {
    keyPath?: string;
  };
  voice?: AdminVoiceConfig;
  model?: AdminModelConfig;
  heartbeat?: AdminHeartbeatConfig;
};

const CONFIG_PATH =
  process.env.OPENCLAW_ADMIN_CONFIG_PATH ||
  path.join(process.cwd(), ".openclaw-admin.json");

const ENV_KEY_PATH = process.env.SSH_KEY_PATH;

export function getConfigPath(): string {
  return CONFIG_PATH;
}

export async function loadAdminConfig(): Promise<AdminConfig> {
  try {
    const raw = await fs.readFile(CONFIG_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return (parsed || {}) as AdminConfig;
  } catch {
    return {};
  }
}

export async function saveAdminConfig(config: AdminConfig): Promise<void> {
  const payload = JSON.stringify(config, null, 2);
  await fs.writeFile(CONFIG_PATH, payload, "utf8");
}

export function resolveGatewayHost(config: AdminConfig, gateway: GatewayId): string {
  const override = config.gateways?.[gateway]?.host;
  if (override) return override;
  if (gateway === "ada-gateway" && process.env.ADA_GATEWAY_HOST) {
    return process.env.ADA_GATEWAY_HOST;
  }
  if (gateway === "scotty" && process.env.SCOTTY_GATEWAY_HOST) {
    return process.env.SCOTTY_GATEWAY_HOST;
  }
  return DEFAULT_GATEWAY_HOSTS[gateway];
}

export function resolveGatewayUser(config: AdminConfig, gateway: GatewayId): string {
  return config.gateways?.[gateway]?.user || DEFAULT_GATEWAY_USERS[gateway];
}

export function resolveSshKeyPath(config: AdminConfig): string | undefined {
  return config.ssh?.keyPath || ENV_KEY_PATH;
}

export function buildEffectiveConfig(config: AdminConfig) {
  return {
    gateways: {
      "ada-gateway": {
        host: resolveGatewayHost(config, "ada-gateway"),
        user: resolveGatewayUser(config, "ada-gateway")
      },
      scotty: {
        host: resolveGatewayHost(config, "scotty"),
        user: resolveGatewayUser(config, "scotty")
      }
    },
    ssh: {
      keyPath: resolveSshKeyPath(config)
    },
    voice: {
      provider: config.voice?.provider,
      voiceId: config.voice?.voiceId,
      voiceName: config.voice?.voiceName
    },
    model: {
      primaryModel: config.model?.primaryModel,
      fallbackModel: config.model?.fallbackModel,
      thinkingLevel: config.model?.thinkingLevel,
      imageModel: config.model?.imageModel
    },
    heartbeat: {
      intervalMinutes: config.heartbeat?.intervalMinutes
    }
  };
}

export function sanitizeAdminConfig(input: AdminConfig): AdminConfig {
  const clean: AdminConfig = {};

  if (input.gateways) {
    const gateways: AdminConfig["gateways"] = {};
    for (const [gatewayId, gatewayConfig] of Object.entries(input.gateways)) {
      if (!gatewayConfig) continue;
      const host = gatewayConfig.host?.trim();
      const user = gatewayConfig.user?.trim();
      if (host || user) {
        gateways[gatewayId as GatewayId] = {
          host: host || undefined,
          user: user || undefined
        };
      }
    }
    if (Object.keys(gateways).length > 0) {
      clean.gateways = gateways;
    }
  }

  if (input.ssh) {
    const keyPath = input.ssh.keyPath?.trim();
    if (keyPath) {
      clean.ssh = { keyPath };
    }
  }

  if (input.voice) {
    const provider = input.voice.provider?.trim();
    const voiceId = input.voice.voiceId?.trim();
    const voiceName = input.voice.voiceName?.trim();
    if (provider || voiceId || voiceName) {
      clean.voice = {
        provider: provider || undefined,
        voiceId: voiceId || undefined,
        voiceName: voiceName || undefined
      };
    }
  }

  if (input.model) {
    const primaryModel = input.model.primaryModel?.trim();
    const fallbackModel = input.model.fallbackModel?.trim();
    const thinkingLevel = input.model.thinkingLevel?.trim();
    const imageModel = input.model.imageModel?.trim();
    if (primaryModel || fallbackModel || thinkingLevel || imageModel) {
      clean.model = {
        primaryModel: primaryModel || undefined,
        fallbackModel: fallbackModel || undefined,
        thinkingLevel: thinkingLevel || undefined,
        imageModel: imageModel || undefined
      };
    }
  }

  if (input.heartbeat) {
    const rawInterval = input.heartbeat.intervalMinutes;
    const interval =
      typeof rawInterval === "number"
        ? rawInterval
        : typeof rawInterval === "string"
          ? Number.parseFloat(rawInterval)
          : NaN;
    if (Number.isFinite(interval) && interval > 0) {
      clean.heartbeat = { intervalMinutes: interval };
    }
  }

  return clean;
}

export function mergeAdminConfig(current: AdminConfig, update: AdminConfig): AdminConfig {
  return {
    gateways: {
      ...current.gateways,
      ...update.gateways
    },
    ssh: {
      ...current.ssh,
      ...update.ssh
    },
    voice: {
      ...current.voice,
      ...update.voice
    },
    model: {
      ...current.model,
      ...update.model
    },
    heartbeat: {
      ...current.heartbeat,
      ...update.heartbeat
    }
  };
}
