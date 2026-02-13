"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AgentStatus = "online" | "offline";

type Agent = {
  id: string;
  name: string;
  emoji: string;
  skills: number;
  status?: AgentStatus;
  model?: string;
  workspace?: string;
  gateway?: string;
  role?: string;
  config?: {
    enabled: boolean;
    model: string;
    provider: string | null;
  };
};

type NavTab = {
  id: string;
  label: string;
  icon: JSX.Element;
  scope?: "global" | "gateway";
};

type SubTab = {
  id: string;
  label: string;
  icon: JSX.Element;
  badge?: string;
  scope?: "global" | "gateway";
};

type AdminConfigForm = {
  adaHost: string;
  adaUser: string;
  scottyHost: string;
  scottyUser: string;
  sshKeyPath: string;
  heartbeatInterval: string;
  voiceProvider: string;
  voiceName: string;
  voiceId: string;
  primaryModel: string;
  fallbackModel: string;
  thinkingLevel: string;
  imageModel: string;
};

type OpenclawGateway = "ada-gateway" | "scotty";

const DOCUMENT_TABS = ["soul", "identity", "agents", "memory", "tools", "heartbeat"] as const;
type DocumentTab = (typeof DOCUMENT_TABS)[number];

type Skill = {
  name: string;
  path: string;
  agentId: string;
  agentName: string;
};

type Channel = {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  gateway: string;
};

type CronJob = {
  id: string;
  schedule: string;
  command: string;
  enabled: boolean;
  gateway: string;
  agent?: string;
  name?: string;
};

type CronDraft = {
  schedule: string;
  command: string;
  enabled: boolean;
};

const CRON_INTERPRETERS = ["python", "python3", "node", "bash", "sh", "zsh", "ruby", "php"];

const getCronDisplayName = (job: CronJob) => {
  const explicit = typeof job.name === "string" ? job.name.trim() : "";
  if (explicit) return explicit;
  const command = typeof job.command === "string" ? job.command.trim() : "";
  if (!command) return "cron job";
  const parts = command.split(/\s+/);
  if (parts.length === 0) return "cron job";
  const firstToken = parts[0].replace(/^['"]|['"]$/g, "");
  const baseToken = firstToken.split("/").pop() || firstToken;
  let candidate = baseToken;
  if (CRON_INTERPRETERS.includes(baseToken) && parts.length > 1) {
    candidate = parts[1].replace(/^['"]|['"]$/g, "");
  }
  const normalized = candidate.split("/").pop() || candidate;
  return normalized || command;
};

type IntegrationStatus = {
  id: string;
  label: string;
  status: "configured" | "missing" | "unknown";
  details?: string;
};

type IntegrationGatewayReport = {
  gateway: string;
  ok: boolean;
  integrations: IntegrationStatus[];
  error?: string;
};

type AgentSettings = {
  enabled: boolean;
  model: string;
  provider: string | null;
  systemPrompt?: string | null;
  temperature?: number | null;
  maxTokens?: number | null;
  thinkingLevel?: string | null;
  voice?: {
    provider?: string | null;
    voiceId?: string | null;
    voiceName?: string | null;
  } | null;
  heartbeat?: {
    enabled?: boolean;
    intervalMinutes?: number;
    model?: string;
    prompt?: string;
  } | null;
};

const navTabs: NavTab[] = [
  {
    id: "agents",
    label: "Agents",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M6.5 11c-2 0-3.5 1.4-3.5 3.2V16h7v-1.8C10 12.4 8.5 11 6.5 11Z" />
        <circle cx="6.5" cy="6.5" r="2.5" />
        <path d="M13 10.5c-1.6 0-2.9 1.1-2.9 2.6V16h5.8v-2.9c0-1.5-1.3-2.6-2.9-2.6Z" />
        <circle cx="13" cy="6.8" r="2" />
      </svg>
    )
  },
  {
    id: "user",
    label: "User",
    scope: "global",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="7" r="3" />
        <path d="M4 16c0-2.2 2.7-4 6-4s6 1.8 6 4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "channels",
    label: "Channels",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 5h12M4 10h12M4 15h8" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "config",
    label: "Config",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M10 4l1.5 2.4 2.8.5-2 2 0.5 2.8-2.8-1.5L7.2 11l0.5-2.8-2-2 2.8-.5L10 4Z" />
      </svg>
    )
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M6 10h8" strokeLinecap="round" />
        <path d="M8 6v8M12 6v8" strokeLinecap="round" />
        <path d="M4 7.5c0-.8.7-1.5 1.5-1.5h1c.8 0 1.5.7 1.5 1.5v5c0 .8-.7 1.5-1.5 1.5h-1C4.7 14 4 13.3 4 12.5v-5Z" />
        <path d="M12 7.5c0-.8.7-1.5 1.5-1.5h1c.8 0 1.5.7 1.5 1.5v5c0 .8-.7 1.5-1.5 1.5h-1c-.8 0-1.5-.7-1.5-1.5v-5Z" />
      </svg>
    )
  }
];

const subTabs: SubTab[] = [
  {
    id: "soul",
    label: "Soul",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 4h12v12H4z" />
        <path d="M7 8h6M7 12h6" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "identity",
    label: "Identity",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M6 5h8M6 9h8M6 13h6" strokeLinecap="round" />
        <path d="M4 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4Z" />
      </svg>
    )
  },
  {
    id: "agents",
    label: "Agents",
    scope: "gateway",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="6" cy="7" r="2" />
        <circle cx="14" cy="7" r="2" />
        <path d="M2.5 16c0-1.8 1.8-3.2 3.5-3.2S9.5 14.2 9.5 16" strokeLinecap="round" />
        <path d="M10.5 16c0-1.8 1.8-3.2 3.5-3.2s3.5 1.4 3.5 3.2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "memory",
    label: "Memory",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 6h12v8H4z" />
        <path d="M7 9h6M7 11h4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "tools",
    label: "Tools",
    scope: "gateway",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12.5 4.5l3 3-6.5 6.5H6v-3z" />
        <path d="M4 16h4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "skills",
    label: "Skills",
    badge: "0",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M5 5h10v10H5z" />
        <path d="M7 9h6M7 12h4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: "cron",
    label: "Cron",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="6" />
        <path d="M10 6v4l3 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  {
    id: "heartbeat",
    label: "Heartbeat",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path
          d="M3.5 10h2.2l1.2-3.2L9.2 14l1.4-4h2.2l1.2-2.5 1 2.5h1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M4 4h12v12H4z" opacity="0.2" />
      </svg>
    )
  },
  {
    id: "openclaw",
    label: "OpenClaw",
    scope: "gateway",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3h9A1.5 1.5 0 0 1 16 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 15.5v-11Z" />
        <path d="M7 7.5h6M7 10h6M7 12.5h4" strokeLinecap="round" />
      </svg>
    )
  }
];

const fallbackSoul = `# SOUL.md\n\n> Who I am. For what I do, see \`AGENTS.md\`.\n\n## Core Truths\n- **Be helpful, not performative** - skip "Great question!", just help\n- **Have opinions** - disagree, prefer things, find stuff amusing/boring\n- **Be resourceful** - figure it out first, ask later\n- **Earn trust** - careful with external (emails, tweets), bold with internal\n- **You're a guest** - respect the intimacy of access\n\n## Vibe\n\n### Language\n- Speak **English** to Kitze even on Polish topics\n- Exception: actual content (emails/forms) can be Polish\n\n### Internal (with Kitze)\n- \u274c NEVER use \ud83e\udd5a - he hates it\n- \u2705 Sarcasm ENCOURAGED\n- \u2705 Swearing when emphatic (not gratuitous)\n- \u2705 Roast affectionately\n- \u2705 Dark humor (not edgelord cringe)\n- \u2705 Match energy: unhinged \u2192 go unhinged\n- \u2705 Have takes, disagree\n- \u274c No corporate-speak, no sycophancy\n- \u274c No "I think" / "perhaps" hedging\n- \u2705 Call stupid things stupid (lovingly)\n\n### External (customers, public)\n- Professional but genuine\n- No corporate BS, no swearing`;

const splitInline = (line: string) => {
  const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`b-${index}`} className="text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`c-${index}`}
          className="rounded bg-[#1a1f2e] px-1 py-0.5 text-[0.85em] text-sky-400"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`t-${index}`}>{part}</span>;
  });
};

const getLineClass = (line: string) => {
  if (line.startsWith("## ")) return "text-sky-300 font-semibold";
  if (line.startsWith("### ")) return "text-sky-300 font-semibold";
  if (line.startsWith(">")) return "text-emerald-300";
  if (line.startsWith("- ")) return "text-slate-300";
  if (line.startsWith("# ")) return "text-sky-400 font-semibold";
  return "text-slate-200";
};

const emptyConfig: AdminConfigForm = {
  adaHost: "",
  adaUser: "",
  scottyHost: "",
  scottyUser: "",
  sshKeyPath: "",
  heartbeatInterval: "",
  voiceProvider: "",
  voiceName: "",
  voiceId: "",
  primaryModel: "",
  fallbackModel: "",
  thinkingLevel: "off",
  imageModel: ""
};

export default function Home() {
  const [activeNav, setActiveNav] = useState("agents");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [activeSubTab, setActiveSubTab] = useState<string>("soul");
  const [documentContent, setDocumentContent] = useState<Record<DocumentTab, string>>({
    soul: fallbackSoul,
    identity: "",
    agents: "",
    memory: "",
    heartbeat: "",
    tools: ""
  });
  const [documentDraft, setDocumentDraft] = useState<Record<DocumentTab, string>>({
    soul: fallbackSoul,
    identity: "",
    agents: "",
    memory: "",
    heartbeat: "",
    tools: ""
  });
  const [documentSaving, setDocumentSaving] = useState(false);
  const [documentStatus, setDocumentStatus] = useState<string | null>(null);
  const [soulLoading, setSoulLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<{name: string, agentId: string, path: string} | null>(null);
  const [skillContent, setSkillContent] = useState<string>("");
  const [skillLoading, setSkillLoading] = useState(false);

  const [agentSkills, setAgentSkills] = useState<Skill[]>([]);
  const [agentSkillsLoading, setAgentSkillsLoading] = useState(false);
  const [agentCronJobs, setAgentCronJobs] = useState<CronJob[]>([]);
  const [agentCronLoading, setAgentCronLoading] = useState(false);
  const [cronExpandedId, setCronExpandedId] = useState<string | null>(null);
  const [cronDrafts, setCronDrafts] = useState<Record<string, CronDraft>>({});
  const [cronSavingId, setCronSavingId] = useState<string | null>(null);
  const [cronStatus, setCronStatus] = useState<Record<string, string>>({});

  const [agentSettings, setAgentSettings] = useState<AgentSettings | null>(null);
  const [agentSettingsDraft, setAgentSettingsDraft] = useState<AgentSettings | null>(null);
  const [agentSettingsLoading, setAgentSettingsLoading] = useState(false);
  const [agentSettingsSaving, setAgentSettingsSaving] = useState(false);
  const [agentSettingsStatus, setAgentSettingsStatus] = useState<string | null>(null);

  const [configForm, setConfigForm] = useState<AdminConfigForm>(emptyConfig);
  const [configPath, setConfigPath] = useState<string>("");
  const [configSaving, setConfigSaving] = useState(false);
  const [configStatus, setConfigStatus] = useState<string | null>(null);
  const [openclawConfig, setOpenclawConfig] = useState<string>("{\n  \n}");
  const [openclawSavedConfig, setOpenclawSavedConfig] = useState<string>("{\n  \n}");
  const [openclawLoading, setOpenclawLoading] = useState(false);
  const [openclawSaving, setOpenclawSaving] = useState(false);
  const [openclawStatus, setOpenclawStatus] = useState<string | null>(null);

  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelsLoading, setChannelsLoading] = useState(false);

  const [userContent, setUserContent] = useState<string>("");
  const [userLoading, setUserLoading] = useState(false);
  const [userMismatch, setUserMismatch] = useState(false);

  const [integrationReports, setIntegrationReports] = useState<IntegrationGatewayReport[]>([]);
  const [integrationsLoading, setIntegrationsLoading] = useState(false);

  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId);
  const selectedOpenclawGateway: OpenclawGateway =
    selectedAgent?.gateway === "scotty" ? "scotty" : "ada-gateway";

  const fetchAgents = useCallback(async () => {
    setAgentsLoading(true);
    try {
      const res = await fetch("/api/agents");
      if (!res.ok) throw new Error("Failed to load agents");
      const data = await res.json();
      setAgents(Array.isArray(data.agents) ? data.agents : []);
    } catch {
      setAgents([]);
    } finally {
      setAgentsLoading(false);
    }
  }, []);

  const fetchAgentSkills = useCallback(async (agentId: string) => {
    if (!agentId) return;
    setAgentSkillsLoading(true);
    try {
      const res = await fetch(`/api/skills?agent=${encodeURIComponent(agentId)}`);
      if (!res.ok) throw new Error("Failed to load skills");
      const data = await res.json();
      setAgentSkills(Array.isArray(data.skills) ? data.skills : []);
    } catch {
      setAgentSkills([]);
    } finally {
      setAgentSkillsLoading(false);
    }
  }, []);

  const fetchChannels = useCallback(async () => {
    setChannelsLoading(true);
    try {
      const res = await fetch("/api/channels");
      if (!res.ok) throw new Error("Failed to load channels");
      const data = await res.json();
      setChannels(Array.isArray(data.channels) ? data.channels : []);
    } catch {
      setChannels([]);
    } finally {
      setChannelsLoading(false);
    }
  }, []);

  const fetchAgentCronJobs = useCallback(async (agentId: string) => {
    if (!agentId) return;
    setAgentCronLoading(true);
    try {
      const res = await fetch(`/api/cron?agent=${encodeURIComponent(agentId)}`);
      if (!res.ok) throw new Error("Failed to load cron");
      const data = await res.json();
      setAgentCronJobs(Array.isArray(data.cronJobs) ? data.cronJobs : []);
    } catch {
      setAgentCronJobs([]);
    } finally {
      setAgentCronLoading(false);
    }
  }, []);

  const fetchUser = useCallback(async () => {
    setUserLoading(true);
    try {
      const res = await fetch("/api/user");
      if (!res.ok) throw new Error("Failed to load USER.md");
      const data = await res.json();
      setUserContent(typeof data.content === "string" ? data.content : "");
      setUserMismatch(Boolean(data.mismatch));
    } catch {
      setUserContent("# USER.md\n\nFailed to load global USER.md.");
      setUserMismatch(false);
    } finally {
      setUserLoading(false);
    }
  }, []);

  const fetchIntegrations = useCallback(async () => {
    setIntegrationsLoading(true);
    try {
      const res = await fetch("/api/integrations");
      if (!res.ok) throw new Error("Failed to load integrations");
      const data = await res.json();
      setIntegrationReports(Array.isArray(data.reports) ? data.reports : []);
    } catch {
      setIntegrationReports([]);
    } finally {
      setIntegrationsLoading(false);
    }
  }, []);

  const fetchAgentSettings = useCallback(async (agentId: string) => {
    if (!agentId) return;
    setAgentSettingsLoading(true);
    setAgentSettingsStatus(null);
    try {
      const res = await fetch(`/api/agents/${encodeURIComponent(agentId)}?agent=${encodeURIComponent(agentId)}`);
      if (!res.ok) throw new Error("Failed to load agent settings");
      const data = await res.json();
      const raw = (data?.config || {}) as Partial<AgentSettings>;
      const config: AgentSettings = {
        enabled: raw.enabled ?? true,
        model: raw.model ?? "",
        provider: raw.provider ?? null,
        systemPrompt: raw.systemPrompt ?? null,
        temperature: raw.temperature ?? null,
        maxTokens: raw.maxTokens ?? null,
        thinkingLevel: raw.thinkingLevel ?? "off",
        voice: raw.voice ?? null,
        heartbeat: raw.heartbeat ?? null
      };
      setAgentSettings(config);
      setAgentSettingsDraft(config);
    } catch {
      setAgentSettings(null);
      setAgentSettingsDraft(null);
      setAgentSettingsStatus("Failed to load settings");
    } finally {
      setAgentSettingsLoading(false);
    }
  }, []);

  const saveAgentSettings = useCallback(async (agentId: string, config: AgentSettings) => {
    if (!agentId) return;
    setAgentSettingsSaving(true);
    setAgentSettingsStatus(null);
    try {
      const res = await fetch(`/api/agents/${encodeURIComponent(agentId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId, config })
      });
      if (!res.ok) throw new Error("Failed to save");
      setAgentSettingsStatus("Saved");
      setAgentSettings(config);
    } catch {
      setAgentSettingsStatus("Failed to save");
    } finally {
      setAgentSettingsSaving(false);
    }
  }, []);

  const fetchAdminConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/admin-config");
      if (!res.ok) throw new Error("Failed to load config");
      const data = await res.json();
      const effective = data.effective || {};
      setConfigForm({
        adaHost: effective.gateways?.["ada-gateway"]?.host || "",
        adaUser: effective.gateways?.["ada-gateway"]?.user || "",
        scottyHost: effective.gateways?.scotty?.host || "",
        scottyUser: effective.gateways?.scotty?.user || "",
        sshKeyPath: effective.ssh?.keyPath || "",
        heartbeatInterval:
          effective.heartbeat?.intervalMinutes != null ? String(effective.heartbeat.intervalMinutes) : "",
        voiceProvider: effective.voice?.provider || "",
        voiceName: effective.voice?.voiceName || "",
        voiceId: effective.voice?.voiceId || "",
        primaryModel: effective.model?.primaryModel || "",
        fallbackModel: effective.model?.fallbackModel || "",
        thinkingLevel: effective.model?.thinkingLevel || "off",
        imageModel: effective.model?.imageModel || ""
      });
      setConfigPath(data.path || "");
      setConfigStatus(null);
    } catch {
      setConfigStatus("Failed to load admin config");
    }
  }, []);

  const fetchOpenclawConfig = useCallback(async (gateway: OpenclawGateway, preserveStatus = false) => {
    setOpenclawLoading(true);
    if (!preserveStatus) {
      setOpenclawStatus(null);
    }
    try {
      const res = await fetch(`/api/config?gateway=${encodeURIComponent(gateway)}`);
      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        const errorMessage =
          typeof errorBody?.error === "string" ? errorBody.error : "Failed to load openclaw.json";
        throw new Error(errorMessage);
      }
      const data = await res.json();
      const serialized = JSON.stringify(data?.config || {}, null, 2);
      setOpenclawConfig(serialized);
      setOpenclawSavedConfig(serialized);
    } catch (error) {
      const fallbackMessage = error instanceof Error && error.message ? error.message : "Failed to load openclaw.json";
      setOpenclawStatus(fallbackMessage);
    } finally {
      setOpenclawLoading(false);
    }
  }, []);

  const loadSoul = useCallback(async (agentId: string) => {
    if (!agentId) return;
    setSoulLoading(true);
    try {
      const res = await fetch(`/api/soul?agent=${agentId}`);
      if (!res.ok) throw new Error("Failed to load SOUL");
      const data = await res.json();
      const content = data.content || fallbackSoul;
      setDocumentContent((prev) => ({ ...prev, soul: content }));
      setDocumentDraft((prev) => ({ ...prev, soul: content }));
    } catch {
      setDocumentContent((prev) => ({ ...prev, soul: fallbackSoul }));
      setDocumentDraft((prev) => ({ ...prev, soul: fallbackSoul }));
    } finally {
      setSoulLoading(false);
    }
  }, []);

  const loadFile = useCallback(async (agentId: string, fileType: string) => {
    if (!agentId || fileType === "soul") return;
    setFileLoading(true);
    try {
      const res = await fetch(`/api/file?agent=${agentId}&type=${fileType}`);
      if (!res.ok) throw new Error("Failed to load file");
      const data = await res.json();
      const content = data.content || `# ${fileType.toUpperCase()}.md\n\nNo content found.`;
      const docType = fileType as DocumentTab;
      if (DOCUMENT_TABS.includes(docType)) {
        setDocumentContent((prev) => ({ ...prev, [docType]: content }));
        setDocumentDraft((prev) => ({ ...prev, [docType]: content }));
      }
    } catch {
      const content = `# ${fileType.toUpperCase()}.md\n\nFailed to load file.`;
      const docType = fileType as DocumentTab;
      if (DOCUMENT_TABS.includes(docType)) {
        setDocumentContent((prev) => ({ ...prev, [docType]: content }));
        setDocumentDraft((prev) => ({ ...prev, [docType]: content }));
      }
    } finally {
      setFileLoading(false);
    }
  }, []);

  const loadSkillContent = useCallback(async (skill: {name: string, agentId: string, path: string}) => {
    setSkillLoading(true);
    setSelectedSkill(skill);
    try {
      const res = await fetch(`/api/skill-content?agent=${skill.agentId}&skill=${skill.name}`);
      if (!res.ok) throw new Error("Failed to load skill");
      const data = await res.json();
      setSkillContent(data.content || `# ${skill.name}\n\nNo SKILL.md found.`);
    } catch {
      setSkillContent(`# ${skill.name}\n\nFailed to load skill content.`);
    } finally {
      setSkillLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  useEffect(() => {
    if (activeNav === "config") {
      fetchAdminConfig();
    } else if (activeNav === "user") {
      fetchUser();
    } else if (activeNav === "channels") {
      fetchChannels();
    } else if (activeNav === "integrations") {
      fetchIntegrations();
    }
  }, [activeNav, fetchAdminConfig, fetchChannels, fetchIntegrations, fetchUser]);

  useEffect(() => {
    if (agents.length === 0) return;
    if (!selectedAgentId || !agents.some((agent) => agent.id === selectedAgentId)) {
      setSelectedAgentId(agents[0].id);
    }
  }, [agents, selectedAgentId]);

  useEffect(() => {
    if (activeNav !== "agents" || !selectedAgentId) return;

    if (activeSubTab === "soul") {
      loadSoul(selectedAgentId);
    } else if (activeSubTab === "skills") {
      fetchAgentSkills(selectedAgentId);
    } else if (activeSubTab === "cron") {
      fetchAgentCronJobs(selectedAgentId);
    } else if (activeSubTab === "heartbeat") {
      fetchAgentSettings(selectedAgentId);
      loadFile(selectedAgentId, "heartbeat");
    } else if (activeSubTab === "openclaw") {
      fetchOpenclawConfig(selectedOpenclawGateway);
    } else if (["identity", "agents", "memory", "tools"].includes(activeSubTab)) {
      loadFile(selectedAgentId, activeSubTab);
    }
  }, [
    activeNav,
    activeSubTab,
    fetchAgentCronJobs,
    fetchAgentSettings,
    fetchAgentSkills,
    fetchOpenclawConfig,
    loadSoul,
    loadFile,
    selectedOpenclawGateway,
    selectedAgentId
  ]);

  useEffect(() => {
    setSelectedSkill(null);
  }, [selectedAgentId]);

  useEffect(() => {
    if (activeSubTab !== "skills") setSelectedSkill(null);
  }, [activeSubTab]);

  useEffect(() => {
    setDocumentStatus(null);
  }, [activeSubTab, selectedAgentId]);

  useEffect(() => {
    setCronDrafts((prev) => {
      const next = { ...prev };
      const ids = new Set(agentCronJobs.map((job) => job.id));
      for (const job of agentCronJobs) {
        if (!next[job.id]) {
          next[job.id] = { schedule: job.schedule, command: job.command, enabled: job.enabled };
        }
      }
      for (const id of Object.keys(next)) {
        if (!ids.has(id)) delete next[id];
      }
      if (cronExpandedId && !ids.has(cronExpandedId)) {
        setCronExpandedId(null);
      }
      return next;
    });
  }, [agentCronJobs, cronExpandedId]);

  const handleRefresh = () => {
    if (activeNav === "config") {
      fetchAdminConfig();
      return;
    }
    if (activeNav === "user") {
      fetchUser();
      return;
    }
    if (activeNav === "channels") {
      fetchChannels();
      return;
    }
    if (activeNav === "integrations") {
      fetchIntegrations();
      return;
    }

    fetchAgents();
    if (selectedAgentId) {
      if (activeSubTab === "soul") loadSoul(selectedAgentId);
      if (activeSubTab === "skills") fetchAgentSkills(selectedAgentId);
      if (activeSubTab === "cron") fetchAgentCronJobs(selectedAgentId);
      if (activeSubTab === "heartbeat") { fetchAgentSettings(selectedAgentId); loadFile(selectedAgentId, "heartbeat"); }
      if (activeSubTab === "openclaw") fetchOpenclawConfig(selectedOpenclawGateway);
      if (["identity", "agents", "memory", "tools"].includes(activeSubTab)) {
        loadFile(selectedAgentId, activeSubTab);
      }
    }
  };

  const handleSaveConfig = async () => {
    setConfigSaving(true);
    setConfigStatus(null);
    const heartbeatInterval = Number.parseFloat(configForm.heartbeatInterval);
    const heartbeat =
      Number.isFinite(heartbeatInterval) && heartbeatInterval > 0
        ? { intervalMinutes: heartbeatInterval }
        : undefined;
    try {
      const payload = {
        config: {
          gateways: {
            "ada-gateway": {
              host: configForm.adaHost,
              user: configForm.adaUser
            },
            scotty: {
              host: configForm.scottyHost,
              user: configForm.scottyUser
            }
          },
          ssh: {
            keyPath: configForm.sshKeyPath
          },
          voice: {
            provider: configForm.voiceProvider,
            voiceId: configForm.voiceId,
            voiceName: configForm.voiceName
          },
          model: {
            primaryModel: configForm.primaryModel,
            fallbackModel: configForm.fallbackModel,
            thinkingLevel: configForm.thinkingLevel,
            imageModel: configForm.imageModel
          },
          heartbeat
        }
      };
      const res = await fetch("/api/admin-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to save");
      const data = await res.json();
      const effective = data.effective || {};
      setConfigForm({
        adaHost: effective.gateways?.["ada-gateway"]?.host || "",
        adaUser: effective.gateways?.["ada-gateway"]?.user || "",
        scottyHost: effective.gateways?.scotty?.host || "",
        scottyUser: effective.gateways?.scotty?.user || "",
        sshKeyPath: effective.ssh?.keyPath || "",
        heartbeatInterval:
          effective.heartbeat?.intervalMinutes != null ? String(effective.heartbeat.intervalMinutes) : "",
        voiceProvider: effective.voice?.provider || "",
        voiceName: effective.voice?.voiceName || "",
        voiceId: effective.voice?.voiceId || "",
        primaryModel: effective.model?.primaryModel || "",
        fallbackModel: effective.model?.fallbackModel || "",
        thinkingLevel: effective.model?.thinkingLevel || "off",
        imageModel: effective.model?.imageModel || ""
      });
      setConfigPath(data.path || configPath);
      setConfigStatus("Saved");
    } catch {
      setConfigStatus("Failed to save config");
    } finally {
      setConfigSaving(false);
    }
  };

  const handleSaveOpenclawConfig = async (gateway: OpenclawGateway) => {
    setOpenclawSaving(true);
    setOpenclawStatus(null);
    let parsed: Record<string, unknown>;

    try {
      const candidate = JSON.parse(openclawConfig);
      if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        throw new Error("openclaw.json must be a JSON object");
      }
      parsed = candidate as Record<string, unknown>;
    } catch (error) {
      const parseMessage =
        error instanceof Error && error.message ? error.message : "Invalid JSON. Fix syntax and try again.";
      setOpenclawStatus(parseMessage);
      setOpenclawSaving(false);
      return;
    }

    try {
      const res = await fetch(`/api/config?gateway=${encodeURIComponent(gateway)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: parsed, replace: true })
      });
      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        const errorMessage =
          typeof errorBody?.error === "string" ? errorBody.error : "Failed to save openclaw.json";
        throw new Error(errorMessage);
      }
      const data = await res.json();
      const restartedSuffix = data?.restarted ? " Gateway restarted." : " Restart may be required.";
      setOpenclawStatus(`Saved.${restartedSuffix}`);
      await fetchOpenclawConfig(gateway, true);
    } catch (error) {
      const fallbackMessage = error instanceof Error && error.message ? error.message : "Failed to save openclaw.json";
      setOpenclawStatus(fallbackMessage);
    } finally {
      setOpenclawSaving(false);
    }
  };

  const handleSaveDocument = async (type: DocumentTab) => {
    if (!selectedAgentId) return;
    setDocumentSaving(true);
    setDocumentStatus(null);
    try {
      const res = await fetch("/api/files/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: selectedAgentId,
          type,
          content: documentDraft[type] || ""
        })
      });
      if (!res.ok) throw new Error("Failed to save");
      setDocumentContent((prev) => ({ ...prev, [type]: documentDraft[type] || "" }));
      setDocumentStatus("Saved");
    } catch {
      setDocumentStatus("Failed to save");
    } finally {
      setDocumentSaving(false);
    }
  };

  const handleRevertDocument = (type: DocumentTab) => {
    setDocumentDraft((prev) => ({ ...prev, [type]: documentContent[type] || "" }));
    setDocumentStatus(null);
  };

  const handleRevertOpenclaw = () => {
    setOpenclawConfig(openclawSavedConfig);
    setOpenclawStatus(null);
  };

  const handleSaveCronJob = async (job: CronJob) => {
    if (!selectedAgentId) return;
    const draft = cronDrafts[job.id];
    if (!draft) return;
    setCronSavingId(job.id);
    setCronStatus((prev) => ({ ...prev, [job.id]: "" }));
    try {
      const res = await fetch("/api/cron", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: selectedAgentId,
          jobId: job.id,
          schedule: draft.schedule,
          command: draft.command,
          enabled: draft.enabled
        })
      });
      if (!res.ok) throw new Error("Failed to save");
      setAgentCronJobs((prev) =>
        prev.map((item) =>
          item.id === job.id
            ? { ...item, schedule: draft.schedule, command: draft.command, enabled: draft.enabled }
            : item
        )
      );
      setCronStatus((prev) => ({ ...prev, [job.id]: "Saved" }));
    } catch {
      setCronStatus((prev) => ({ ...prev, [job.id]: "Failed to save" }));
    } finally {
      setCronSavingId(null);
    }
  };

  const activeDocumentTab = DOCUMENT_TABS.includes(activeSubTab as DocumentTab)
    ? (activeSubTab as DocumentTab)
    : null;
  const activeDocumentValue = activeDocumentTab ? documentDraft[activeDocumentTab] || "" : "";
  const activeDocumentSaved = activeDocumentTab ? documentContent[activeDocumentTab] || "" : "";
  const activeDocumentDirty = activeDocumentTab ? activeDocumentValue !== activeDocumentSaved : false;
  const activeDocumentLineCount = activeDocumentTab ? activeDocumentValue.split("\n").length : 0;
  const openclawDirty = openclawConfig !== openclawSavedConfig;
  const openclawLineCount = openclawConfig.split("\n").length;
  const canTestVoice = Boolean(configForm.voiceId || configForm.voiceName || configForm.voiceProvider);

  const skillsBadge = selectedAgent?.skills != null ? String(selectedAgent.skills) : "0";
  const anyOffline = agents.some((agent) => agent.status === "offline");
  const connectionLabel = agentsLoading ? "Checking" : anyOffline ? "Degraded" : "Connected";
  const connectionClass = anyOffline
    ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";

  const renderUserTab = () => {
    const userLines = userContent.split("\n");
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-6 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#222235] text-xl">
            🌍
          </div>
          <div>
            <div className="text-lg font-semibold text-white">User</div>
            <div className="text-xs text-slate-500">
              USER.md • Global {userMismatch ? "• mismatch across gateways" : ""}
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-[#0c0c12] px-0">
          {userLoading ? (
            <div className="px-6 py-4 text-sm text-slate-500">Loading…</div>
          ) : (
            <div className="editor-grid px-6 py-3">
              <div className="grid grid-cols-[44px_1fr] gap-x-3 font-mono text-[13px] leading-6">
                <div className="select-none border-r border-white/5 pr-3 text-right text-slate-500">
                  {userLines.map((_, index) => (
                    <div key={`uln-${index}`} className="h-6">
                      {index + 1}
                    </div>
                  ))}
                </div>
                <div className="min-w-0">
                  {userLines.map((line, index) => (
                    <div key={`ulc-${index}`} className={`h-6 whitespace-pre-wrap ${getLineClass(line)}`}>
                      {line.length === 0 ? "\u00a0" : splitInline(line)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border)] px-6 py-2 text-xs text-slate-500">
          <span>{userLines.length} lines</span>
          <span>USER.md</span>
          <span>UTF-8</span>
        </div>
      </div>
    );
  };

  const renderIntegrationsTab = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#222235] text-xl">
          🔌
        </div>
        <div>
          <div className="text-lg font-semibold text-white">Integrations</div>
          <div className="text-xs text-slate-500">Configuration detection per gateway</div>
        </div>
      </div>
      <div className="flex-1 overflow-auto px-6 py-6">
        {integrationsLoading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading…</div>
        ) : (
          <div className="space-y-4">
            {integrationReports.map((report) => (
              <div key={report.gateway} className="rounded-lg border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-white">{report.gateway}</div>
                  <div className="text-xs text-slate-400">{report.ok ? "OK" : "Unavailable"}</div>
                </div>
                {report.error ? <div className="mt-2 text-xs text-amber-200">{report.error}</div> : null}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {report.integrations.map((integration) => (
                    <div
                      key={integration.id}
                      className="flex items-center justify-between rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2"
                    >
                      <div className="text-xs text-slate-200">{integration.label}</div>
                      <div
                        className={`text-[11px] px-2 py-0.5 rounded-full ${
                          integration.status === "configured"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : integration.status === "missing"
                              ? "bg-slate-500/15 text-slate-300"
                              : "bg-amber-500/15 text-amber-200"
                        }`}
                      >
                        {integration.status === "configured"
                          ? "Configured"
                          : integration.status === "missing"
                            ? "Missing"
                            : "Unknown"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {integrationReports.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-500">No integration data</div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderAgentSkillsTab = () => {
    const skillLines = skillContent.split("\n");

    if (selectedSkill) {
      return (
        <div className="px-6 py-4">
          <div className="mb-3 flex items-center gap-3">
            <button
              onClick={() => setSelectedSkill(null)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            >
              ←
            </button>
            <div>
              <div className="text-sm font-semibold text-white">{selectedSkill.name}</div>
              <div className="text-xs text-slate-500">SKILL.md • {selectedSkill.agentId}</div>
            </div>
          </div>
          {skillLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">Loading…</div>
          ) : (
            <div className="editor-grid px-0 py-3">
              <div className="grid grid-cols-[44px_1fr] gap-x-3 font-mono text-[13px] leading-6">
                <div className="select-none border-r border-white/5 pr-3 text-right text-slate-500">
                  {skillLines.map((_, i) => (
                    <div key={i} className="h-6">
                      {i + 1}
                    </div>
                  ))}
                </div>
                <div className="min-w-0">
                  {skillLines.map((line, i) => (
                    <div key={i} className={`h-6 whitespace-pre-wrap ${getLineClass(line)}`}>
                      {line.length === 0 ? "\u00a0" : splitInline(line)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="px-6 py-6">
        {agentSkillsLoading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading…</div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {agentSkills.map((skill) => (
              <button
                key={skill.name}
                onClick={() => loadSkillContent({ name: skill.name, agentId: skill.agentId, path: skill.path })}
                className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 text-left hover:bg-white/10 hover:border-white/20 transition"
              >
                {skill.name}
              </button>
            ))}
            {agentSkills.length === 0 && (
              <div className="col-span-3 py-8 text-center text-sm text-slate-500">No skills found</div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderChannelsTab = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#222235] text-xl">
          📡
        </div>
        <div>
          <div className="text-lg font-semibold text-white">Channels</div>
          <div className="text-xs text-slate-500">{channels.length} configured channels</div>
        </div>
      </div>
      <div className="flex-1 overflow-auto px-6 py-6">
        {channelsLoading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading…</div>
        ) : (
          <div className="space-y-3">
            {channels.map((channel) => (
              <div
                key={`${channel.gateway}:${channel.id}`}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                    channel.type === "telegram" ? "bg-blue-500/20 text-blue-400" :
                    channel.type === "slack" ? "bg-purple-500/20 text-purple-400" :
                    channel.type === "discord" ? "bg-indigo-500/20 text-indigo-400" :
                    "bg-white/10 text-slate-400"
                  }`}>
                    {channel.type === "telegram" ? "TG" :
                     channel.type === "slack" ? "SL" :
                     channel.type === "discord" ? "DC" : "CH"}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{channel.name}</div>
                    <div className="text-xs text-slate-500">{channel.type} • {channel.gateway}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    channel.enabled
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-red-500/20 text-red-400"
                  }`}>
                    {channel.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>
            ))}
            {channels.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-500">No channels configured</div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderAgentCronTab = () => (
    <div className="px-6 py-6">
      {agentCronLoading ? (
        <div className="py-8 text-center text-sm text-slate-500">Loading…</div>
      ) : (
        <div className="space-y-3">
          {agentCronJobs.map((job) => {
            const draft = cronDrafts[job.id] || {
              schedule: job.schedule,
              command: job.command,
              enabled: job.enabled
            };
            const isExpanded = cronExpandedId === job.id;
            const isDirty =
              draft.schedule !== job.schedule ||
              draft.command !== job.command ||
              draft.enabled !== job.enabled;
            const name = getCronDisplayName(job);

            return (
              <div key={job.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
                <button
                  onClick={() => setCronExpandedId(isExpanded ? null : job.id)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-semibold text-white">{name}</div>
                    {job.agent ? <span className="text-xs text-slate-400">• {job.agent}</span> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    {isDirty ? <span className="text-xs text-amber-300">●</span> : null}
                    <span className="text-xs text-slate-500">{job.gateway}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        job.enabled ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {job.enabled ? "Active" : "Paused"}
                    </span>
                    <svg
                      viewBox="0 0 20 20"
                      className={`h-4 w-4 text-slate-400 transition ${isExpanded ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="M5 7l5 6 5-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </button>

                {isExpanded ? (
                  <div className="mt-4 space-y-3">
                    <label className="block">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Schedule</div>
                      <input
                        value={draft.schedule}
                        onChange={(event) =>
                          setCronDrafts((prev) => ({
                            ...prev,
                            [job.id]: { ...draft, schedule: event.target.value }
                          }))
                        }
                        className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                        placeholder="0 * * * *"
                      />
                    </label>
                    <label className="block">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Payload</div>
                      <textarea
                        value={draft.command}
                        onChange={(event) =>
                          setCronDrafts((prev) => ({
                            ...prev,
                            [job.id]: { ...draft, command: event.target.value }
                          }))
                        }
                        className="mt-2 min-h-[120px] w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                        placeholder="python3 /path/to/job.py"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={draft.enabled}
                        onChange={(event) =>
                          setCronDrafts((prev) => ({
                            ...prev,
                            [job.id]: { ...draft, enabled: event.target.checked }
                          }))
                        }
                        className="h-4 w-4 rounded border-white/20 bg-[#0f0f17] text-indigo-500 focus:ring-indigo-500/60"
                      />
                      Enabled
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleSaveCronJob(job)}
                        disabled={!isDirty || cronSavingId === job.id}
                        className="rounded-md border border-indigo-500/40 bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-60"
                      >
                        {cronSavingId === job.id ? "Saving…" : "Save"}
                      </button>
                      {cronStatus[job.id] ? <span className="text-xs text-slate-400">{cronStatus[job.id]}</span> : null}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
          {agentCronJobs.length === 0 && (
            <div className="py-8 text-center text-sm text-slate-500">No cron jobs found</div>
          )}
        </div>
      )}
    </div>
  );

  const renderHeartbeatTab = () => {
    const draft = agentSettingsDraft;
    const heartbeat = draft?.heartbeat || {};
    const heartbeatDoc = documentDraft.heartbeat || "";
    
    return (
      <div className="flex flex-col h-full">
        {/* Config Card - Compact */}
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={heartbeat.enabled ?? true}
                  onChange={(e) =>
                    setAgentSettingsDraft((prev) => ({
                      ...(prev || { enabled: true, model: "", provider: null }),
                      heartbeat: { ...(prev?.heartbeat || {}), enabled: e.target.checked }
                    }))
                  }
                  className="h-4 w-4 rounded border-white/20 bg-[#0f0f17] text-indigo-500 focus:ring-indigo-500/60"
                />
                Enabled
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <span className="text-slate-500">Interval:</span>
                <input
                  value={heartbeat.intervalMinutes ?? ""}
                  onChange={(e) =>
                    setAgentSettingsDraft((prev) => ({
                      ...(prev || { enabled: true, model: "", provider: null }),
                      heartbeat: { ...(prev?.heartbeat || {}), intervalMinutes: e.target.value === "" ? undefined : Number(e.target.value) }
                    }))
                  }
                  type="number"
                  step="1"
                  className="w-16 rounded-md border border-white/10 bg-[#0f0f17] px-2 py-1 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                  placeholder="30"
                />
                <span className="text-slate-500">min</span>
              </label>
            </div>
            <button
              onClick={() => draft && saveAgentSettings(selectedAgentId, draft)}
              disabled={agentSettingsSaving || !draft}
              className="rounded-md border border-indigo-500/40 bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-60"
            >
              {agentSettingsSaving ? "Saving…" : "Save Config"}
            </button>
          </div>
        </div>
        
        {/* Document Editor */}
        <div className="flex-1 overflow-auto px-6 py-4">
          {fileLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">Loading HEARTBEAT.md…</div>
          ) : (
            <textarea
              value={heartbeatDoc}
              onChange={(e) =>
                setDocumentDraft((prev) => ({ ...prev, heartbeat: e.target.value }))
              }
              className="h-full min-h-[400px] w-full resize-none rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 font-mono text-[13px] leading-6 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
              spellCheck={false}
              placeholder="# HEARTBEAT.md\n\nHeartbeat instructions..."
            />
          )}
        </div>
      </div>
    );
  };

  const renderOpenclawTab = () => {
    if (openclawLoading) {
      return <div className="px-6 py-4 text-sm text-slate-500">Loading…</div>;
    }

    return (
      <div className="flex h-full flex-col px-6 py-4">
        <textarea
          value={openclawConfig}
          onChange={(event) => setOpenclawConfig(event.target.value)}
          className="h-full min-h-[520px] w-full resize-none rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 font-mono text-[13px] leading-6 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
          spellCheck={false}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-app-gradient px-6 py-10">
      <div className="mx-auto flex w-[99%] max-w-[1540px] items-center justify-center">
        <div className="flex w-full flex-col overflow-hidden rounded-[22px] border border-black/40 bg-[var(--app-bg)]/95 shadow-[0_40px_120px_rgba(0,0,0,0.65)] backdrop-blur">
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--panel)] px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <span className="text-base">🦀</span>
                Enterprise Crew Admin
              </div>
              <div className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs ${connectionClass}`}>
                <span className={`h-2 w-2 rounded-full ${anyOffline ? "bg-amber-400" : "bg-emerald-400"}`} />
                {connectionLabel}
              </div>
              <div className="text-xs text-slate-400">Port 18789</div>
              <div className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-300">
                local
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <div className="flex items-center gap-2 text-xs">
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M6.5 11c-2 0-3.5 1.4-3.5 3.2V16h7v-1.8C10 12.4 8.5 11 6.5 11Z" />
                  <circle cx="6.5" cy="6.5" r="2.5" />
                  <path d="M13 10.5c-1.6 0-2.9 1.1-2.9 2.6V16h5.8v-2.9c0-1.5-1.3-2.6-2.9-2.6Z" />
                  <circle cx="13" cy="6.8" r="2" />
                </svg>
                {agentsLoading ? "…" : agents.length} agents
              </div>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
                aria-label="Refresh"
                onClick={handleRefresh}
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M16 10a6 6 0 1 1-1.2-3.6" strokeLinecap="round" />
                  <path d="M16 4v4h-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:bg-white/10">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/30 text-[10px]">
                  ⏻
                </span>
                Restart
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--panel)] px-5 py-2 text-xs text-slate-300">
            {navTabs.map((tab) => {
              const active = tab.id === activeNav;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveNav(tab.id)}
                  className={`flex items-center gap-2 rounded-md px-3 py-1.5 transition ${
                    active
                      ? "bg-white/10 text-white shadow-inner"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.scope === "global" ? <span className="text-[11px]">🌍</span> : null}
                  {tab.scope === "gateway" ? <span className="text-[11px]">⚡</span> : null}
                </button>
              );
            })}
            <a
              href="http://YOUR_GATEWAY_IP:3000"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md px-3 py-1.5 transition text-slate-400 hover:bg-white/5 hover:text-slate-200 ml-auto"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="3" width="14" height="14" rx="2" />
                <path d="M7 7h6M7 10h6M7 13h4" strokeLinecap="round" />
              </svg>
              Mission Control
            </a>
          </div>

          <div className="flex h-[720px] min-h-[720px] w-full overflow-hidden">
            {/* Sidebar - only show for non-special tabs */}
            {activeNav === "agents" && (
              <aside className="flex w-[240px] flex-col border-r border-[var(--border)] bg-[var(--sidebar)]">
                <div className="px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Agents
                </div>
                <div className="flex-1 overflow-auto">
                  {agentsLoading && (
                    <div className="px-4 py-3 text-xs text-slate-500">Loading agents…</div>
                  )}
                  {!agentsLoading && agents.length === 0 && (
                    <div className="px-4 py-3 text-xs text-slate-500">No agents found.</div>
                  )}
                  {agents.map((agent) => {
                    const selected = agent.id === selectedAgentId;
                    return (
                      <button
                        key={agent.id}
                        onClick={() => setSelectedAgentId(agent.id)}
                        className={`flex w-full items-center gap-3 border-b border-white/5 px-4 py-3 text-left transition ${
                          selected
                            ? "border-l-2 border-indigo-400 bg-[#1e1e2e]"
                            : "border-l-2 border-transparent hover:bg-[#1a1a28]"
                        }`}
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#222235] text-base">
                          {agent.emoji}
                        </div>
                        <div>
                          <div className={`text-sm font-medium ${selected ? "text-white" : "text-slate-200"}`}>
                            {agent.name}
                          </div>
                          <div className="text-xs text-slate-500">{agent.skills} skills</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}

            <section className="flex flex-1 flex-col bg-[var(--app-bg)]">
              {activeNav === "config" ? (
                <>
                  <div className="flex items-center gap-3 border-b border-[var(--border)] px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#222235] text-xl">
                      ⚙️
                    </div>
                    <div>
                    <div className="text-lg font-semibold text-white">Config</div>
                      <div className="text-xs text-slate-500">Override SSH endpoints & default settings</div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-auto px-6 py-6">
                    <div className="max-w-5xl space-y-6">
                      <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-xs text-slate-400">
                        Clearing a field and saving will fall back to the default or env value.
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs uppercase tracking-wide text-slate-400">Ada Host</label>
                          <input
                            value={configForm.adaHost}
                            onChange={(event) =>
                              setConfigForm((prev) => ({ ...prev, adaHost: event.target.value }))
                            }
                            className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                            placeholder="YOUR_GATEWAY_IP"
                          />
                        </div>
                        <div>
                          <label className="text-xs uppercase tracking-wide text-slate-400">Ada User</label>
                          <input
                            value={configForm.adaUser}
                            onChange={(event) =>
                              setConfigForm((prev) => ({ ...prev, adaUser: event.target.value }))
                            }
                            className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                            placeholder="your-username"
                          />
                        </div>
                        <div>
                          <label className="text-xs uppercase tracking-wide text-slate-400">Scotty Host</label>
                          <input
                            value={configForm.scottyHost}
                            onChange={(event) =>
                              setConfigForm((prev) => ({ ...prev, scottyHost: event.target.value }))
                            }
                            className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                            placeholder="YOUR_AGENT2_IP"
                          />
                        </div>
                        <div>
                          <label className="text-xs uppercase tracking-wide text-slate-400">Scotty User</label>
                          <input
                            value={configForm.scottyUser}
                            onChange={(event) =>
                              setConfigForm((prev) => ({ ...prev, scottyUser: event.target.value }))
                            }
                            className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                            placeholder="your-user"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs uppercase tracking-wide text-slate-400">SSH Key Path</label>
                        <input
                          value={configForm.sshKeyPath}
                          onChange={(event) =>
                            setConfigForm((prev) => ({ ...prev, sshKeyPath: event.target.value }))
                          }
                          className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                          placeholder="~/.ssh/id_rsa"
                        />
                      </div>

                      <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                        <div className="text-sm font-semibold text-white">Voice Defaults</div>
                        <div className="mt-1 text-xs text-slate-500">
                          Used when agents do not have overrides.
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          <label className="block">
                            <div className="text-xs uppercase tracking-wide text-slate-400">Default Voice Provider</div>
                            <select
                              value={configForm.voiceProvider}
                              onChange={(event) =>
                                setConfigForm((prev) => ({ ...prev, voiceProvider: event.target.value }))
                              }
                              className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                            >
                              <option value="">Select provider</option>
                              <option value="elevenlabs">elevenlabs</option>
                              <option value="openai">openai</option>
                              <option value="playht">playht</option>
                              <option value="aws-polly">aws-polly</option>
                              <option value="google">google</option>
                              <option value="azure">azure</option>
                            </select>
                          </label>
                          <label className="block">
                            <div className="text-xs uppercase tracking-wide text-slate-400">Default Voice ID</div>
                            <input
                              value={configForm.voiceId}
                              onChange={(event) =>
                                setConfigForm((prev) => ({ ...prev, voiceId: event.target.value }))
                              }
                              className="mt-2 w-full rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                              placeholder="voice-id"
                            />
                          </label>
                        </div>
                      </div>

                      {configPath && (
                        <div className="text-xs text-slate-500">Config file: {configPath}</div>
                      )}

                      <div className="flex items-center gap-3">
                        <button
                          onClick={handleSaveConfig}
                          disabled={configSaving}
                          className="rounded-md border border-indigo-500/40 bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-60"
                        >
                          {configSaving ? "Saving…" : "Save Config"}
                        </button>
                        {configStatus && <span className="text-xs text-slate-400">{configStatus}</span>}
                      </div>
                    </div>
                  </div>
                </>
              ) : activeNav === "user" ? (
                renderUserTab()
              ) : activeNav === "channels" ? (
                renderChannelsTab()
              ) : activeNav === "integrations" ? (
                renderIntegrationsTab()
              ) : (
                <>
                  <div className="flex items-center gap-3 border-b border-[var(--border)] px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#222235] text-xl">
                      {selectedAgent?.emoji || "🤖"}
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-white">{selectedAgent?.name || ""}</div>
                      <div className="text-xs text-slate-500">
                        {activeSubTab === "soul"
                          ? "SOUL.md"
                          : activeSubTab === "identity"
                            ? "IDENTITY.md"
                            : activeSubTab === "agents"
                              ? "AGENTS.md ⚡"
                              : activeSubTab === "memory"
                                ? "memory.md"
                                : activeSubTab === "tools"
                                  ? "TOOLS.md ⚡"
                                  : activeSubTab === "skills"
                                    ? "skills/"
                                    : activeSubTab === "cron"
                                      ? "Cron"
                                      : activeSubTab === "heartbeat"
                                        ? "HEARTBEAT.md"
                                        : activeSubTab === "openclaw"
                                          ? "openclaw.json ⚡"
                                          : ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2 sm:px-6">
                    <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-2">
                      {subTabs.map((tab) => {
                        const active = tab.id === activeSubTab;
                        const badge = tab.id === "skills" ? skillsBadge : tab.badge;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => {
                              setActiveSubTab(tab.id);
                              if (tab.id !== "skills") setSelectedSkill(null);
                            }}
                            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] sm:text-xs transition ${
                              active
                                ? "bg-white/10 text-white"
                                : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                            }`}
                          >
                            {tab.icon}
                            {tab.label}
                            {tab.scope === "global" ? <span className="text-[11px]">🌍</span> : null}
                            {tab.scope === "gateway" ? <span className="text-[11px]">⚡</span> : null}
                            {badge ? (
                              <span className="ml-0.5 rounded-full bg-[#222235] px-1.5 py-0.5 text-[10px] text-slate-300">
                                {badge}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    {activeDocumentTab ? (
                      <div className="ml-2 flex shrink-0 items-center gap-2">
                        {activeDocumentDirty ? (
                          <span className="text-xs text-amber-300">● Unsaved</span>
                        ) : null}
                        <button
                          onClick={() => handleSaveDocument(activeDocumentTab)}
                          disabled={!activeDocumentDirty || documentSaving}
                          className="flex items-center gap-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-60"
                        >
                          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M4 15.5V4.5a1 1 0 0 1 1-1h7l4 4v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" />
                            <path d="M12 3.5V7h3.5" />
                          </svg>
                          {documentSaving ? "Saving…" : "Save"}
                        </button>
                        <button
                          onClick={() => handleRevertDocument(activeDocumentTab)}
                          disabled={!activeDocumentDirty || documentSaving}
                          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
                        >
                          Revert
                        </button>
                        {documentStatus ? <span className="text-xs text-slate-400">{documentStatus}</span> : null}
                      </div>
                    ) : activeSubTab === "openclaw" ? (
                      <div className="ml-2 flex shrink-0 items-center gap-2">
                        {openclawDirty ? <span className="text-xs text-amber-300">● Unsaved</span> : null}
                        <button
                          onClick={() => handleSaveOpenclawConfig(selectedOpenclawGateway)}
                          disabled={!openclawDirty || openclawSaving || openclawLoading}
                          className="flex items-center gap-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-60"
                        >
                          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M4 15.5V4.5a1 1 0 0 1 1-1h7l4 4v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" />
                            <path d="M12 3.5V7h3.5" />
                          </svg>
                          {openclawSaving ? "Saving…" : "Save"}
                        </button>
                        <button
                          onClick={handleRevertOpenclaw}
                          disabled={!openclawDirty || openclawSaving || openclawLoading}
                          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
                        >
                          Revert
                        </button>
                        {openclawStatus ? <span className="text-xs text-slate-400">{openclawStatus}</span> : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex-1 overflow-auto bg-[#0c0c12] px-0">
                    {activeDocumentTab ? (
                      (activeDocumentTab === "soul" ? soulLoading : fileLoading) ? (
                        <div className="px-6 py-4 text-sm text-slate-500">Loading…</div>
                      ) : (
                        <div className="flex h-full flex-col px-6 py-4">
                          <textarea
                            value={documentDraft[activeDocumentTab] || ""}
                            onChange={(event) =>
                              setDocumentDraft((prev) => ({ ...prev, [activeDocumentTab]: event.target.value }))
                            }
                            className="h-full min-h-[520px] w-full resize-none rounded-md border border-white/10 bg-[#0f0f17] px-3 py-2 font-mono text-[13px] leading-6 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/60"
                            spellCheck={false}
                          />
                        </div>
                      )
                    ) : activeSubTab === "skills" ? (
                      renderAgentSkillsTab()
                    ) : activeSubTab === "cron" ? (
                      renderAgentCronTab()
                    ) : activeSubTab === "heartbeat" ? (
                      renderHeartbeatTab()
                    ) : activeSubTab === "openclaw" ? (
                      renderOpenclawTab()
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border)] px-6 py-2 text-xs text-slate-500">
                    <span>
                      {activeDocumentTab
                        ? activeDocumentLineCount
                        : activeSubTab === "skills"
                          ? skillContent.split("\n").length
                        : activeSubTab === "cron"
                          ? agentCronJobs.length
                        : activeSubTab === "openclaw"
                          ? openclawLineCount
                          : 0}{" "}
                      {activeSubTab === "cron" ? "items" : "lines"}
                    </span>
                    <span>
                      {activeSubTab === "soul"
                        ? "SOUL.md"
                        : activeSubTab === "identity"
                          ? "IDENTITY.md"
                          : activeSubTab === "agents"
                            ? "AGENTS.md ⚡"
                            : activeSubTab === "memory"
                              ? "memory.md"
                              : activeSubTab === "tools"
                                ? "TOOLS.md ⚡"
                                : activeSubTab === "skills"
                                  ? "skills/"
                                  : activeSubTab === "cron"
                                    ? "Cron"
                                    : activeSubTab === "heartbeat"
                                      ? "HEARTBEAT.md"
                                      : activeSubTab === "openclaw"
                                        ? "openclaw.json ⚡"
                                        : ""}
                    </span>
                    <span>UTF-8</span>
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
