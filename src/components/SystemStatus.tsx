'use client';

import React from 'react';

interface SystemMetric {
  name: string;
  value: string;
  status: 'good' | 'warning' | 'critical';
  details: string;
}

const metrics: SystemMetric[] = [
  { name: 'CPU Usage', value: '23%', status: 'good', details: 'All cores operating normally' },
  { name: 'Memory Usage', value: '47%', status: 'good', details: '8GB / 16GB available' },
  { name: 'Disk Space', value: '68%', status: 'warning', details: '142GB / 500GB used' },
  { name: 'Network In', value: '1.2 MB/s', status: 'good', details: 'Within normal parameters' },
  { name: 'Network Out', value: '0.8 MB/s', status: 'good', details: 'Within normal parameters' },
  { name: 'Active Connections', value: '24', status: 'good', details: 'Connected services running' },
];

const services = [
  { name: 'Mission Control', status: 'running', port: 3000, uptime: '99.9%' },
  { name: 'Agent Browser', status: 'running', port: 3001, uptime: '99.8%' },
  { name: 'CrewLink', status: 'running', port: 3001, uptime: '99.7%' },
  { name: 'Agent Social', status: 'running', port: 3003, uptime: '99.9%' },
  { name: 'Meeting Notes', status: 'running', port: 5050, uptime: '99.5%' },
];

const statusColors = {
  good: 'text-[#22c55e]',
  warning: 'text-[#f59e0b]',
  critical: 'text-[#ef4444]',
};

const serviceStatusColors: Record<string, string> = {
  running: 'bg-[#22c55e]',
  stopped: 'bg-[#ef4444]',
  pending: 'bg-[#f59e0b]',
};

export default function SystemStatus() {
  return (
    <div className="space-y-6">
      {/* System Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <div key={metric.name} className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">{metric.name}</span>
              <span className={`text-lg font-bold ${statusColors[metric.status]}`}>
                {metric.value}
              </span>
            </div>
            <p className="text-xs text-gray-500">{metric.details}</p>
            <div className="mt-2 h-1 bg-[#2a2a3a] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  metric.status === 'good' ? 'bg-[#22c55e]' :
                  metric.status === 'warning' ? 'bg-[#f59e0b]' : 'bg-[#ef4444]'
                }`}
                style={{
                  width: metric.status === 'good' ? '50%' :
                         metric.status === 'warning' ? '75%' : '90%'
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Services Table */}
      <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#2a2a3a]">
          <h3 className="font-semibold">Running Services</h3>
          <p className="text-sm text-gray-500">Active services and their status</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#1a1a25]">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Service</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Port</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Uptime</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.name} className="border-t border-[#2a2a3a]">
                  <td className="px-4 py-3 font-medium">{service.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${serviceStatusColors[service.status]}`}></span>
                      <span className="capitalize">{service.status}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm">{service.port}</td>
                  <td className="px-4 py-3">{service.uptime}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button className="px-2 py-1 text-xs bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded transition-colors">
                        Restart
                      </button>
                      <button className="px-2 py-1 text-xs bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded transition-colors">
                        Logs
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resource Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <h3 className="font-semibold mb-4">Agent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#8b5cf6]"></span>
                <span>Ada</span>
              </div>
              <span className="text-sm text-gray-400">Active - 12 tasks today</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#3b82f6]"></span>
                <span>Spock</span>
              </div>
              <span className="text-sm text-gray-400">Active - 8 tasks today</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#f59e0b]"></span>
                <span>Scotty</span>
              </div>
              <span className="text-sm text-gray-400">Busy - 15 tasks today</span>
            </div>
          </div>
        </div>

        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="px-4 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-sm transition-colors">
              Restart All Agents
            </button>
            <button className="px-4 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-sm transition-colors">
              Clear Cache
            </button>
            <button className="px-4 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-sm transition-colors">
              Sync Memory
            </button>
            <button className="px-4 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-sm transition-colors">
              View Logs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
