import React from 'react';
import { Card, Button, Badge } from '../components/UI';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const BAR_DATA = [
  { name: 'Design', completed: 45, pending: 12 },
  { name: 'Eng', completed: 32, pending: 24 },
  { name: 'Mkt', completed: 18, pending: 8 },
  { name: 'Sales', completed: 25, pending: 15 },
];

const PIE_DATA = [
  { name: 'To Do', value: 40, color: '#D1D5DB' },
  { name: 'In Progress', value: 30, color: '#8B5CF6' },
  { name: 'Review', value: 20, color: '#F97316' },
  { name: 'Done', value: 10, color: '#22C55E' },
];

export const Analytics = () => {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-neutral-500">Insights and productivity metrics for your workspace.</p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg. Completion', value: '4.2 Days', trend: '-12%', icon: Clock, color: 'text-brand-purple' },
          { label: 'Team Velocity', value: '28/wk', trend: '+8%', icon: TrendingUp, color: 'text-brand-green' },
          { label: 'Active Members', value: '18', trend: '0%', icon: Users, color: 'text-neutral-900' },
          { label: 'Success Rate', value: '94%', trend: '+2%', icon: CheckCircle, color: 'text-success-text' },
        ].map((stat, i) => (
          <Card key={i} className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <stat.icon className={cn("w-4 h-4 sm:w-5 sm:h-5", stat.color)} />
              <span className="text-[9px] sm:text-[10px] font-bold text-neutral-400 uppercase tracking-widest truncate">{stat.label}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <h3 className="text-lg sm:text-2xl font-bold">{stat.value}</h3>
              <span className={cn("text-[10px] sm:text-xs font-bold", stat.trend.startsWith('+') ? 'text-success-text' : 'text-error-text')}>
                {stat.trend}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6">Tasks by Department</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BAR_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip cursor={{ fill: '#F3F4F6' }} />
                <Bar dataKey="completed" fill="#22C55E" radius={[4, 4, 0, 0]} barSize={30} />
                <Bar dataKey="pending" fill="#D1D5DB" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6">Task Distribution</h3>
          <div className="flex-1 w-full flex flex-col md:flex-row items-center">
            <div className="flex-1 h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PIE_DATA}
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {PIE_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-48 space-y-3">
              {PIE_DATA.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-medium text-neutral-600">{item.name}</span>
                  </div>
                  <span className="text-xs font-bold">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
