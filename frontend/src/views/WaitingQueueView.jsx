import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  ArrowRight,
  Layers,
  Train,
  Zap,
  CheckCircle2
} from 'lucide-react';

export default function WaitingQueueView({
  trains,
  numberOfPlatforms,
  onNavigateToScheduler,
  onRunSchedule,
  theme
}) {
  // Unassigned trains (platform === 0)
  const waitingTrains = trains.filter((t) => t.platform === 0);

  const getPriorityBadge = (p) => {
    switch (p) {
      case 1:
        return (
          <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
            P1 • Express
          </span>
        );
      case 2:
        return (
          <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
            P2 • Regional
          </span>
        );
      default:
        return (
          <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
            P3 • Commuter
          </span>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      {/* Banner */}
      <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                Holding Pattern & Unassigned Buffer
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
                FIFO Sequence
              </span>
            </div>
            <p className="text-xs text-[#525C6B] dark:text-[#8B949E] mt-0.5">
              {waitingTrains.length} {waitingTrains.length === 1 ? 'train is' : 'trains are'} holding for an available platform track with active headway buffer.
            </p>
          </div>
        </div>

        {/* Quick Action to Scheduler */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onRunSchedule(numberOfPlatforms)}
            className="flex-1 sm:flex-initial justify-center flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] text-[#111827] dark:text-[#F0F4F8] text-xs font-semibold border border-[#E2E6EC] dark:border-[#262E3A] transition-all shadow-xs"
          >
            <Zap className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
            <span>Re-Run Dispatcher</span>
          </button>
          <button
            onClick={onNavigateToScheduler}
            className="flex-1 sm:flex-initial justify-center flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#0EA5E9] dark:hover:bg-[#0284C7] text-white text-xs font-bold shadow-xs transition-all"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Adjust Tracks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Manifest Cards */}
      <div className="rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] p-5 shadow-sm transition-colors">
        <h4 className="text-xs font-bold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider mb-4 flex items-center gap-2">
          <Train className="w-4 h-4 text-amber-500" />
          <span>Queue Position Manifest ({waitingTrains.length} Services Awaiting Platform)</span>
        </h4>

        {waitingTrains.length === 0 ? (
          <div className="text-center py-16 text-[#8B949E]">
            <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-600 dark:text-emerald-400 opacity-60" />
            <h4 className="text-sm font-bold text-[#111827] dark:text-[#F0F4F8]">Queue Buffer Clear</h4>
            <p className="text-xs text-[#525C6B] dark:text-[#8B949E] mt-0.5 max-w-sm mx-auto">
              All scheduled train services have been assigned to platform tracks.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {waitingTrains.map((t, index) => (
              <div
                key={t.trainNumber}
                className="p-3.5 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] hover:border-amber-400 dark:hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] text-amber-700 dark:text-amber-400 font-mono tabular-nums font-bold text-xs flex items-center justify-center">
                      #{index + 1}
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8]">
                        {t.trainName}
                      </h5>
                      <span className="text-[10px] font-mono tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                        #{t.trainNumber}
                      </span>
                    </div>
                  </div>
                  {getPriorityBadge(t.priority)}
                </div>

                <div className="p-2.5 rounded-md bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] flex items-center justify-between text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] block uppercase font-medium">Arrival</span>
                    <span className="text-[#111827] dark:text-[#F0F4F8] font-bold">{t.arrivalTime}</span>
                  </div>
                  <span className="text-[#8B949E]">→</span>
                  <div>
                    <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] block uppercase font-medium">Departure</span>
                    <span className="text-[#111827] dark:text-[#F0F4F8] font-bold">{t.departureTime}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] block uppercase font-medium">Dwell</span>
                    <span className="text-[#0F766E] dark:text-[#14B8A6] font-bold">
                      {t.departureMinutes - t.arrivalMinutes}m
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-[#525C6B] dark:text-[#8B949E] flex items-center justify-between">
                  <span>Manifest Status:</span>
                  <span className="text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Awaiting Track Clear
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
