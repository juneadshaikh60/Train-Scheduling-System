import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Radio,
  CalendarClock,
  Clock,
  Monitor,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Train,
  ShieldCheck,
  Sun,
  Moon
} from 'lucide-react';

export default function Sidebar({
  activeView,
  setActiveView,
  isCollapsed,
  setIsCollapsed,
  waitingCount = 0,
  conflictsCount = 0,
  theme,
  toggleTheme
}) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      desc: 'Fleet & Line Status'
    },
    {
      id: 'station',
      label: 'Station View',
      icon: Radio,
      badge: 'LIVE',
      badgeColor: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60',
      desc: 'Platform Simulation'
    },
    {
      id: 'scheduler',
      label: 'Scheduler',
      icon: CalendarClock,
      badge: conflictsCount > 0 ? `${conflictsCount} Alert` : null,
      badgeColor: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 animate-pulse',
      desc: 'Platform Allocation'
    },
    {
      id: 'waiting',
      label: 'Waiting Buffer',
      icon: Clock,
      badge: waitingCount > 0 ? waitingCount : null,
      badgeColor: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 font-mono tabular-nums',
      desc: 'Unassigned Queue'
    },
    {
      id: 'timetable',
      label: 'Departure Board',
      icon: Monitor,
      badge: null,
      desc: 'Station LED Matrix'
    },
    {
      id: 'stats',
      label: 'Analytics',
      icon: BarChart3,
      badge: null,
      desc: 'Capacity & Charts'
    }
  ];

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 76 : 260 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="bg-white dark:bg-[#0E1116] border-r border-[#E2E6EC] dark:border-[#262E3A] flex flex-col justify-between shrink-0 h-screen sticky top-0 z-30 select-none transition-colors duration-200"
    >
      {/* Brand Header */}
      <div>
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#262E3A]">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-[#0F766E] dark:bg-[#0EA5E9] flex items-center justify-center shrink-0 shadow-sm text-white">
              <Train className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="truncate"
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold tracking-tight text-[#111827] dark:text-[#F0F4F8] text-base">
                    RAILFLOW
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6] border border-[#0F766E]/20 dark:border-[#14B8A6]/30">
                    2.0
                  </span>
                </div>
                <p className="text-[10px] text-[#525C6B] dark:text-[#8B949E] tracking-wider uppercase font-medium">
                  Dispatch Control
                </p>
              </motion.div>
            )}
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg text-[#525C6B] hover:text-[#111827] hover:bg-[#F1F3F5] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] dark:hover:bg-[#161B22] transition-colors shrink-0"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List */}
        <nav className="p-2 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${isActive
                    ? 'bg-[#0F766E]/10 dark:bg-[#14B8A6]/10 text-[#0F766E] dark:text-[#14B8A6] font-semibold border-l-4 border-[#0F766E] dark:border-[#14B8A6]'
                    : 'text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8] hover:bg-[#F1F3F5] dark:hover:bg-[#161B22] border-l-4 border-transparent'
                  }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${isActive
                      ? 'text-[#0F766E] dark:text-[#14B8A6]'
                      : 'text-[#525C6B] dark:text-[#8B949E]'
                    }`}
                />
                {!isCollapsed && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <div className="truncate">
                      <div className="text-xs font-semibold tracking-tight">
                        {item.label}
                      </div>
                      <div className="text-[10px] text-[#525C6B] dark:text-[#8B949E] font-normal truncate">
                        {item.desc}
                      </div>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${item.badgeColor}`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Quick Toggle */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#262E3A] space-y-2">
        {/* Compact Theme Switch in Sidebar */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#161B22] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-medium text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8] transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {!isCollapsed && <span>Light Mode</span>}
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
              {!isCollapsed && <span>Dark Mode</span>}
            </>
          )}
        </button>

        {!isCollapsed ? (
          <div className="p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] flex items-center gap-2 text-xs text-[#525C6B] dark:text-[#8B949E]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="truncate">
              <p className="font-semibold text-[#111827] dark:text-[#F0F4F8] text-[11px]">
                SQLite + C++ Crow
              </p>
              <p className="text-[10px] text-[#525C6B] dark:text-[#8B949E]">
                10m Headway Engine
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1" title="SQLite + C++ Crow Engine Active">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
        )}
      </div>
    </motion.aside>
  );
}
