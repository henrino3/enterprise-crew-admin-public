'use client';

import React from 'react';

type Tab = 'overview' | 'soul' | 'skills' | 'system';

interface HeaderProps {
  activeTab: Tab;
}

export default function Header({ activeTab }: HeaderProps) {
  const titles: Record<Tab, string> = {
    overview: 'Agent Overview',
    soul: 'SOUL Editor',
    skills: 'Skills Manager',
    system: 'System Status',
  };

  const descriptions: Record<Tab, string> = {
    overview: 'Monitor and manage all crew agents',
    soul: 'Edit agent SOUL configurations',
    skills: 'Manage agent skills and capabilities',
    system: 'View system health and metrics',
  };

  return (
    <header className="bg-[#12121a] border-b border-[#2a2a3a] px-6 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{titles[activeTab]}</h2>
          <p className="text-sm text-gray-500">{descriptions[activeTab]}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1a25] rounded-full">
            <span className="w-2 h-2 bg-[#22c55e] rounded-full animate-pulse"></span>
            <span className="text-sm text-gray-400">All Systems Operational</span>
          </div>
          <button className="px-4 py-2 bg-[#6366f1] hover:bg-[#818cf8] text-white text-sm font-medium rounded-lg transition-colors">
            Deploy Changes
          </button>
        </div>
      </div>
    </header>
  );
}
