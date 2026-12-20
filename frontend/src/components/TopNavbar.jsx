import React from 'react';
import {
  Clock,
  Wifi,
  WifiOff,
  RefreshCw,
  Download,
  Plus,
  Layers,
  Sun,
  Moon,
  Menu
} from 'lucide-react';

export default function TopNavbar({
  currentTime,
  serverOnline,
  activePlatforms,
  onSyncDb,
  onExportDb,
  onOpenAddModal,
  onOpenMobileMenu,
  isSyncing,
  activeView,
  theme,
  toggleTheme
}) {
  const viewTitles = {
    dashboard: { title: 'Dispatch Operations', subtitle: 'Active Fleet Manifest & Line Operations' },
    station: { title: 'Station Track Simulation', subtitle: 'Dynamic Platform Allocation & Departure Monitoring' },
    scheduler: { title: 'Headway Scheduler & Anti-Collision', subtitle: 'Automated 10-Minute Safety Buffer Allocation' },
    waiting: { title: 'Track Buffer & Holding Area', subtitle: 'Unassigned Train Manifest (FIFO Queue)' },
    timetable: { title: 'Passenger Information Display', subtitle: 'High-Legibility Station Departure Board' },
    stats: { title: 'System Capacity & Analytics', subtitle: 'Track Allocation Metrics & Operational Breakdown' }
  };

  const currentInfo = viewTitles[activeView] || { title: 'RailFlow Network', subtitle: 'Railway Scheduling System' };

  return (
    <header className="h-14 sm:h-16 px-3 sm:px-6 border-b border-[#E2E6EC] dark:border-[#262E3A] bg-white/90 dark:bg-[#0E1116]/90 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-200">
      {/* Left: Mobile Menu Button + Title & Subtitle */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 -ml-1 rounded-lg text-[#525C6B] hover:text-[#111827] hover:bg-[#F1F3F5] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] dark:hover:bg-[#161B22] transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex flex-col min-w-0">
          <h1 className="text-sm sm:text-base md:text-lg font-bold text-[#111827] dark:text-[#F0F4F8] tracking-tight truncate">
            {currentInfo.title}
          </h1>
          <p className="hidden sm:block text-xs text-[#525C6B] dark:text-[#8B949E] truncate">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Active Platforms Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F7F9] dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-medium text-[#525C6B] dark:text-[#8B949E] transition-colors">
          <Layers className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
          <span>Active Tracks:</span>
          <span className="text-[#111827] dark:text-[#F0F4F8] font-bold font-mono tabular-nums">{activePlatforms}</span>
        </div>

        {/* Live Station Clock */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F6F7F9] dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-mono font-medium text-[#111827] dark:text-[#F0F4F8] tabular-nums transition-colors">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Clock className="w-3.5 h-3.5 text-[#525C6B] dark:text-[#8B949E]" />
          <span>{currentTime}</span>
        </div>

        {/* API Health Status Badge */}
        <div
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            serverOnline === true
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
              : serverOnline === false
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700'
          }`}
          title={serverOnline ? 'Connected to C++ Crow Backend' : 'Backend Unreachable'}
        >
          {serverOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline tracking-wider text-[10px] sm:text-[11px] font-bold">ONLINE</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline tracking-wider text-[10px] sm:text-[11px] font-bold">OFFLINE</span>
            </>
          )}
        </div>

        {/* Theme Toggle Button (Tactile Light/Dark switch) */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#161B22] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-semibold text-[#111827] dark:text-[#F0F4F8] transition-all shadow-sm"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#0F766E]" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* Sync DB Button */}
        <button
          onClick={onSyncDb}
          disabled={isSyncing}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#161B22] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-semibold text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] transition-all disabled:opacity-50"
          title="Reload fresh data from SQLite Database"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#0F766E] dark:text-[#14B8A6] ${isSyncing ? 'animate-spin' : ''}`} />
          <span>Sync DB</span>
        </button>

        {/* Export DB Button */}
        <button
          onClick={onExportDb}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#161B22] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-semibold text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] transition-all"
          title="Download complete database state as JSON backup"
        >
          <Download className="w-3.5 h-3.5 text-[#0369A1] dark:text-[#0EA5E9]" />
          <span>Export</span>
        </button>

        {/* Add Train Primary Button */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#0EA5E9] dark:hover:bg-[#0284C7] text-white text-xs font-bold transition-all shadow-sm active:scale-95"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">Add Train</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}
