'use client';

import React, { useState } from 'react';

interface Skill {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  agents: string[];
  version: string;
  lastUpdated: string;
}

const skills: Skill[] = [
  {
    id: 'coding-agent',
    name: 'Coding Agent',
    description: 'Run Codex CLI, Claude Code, OpenCode, or Pi Coding Agent via background process for programmatic control.',
    category: 'Development',
    enabled: true,
    agents: ['Scotty'],
    version: '1.2.0',
    lastUpdated: '2026-02-01',
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Control Discord from Clawdbot via the discord tool: send messages, react, post or upload stickers, upload emojis, run polls, manage threads/pins/search, create/edit/delete channels and categories, fetch permissions or member/role/channel info, or handle moderation actions in Discord DMs or channels.',
    category: 'Communication',
    enabled: true,
    agents: ['Ada', 'Spock'],
    version: '2.0.0',
    lastUpdated: '2026-01-28',
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Interact with GitHub using the `gh` CLI. Use `gh issue`, `gh pr`, `gh run`, and `gh api` for issues, PRs, CI runs, and advanced queries.',
    category: 'Development',
    enabled: true,
    agents: ['Scotty'],
    version: '1.5.0',
    lastUpdated: '2026-02-02',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Notion API for creating and managing pages, databases, and blocks.',
    category: 'Productivity',
    enabled: true,
    agents: ['Ada'],
    version: '1.0.0',
    lastUpdated: '2026-01-15',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Control Slack from Clawdbot via the slack tool, including reacting to messages or pinning/unpinning items in Slack channels or DMs.',
    category: 'Communication',
    enabled: true,
    agents: ['Ada', 'Spock'],
    version: '1.8.0',
    lastUpdated: '2026-01-30',
  },
  {
    id: 'weather',
    name: 'Weather',
    description: 'Get current weather and forecasts (no API key required).',
    category: 'Utility',
    enabled: true,
    agents: ['Ada', 'Spock', 'Scotty'],
    version: '1.0.0',
    lastUpdated: '2026-01-10',
  },
  {
    id: 'summarize',
    name: 'Summarize',
    description: 'Summarize URLs or files with the summarize CLI (web, PDFs, images, audio, YouTube).',
    category: 'Utility',
    enabled: false,
    agents: ['Spock'],
    version: '0.9.0',
    lastUpdated: '2026-01-20',
  },
  {
    id: 'session-logs',
    name: 'Session Logs',
    description: 'Search and analyze your own conversation history from session log files using jq.',
    category: 'Utility',
    enabled: true,
    agents: ['Ada', 'Spock', 'Scotty'],
    version: '1.0.0',
    lastUpdated: '2026-01-12',
  },
  {
    id: 'pdf-form-filler',
    name: 'PDF Form Filler',
    description: 'Fill PDF forms using AI (nano-pdf) with signature overlay. Retrieve forms from WhatsApp/Beeper, fill with data from Google Workspace, add signatures, and send back.',
    category: 'Productivity',
    enabled: false,
    agents: ['Scotty'],
    version: '0.5.0',
    lastUpdated: '2026-02-01',
  },
  {
    id: 'code-design-review',
    name: 'Code Design Review',
    description: 'Auto-review code and designs using Jeff Dean (architecture) and Luke W / Ryan Singer (UX) principles. Runs automatically after coding events.',
    category: 'Development',
    enabled: true,
    agents: ['Scotty'],
    version: '1.0.0',
    lastUpdated: '2026-01-25',
  },
];

const categories = ['All', 'Development', 'Communication', 'Productivity', 'Utility'];

export default function SkillsManager() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [skillsList, setSkillsList] = useState(skills);
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const filteredSkills = skillsList.filter((skill) => {
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
    const matchesSearch =
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleSkill = (skillId: string) => {
    setSkillsList((prev) =>
      prev.map((skill) => (skill.id === skillId ? { ...skill, enabled: !skill.enabled } : skill))
    );
  };

  const agentColors: Record<string, string> = {
    Ada: '#8b5cf6',
    Spock: '#3b82f6',
    Scotty: '#f59e0b',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-[#6366f1] text-white'
                  : 'bg-[#1a1a25] text-gray-400 hover:text-[#ededed]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Search skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-[#1a1a25] border border-[#2a2a3a] rounded-lg text-sm focus:outline-none focus:border-[#6366f1] w-64"
          />
          <button className="px-4 py-2 bg-[#6366f1] hover:bg-[#818cf8] text-white text-sm font-medium rounded-lg transition-colors">
            Add Skill
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredSkills.map((skill) => (
          <div
            key={skill.id}
            className={`bg-[#12121a] border border-[#2a2a3a] rounded-xl overflow-hidden transition-all ${
              expandedSkill === skill.id ? 'ring-1 ring-[#6366f1]/50' : ''
            }`}
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
                      skill.enabled ? 'bg-[#22c55e]/20' : 'bg-[#6b7280]/20'
                    }`}
                  >
                    {skill.category === 'Development'
                      ? '💻'
                      : skill.category === 'Communication'
                      ? '💬'
                      : skill.category === 'Productivity'
                      ? '📊'
                      : '🔧'}
                  </div>
                  <div>
                    <h3 className="font-semibold">{skill.name}</h3>
                    <p className="text-xs text-gray-500">
                      {skill.category} • v{skill.version}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => toggleSkill(skill.id)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    skill.enabled ? 'bg-[#22c55e]' : 'bg-[#3a3a4a]'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      skill.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <p className="text-sm text-gray-400 mb-3 line-clamp-2">{skill.description}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {skill.agents.map((agent) => (
                    <span
                      key={agent}
                      className="px-2 py-0.5 text-xs rounded-full"
                      style={{ backgroundColor: `${agentColors[agent]}20`, color: agentColors[agent] }}
                    >
                      {agent}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => setExpandedSkill(expandedSkill === skill.id ? null : skill.id)}
                  className="text-sm text-[#6366f1] hover:text-[#818cf8] transition-colors"
                >
                  {expandedSkill === skill.id ? 'Show less' : 'Show more'}
                </button>
              </div>
            </div>

            {expandedSkill === skill.id && (
              <div className="px-4 pb-4 pt-0">
                <div className="border-t border-[#2a2a3a] pt-4 mt-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 mb-1">Last Updated</p>
                      <p className="font-medium">{skill.lastUpdated}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Skill ID</p>
                      <p className="font-mono text-xs">{skill.id}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 px-3 py-2 bg-[#6366f1]/20 hover:bg-[#6366f1]/30 text-[#6366f1] text-sm font-medium rounded-lg transition-colors">
                      Configure
                    </button>
                    <button className="flex-1 px-3 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] text-gray-300 text-sm font-medium rounded-lg transition-colors">
                      View Files
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-sm text-gray-500">Total Skills</p>
              <p className="text-xl font-bold">{skillsList.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Enabled</p>
              <p className="text-xl font-bold text-[#22c55e]">
                {skillsList.filter((s) => s.enabled).length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Disabled</p>
              <p className="text-xl font-bold text-[#6b7280]">
                {skillsList.filter((s) => !s.enabled).length}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Last synced: {new Date().toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
