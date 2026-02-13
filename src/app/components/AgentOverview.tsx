'use client';

import React, { useMemo, useState } from 'react';

export type TaskSummary = {
  total: number;
  backlog: number;
  inProgress: number;
  review: number;
  doneToday: number;
  byAssignee: {
    ada: number;
    spock: number;
    scotty: number;
  };
};

export type TaskState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  error?: string;
};

type Tool = { id: string; label: string; group: string };

type Agent = {
  id: 'ada' | 'spock' | 'scotty';
  name: string;
  role: string;
  emoji: string;
  color: string;
  glowColor: string;
  status: 'active' | 'busy' | 'idle';
  model: string;
  location: string;
  uptime: string;
  description: string;
  enabled: boolean;
  tools: Record<string, boolean>;
};

interface AgentOverviewProps {
  taskSummary: TaskSummary;
  taskState: TaskState;
}

const toolCatalog: Tool[] = [
  { id: 'web.run', label: 'Web', group: 'Core' },
  { id: 'functions.exec_command', label: 'Exec Command', group: 'Core' },
  { id: 'functions.apply_patch', label: 'Apply Patch', group: 'Core' },
  { id: 'browser', label: 'Browser', group: 'Core' },
  { id: 'github', label: 'GitHub', group: 'Dev' },
  { id: 'ci', label: 'CI/CD', group: 'Dev' },
  { id: 'discord', label: 'Discord', group: 'Comms' },
  { id: 'slack', label: 'Slack', group: 'Comms' },
  { id: 'notion', label: 'Notion', group: 'Productivity' },
  { id: 'weather', label: 'Weather', group: 'Data' },
];

const buildToolState = (value: boolean) =>
  toolCatalog.reduce((acc, tool) => ({ ...acc, [tool.id]: value }), {} as Record<string, boolean>);

const toolGroups = toolCatalog.reduce<Record<string, Tool[]>>((groups, tool) => {
  if (!groups[tool.group]) groups[tool.group] = [];
  groups[tool.group].push(tool);
  return groups;
}, {});

const initialAgents: Agent[] = [
  {
    id: 'ada',
    name: 'Ada',
    role: 'Brain + BD/Sales',
    emoji: '🔮',
    color: '#8b5cf6',
    glowColor: 'glow-ada',
    status: 'active',
    model: 'Opus',
    location: 'ada-gateway (main)',
    uptime: '99.9%',
    description: 'Brain + BD/Sales, orchestrator. Leads the crew with strategic thinking and business development.',
    enabled: true,
    tools: buildToolState(true),
  },
  {
    id: 'spock',
    name: 'Spock',
    role: 'Research & Ops',
    emoji: '🖖',
    color: '#3b82f6',
    glowColor: 'glow-spock',
    status: 'active',
    model: 'Gemini Pro',
    location: 'ada-gateway (main)',
    uptime: '99.8%',
    description: 'Research & Operations. Handles deep research, analysis, and operational tasks.',
    enabled: true,
    tools: buildToolState(true),
  },
  {
    id: 'scotty',
    name: 'Scotty',
    role: 'Builder',
    emoji: '🔧',
    color: '#f59e0b',
    glowColor: 'glow-scotty',
    status: 'busy',
    model: 'GPT-5.2 + Codex',
    location: 'castlemascot-r1 (Pi)',
    uptime: '99.7%',
    description: 'Builder - engineering, automation, code, infrastructure. If it needs to be built, fixed, or shipped, that is Scotty.',
    enabled: true,
    tools: buildToolState(true),
  },
];

const statusBadgeStyles: Record<Agent['status'], string> = {
  active: 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30',
  busy: 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30',
  idle: 'bg-[#6b7280]/20 text-[#a1a1aa] border-[#6b7280]/30',
};

export default function AgentOverview({ taskSummary, taskState }: AgentOverviewProps) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const enabledCount = useMemo(() => agents.filter((a) => a.enabled).length, [agents]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const toggleAgent = (id: Agent['id']) => {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
    setHasChanges(true);
  };

  const toggleTool = (agentId: Agent['id'], toolId: string) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId ? { ...a, tools: { ...a.tools, [toolId]: !a.tools[toolId] } } : a
      )
    );
    setHasChanges(true);
  };

  const setAllTools = (value: boolean) => {
    setAgents((prev) =>
      prev.map((a) => ({
        ...a,
        tools: toolCatalog.reduce<Record<string, boolean>>((acc, t) => {
          acc[t.id] = value;
          return acc;
        }, {}),
      }))
    );
    setHasChanges(true);
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      const denyTools = toolCatalog
        .filter((t) => agents.some((a) => !a.tools[t.id]))
        .map((t) => t.id);

      const response = await fetch('/api/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tools: { deny: denyTools.length > 0 ? denyTools : undefined },
        }),
      });

      const data = await response.json();
      if (data.ok) {
        showMessage('success', '✅ Config saved! Backup created.');
        setHasChanges(false);
      } else {
        showMessage('error', '❌ ' + (data.error || 'Failed to save'));
      }
    } catch (error) {
      showMessage('error', '❌ Failed to save config');
    } finally {
      setSaving(false);
    }
  };

  const memoizedToolGroups = useMemo(() => toolGroups, []);

  const formatCount = (value: number) => (taskState.status === 'ready' ? value : '—');

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={
            'fixed top-4 right-4 z-50 rounded-lg px-4 py-3 shadow-lg ' +
            (message.type === 'success'
              ? 'bg-emerald-500/90 text-white'
              : 'bg-rose-500/90 text-white')
          }
        >
          {message.text}
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">Control Center</p>
          <h3 className="text-lg font-semibold">Tool Permissions</h3>
          <p className="text-sm text-gray-500">Config: ~/.clawdbot/openclaw.json</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setAllTools(false)}
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            🛡️ Nerf All
          </button>
          <button
            onClick={() => setAllTools(true)}
            className="rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            ⚡ Full Access
          </button>
          <button
            onClick={saveConfig}
            disabled={saving || !hasChanges}
            className={
              'rounded-lg px-4 py-2 text-sm font-semibold transition ' +
              (hasChanges
                ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed')
            }
          >
            {saving ? '💾 Saving...' : '💾 Save Config'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-gray-500">Active Agents</p>
          <p className="text-2xl font-bold">
            {enabledCount} / {agents.length}
          </p>
        </div>
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-gray-500">Tools</p>
          <p className="text-2xl font-bold">{toolCatalog.length}</p>
        </div>
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-gray-500">Tasks Today</p>
          <p className="text-2xl font-bold text-[#6366f1]">
            {formatCount(taskSummary.doneToday)}
          </p>
        </div>
      </div>

      {hasChanges && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          ⚠️ You have unsaved changes. Click "Save Config" to persist them.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {agents.map((agent) => {
          const isExpanded = expandedId === agent.id;
          const enabledTools = Object.values(agent.tools).filter(Boolean).length;
          const taskCount = taskSummary.byAssignee[agent.id];

          return (
            <div
              key={agent.id}
              className={`agent-card bg-[#12121a] border border-[#2a2a3a] rounded-xl p-6 ${
                isExpanded ? agent.glowColor : ''
              }`}
              style={{ borderColor: isExpanded ? agent.color : undefined }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${agent.color}20` }}
                  >
                    {agent.emoji}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{agent.name}</h3>
                    <p className="text-sm text-gray-500">{agent.role}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs uppercase ${
                      statusBadgeStyles[agent.status]
                    }`}
                  >
                    {agent.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-medium ${
                        agent.enabled ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {agent.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <button
                      onClick={() => toggleAgent(agent.id)}
                      className={`relative h-6 w-11 rounded-full transition ${
                        agent.enabled ? 'bg-emerald-500' : 'bg-slate-600'
                      }`}
                      aria-label={`Toggle ${agent.name}`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          agent.enabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-400 mb-4 line-clamp-2">{agent.description}</p>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Model</p>
                  <p className="font-medium">{agent.model}</p>
                </div>
                <div>
                  <p className="text-gray-500">Location</p>
                  <p className="font-medium truncate">{agent.location}</p>
                </div>
                <div>
                  <p className="text-gray-500">Active Tasks</p>
                  <p className="font-medium">{formatCount(taskCount)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Uptime</p>
                  <p className="font-medium">{agent.uptime}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {enabledTools}/{toolCatalog.length} tools enabled
                </span>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : agent.id)}
                  className="text-sm text-[#6366f1] hover:text-[#818cf8] transition-colors"
                >
                  {isExpanded ? 'Hide tools' : 'Show tools'}
                </button>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-[#2a2a3a]">
                  <h4 className="mb-3 text-sm font-medium text-gray-300">Tool Permissions</h4>
                  <div className="space-y-4">
                    {Object.entries(memoizedToolGroups).map(([group, tools]) => (
                      <div key={group}>
                        <div className="mb-2 text-xs uppercase tracking-wider text-gray-500">
                          {group}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {tools.map((tool) => (
                            <label
                              key={tool.id}
                              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                                agent.tools[tool.id]
                                  ? 'border-[#6366f1]/50 bg-[#6366f1]/20 text-[#c7d2fe]'
                                  : 'border-[#2a2a3a] bg-[#0f0f17] text-gray-400 hover:border-[#3a3a4a]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={agent.tools[tool.id] || false}
                                onChange={() => toggleTool(agent.id, tool.id)}
                                className="sr-only"
                              />
                              <span
                                className={`h-3 w-3 rounded border ${
                                  agent.tools[tool.id]
                                    ? 'border-[#6366f1] bg-[#6366f1]'
                                    : 'border-slate-500'
                                }`}
                              />
                              {tool.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">Mission Control</h3>
            <p className="text-sm text-gray-500">Task flow from Mission Control</p>
          </div>
          {taskState.status === 'error' && (
            <span className="text-xs text-rose-400">Unable to load tasks</span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Backlog</p>
            <p className="text-2xl font-bold">{formatCount(taskSummary.backlog)}</p>
          </div>
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">In Progress</p>
            <p className="text-2xl font-bold text-[#6366f1]">
              {formatCount(taskSummary.inProgress)}
            </p>
          </div>
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Review</p>
            <p className="text-2xl font-bold text-[#f59e0b]">{formatCount(taskSummary.review)}</p>
          </div>
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Done Today</p>
            <p className="text-2xl font-bold text-[#22c55e]">
              {formatCount(taskSummary.doneToday)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
