'use client';

import React, { useState } from 'react';

interface Agent {
  id: string;
  name: string;
  role: string;
  emoji: string;
  color: string;
  glowColor: string;
  status: 'active' | 'busy' | 'idle';
  model: string;
  location: string;
  tasks: number;
  uptime: string;
  description: string;
}

const agents: Agent[] = [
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
    tasks: 5,
    uptime: '99.9%',
    description: 'Brain + BD/Sales, orchestrator. Leads the crew with strategic thinking and business development.',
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
    tasks: 3,
    uptime: '99.8%',
    description: 'Research & Operations. Handles deep research, analysis, and operational tasks.',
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
    tasks: 4,
    uptime: '99.7%',
    description: 'Builder - engineering, automation, code, infrastructure. If it needs to be built, fixed, or shipped, that is Scotty.',
  },
];

const statusColors = {
  active: 'bg-[#22c55e]',
  busy: 'bg-[#f59e0b]',
  idle: 'bg-[#6b7280]',
};

export default function AgentOverview() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className={`agent-card bg-[#12121a] border border-[#2a2a3a] rounded-xl p-6 cursor-pointer ${
              selectedAgent === agent.id ? `border-[${agent.color}] ${agent.glowColor}` : ''
            }`}
            style={{ borderColor: selectedAgent === agent.id ? agent.color : undefined }}
            onClick={() => setSelectedAgent(selectedAgent === agent.id ? null : agent.id)}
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
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${statusColors[agent.status]}`}></span>
                <span className="text-sm text-gray-400 capitalize">{agent.status}</span>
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
                <p className="font-medium">{agent.tasks}</p>
              </div>
              <div>
                <p className="text-gray-500">Uptime</p>
                <p className="font-medium">{agent.uptime}</p>
              </div>
            </div>

            {selectedAgent === agent.id && (
              <div className="mt-4 pt-4 border-t border-[#2a2a3a]">
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 bg-[#6366f1]/20 hover:bg-[#6366f1]/30 text-[#6366f1] text-sm font-medium rounded-lg transition-colors">
                    View Details
                  </button>
                  <button className="flex-1 px-3 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] text-gray-300 text-sm font-medium rounded-lg transition-colors">
                    Configure
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Mission Control</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Backlog</p>
            <p className="text-2xl font-bold">8</p>
          </div>
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">In Progress</p>
            <p className="text-2xl font-bold text-[#6366f1]">4</p>
          </div>
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Review</p>
            <p className="text-2xl font-bold text-[#f59e0b]">2</p>
          </div>
          <div className="bg-[#1a1a25] rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Done Today</p>
            <p className="text-2xl font-bold text-[#22c55e]">6</p>
          </div>
        </div>
      </div>
    </div>
  );
}
