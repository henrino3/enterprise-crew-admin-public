'use client';

import React from 'react';

type Tab = 'overview' | 'soul' | 'skills' | 'system';

type SidebarStats = {
  activeAgents: number;
  tasksToday: number | null;
  uptime: string;
};

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  stats?: SidebarStats;
}

const navItems = [
  { id: 'overview', label: 'Agent Overview', icon: '👥' },
  { id: 'soul', label: 'SOUL Editor', icon: '📝' },
  { id: 'skills', label: 'Skills Manager', icon: '🛠️' },
  { id: 'system', label: 'System Status', icon: '⚡' },
] as const;

export default function Sidebar({ activeTab, onTabChange, stats }: SidebarProps) {
  const sidebarStats: SidebarStats = stats ?? {
    activeAgents: 3,
    tasksToday: null,
    uptime: '99.9%',
  };

  return (
    <aside className="w-64 bg-[#12121a] border-r border-[#2a2a3a] flex flex-col">
      <div className="p-6 border-b border-[#2a2a3a]">
        <h1 className="text-xl font-bold text-[#6366f1]">Enterprise Crew</h1>
        <p className="text-sm text-gray-500 mt-1">Admin Console</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-[#6366f1]/20 text-[#6366f1] border border-[#6366f1]/30'
                : 'hover:bg-[#2a2a3a] text-gray-400 hover:text-[#ededed]'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-[#2a2a3a]">
        <div className="bg-[#1a1a25] rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Quick Stats</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Active Agents</span>
              <span className="text-[#22c55e]">{sidebarStats.activeAgents}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tasks Today</span>
              <span className="text-[#ededed]">
                {sidebarStats.tasksToday === null ? '—' : sidebarStats.tasksToday}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Uptime</span>
              <span className="text-[#f59e0b]">{sidebarStats.uptime}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
