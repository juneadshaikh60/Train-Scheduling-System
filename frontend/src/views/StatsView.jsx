import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  BarChart3,
  PieChart as PieIcon,
  Train,
  Layers,
  Clock,
  ShieldAlert,
  Percent
} from 'lucide-react';

export default function StatsView({ stats, trains, numberOfPlatforms, theme }) {
  const isDark = theme === 'dark';

  const totalTrains = stats?.totalTrains ?? trains.length;
  const assignedTrains = stats?.assignedTrains ?? trains.filter((t) => t.platform > 0).length;
  const waitingTrains = stats?.waitingTrains ?? trains.filter((t) => t.platform === 0).length;
  const delayedTrains = stats?.delayedTrains ?? trains.filter((t) => t.delayed).length;
  const onTimeTrains = stats?.onTimeTrains ?? trains.filter((t) => !t.delayed && t.platform > 0).length;
  const allocationPercentage =
    stats?.allocationPercentage !== undefined
      ? stats.allocationPercentage
      : totalTrains > 0
      ? Math.round((assignedTrains / totalTrains) * 100)
      : 0;

  // Prepare Bar Chart Data: Trains Per Platform
  const barData = [];
  for (let p = 1; p <= numberOfPlatforms; p++) {
    const count = trains.filter((t) => t.platform === p).length;
    barData.push({
      platform: `Track ${p}`,
      trains: count
    });
  }

  // Functional colors for Pie Chart
  const pieData = [
    { name: 'On Time', value: onTimeTrains, color: isDark ? '#10B981' : '#15803D' },
    { name: 'Delayed', value: delayedTrains, color: isDark ? '#EF4444' : '#B91C1C' },
    { name: 'Waiting Queue', value: waitingTrains, color: isDark ? '#EAB308' : '#B45309' }
  ].filter((d) => d.value > 0);

  // Custom Adaptive Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] p-2.5 rounded-lg shadow-lg text-xs">
          <p className="font-bold text-[#111827] dark:text-[#F0F4F8]">{label || payload[0].name}</p>
          <p className="text-[#0F766E] dark:text-[#14B8A6] font-mono tabular-nums mt-0.5">
            {payload[0].name}: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Trains */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
          <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
            Total Services
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold text-[#111827] dark:text-[#F0F4F8] font-mono tabular-nums">{totalTrains}</span>
            <Train className="w-5 h-5 text-[#0F766E] dark:text-[#0EA5E9]" />
          </div>
        </div>

        {/* Active Platforms */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
          <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
            Active Tracks
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold text-[#111827] dark:text-[#F0F4F8] font-mono tabular-nums">{numberOfPlatforms}</span>
            <Layers className="w-5 h-5 text-[#0369A1] dark:text-[#38BDF8]" />
          </div>
        </div>

        {/* Allocation Rate */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
          <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
            Allocation Rate
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {Math.round(allocationPercentage)}%
            </span>
            <Percent className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="w-full bg-[#E2E6EC] dark:bg-[#0E1116] h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-600 dark:bg-emerald-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, allocationPercentage)}%` }}
            />
          </div>
        </div>

        {/* Waiting Count */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
          <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
            Holding Buffer
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">{waitingTrains}</span>
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
        </div>

        {/* Delayed Trains */}
        <div className="col-span-2 sm:col-span-1 p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
          <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
            Delayed Fleet
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">{delayedTrains}</span>
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
        </div>
      </div>

      {/* Recharts Row: Bar Chart & Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Platform Load */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                  Track Loading Distribution
                </h4>
                <p className="text-[11px] text-[#525C6B] dark:text-[#8B949E]">
                  Verification of balanced scheduling across all {numberOfPlatforms} tracks
                </p>
              </div>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="platform"
                  stroke={isDark ? '#8B949E' : '#525C6B'}
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke={isDark ? '#8B949E' : '#525C6B'}
                  fontSize={11}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="trains"
                  name="Assigned Services"
                  fill={isDark ? '#14B8A6' : '#0F766E'}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie / Donut Chart: Status Breakdown */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <PieIcon className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                  Operational Health Manifest
                </h4>
                <p className="text-[11px] text-[#525C6B] dark:text-[#8B949E]">
                  On-Time vs Delayed vs In Buffer
                </p>
              </div>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full flex items-center justify-center">
            {pieData.length === 0 ? (
              <p className="text-xs text-[#8B949E] italic">No train data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(val) => (
                      <span className="text-xs text-[#525C6B] dark:text-[#8B949E] ml-1">{val}</span>
                    )}
                  />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
