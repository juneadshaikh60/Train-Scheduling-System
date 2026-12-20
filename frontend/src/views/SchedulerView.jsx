import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarClock,
  Layers,
  Zap,
  AlertTriangle,
  RotateCw,
  CheckCircle2,
  Clock,
  Train,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

export default function SchedulerView({
  trains,
  numberOfPlatforms,
  onUpdatePlatforms,
  onRunSchedule,
  onRescheduleTrain,
  conflicts,
  onCheckConflicts,
  isScheduling,
  isScanningConflicts,
  theme
}) {
  const [selectedTrainToReschedule, setSelectedTrainToReschedule] = useState('');
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Group assigned trains by platform
  const trainsByPlatform = {};
  for (let p = 1; p <= numberOfPlatforms; p++) {
    trainsByPlatform[p] = [];
  }
  trains.forEach((t) => {
    if (t.platform > 0 && t.platform <= numberOfPlatforms) {
      trainsByPlatform[t.platform].push(t);
    }
  });

  // Sort each platform's trains by arrivalMinutes
  for (let p = 1; p <= numberOfPlatforms; p++) {
    trainsByPlatform[p].sort((a, b) => a.arrivalMinutes - b.arrivalMinutes);
  }

  const handleManualReschedule = async () => {
    const tNum = parseInt(selectedTrainToReschedule, 10);
    if (!tNum) return;
    setIsRescheduling(true);
    await onRescheduleTrain(tNum);
    setIsRescheduling(false);
  };

  const handleAutoResolveConflict = async (conflict) => {
    if (conflict && conflict.train2Number) {
      await onRescheduleTrain(conflict.train2Number);
    } else {
      await onRunSchedule(numberOfPlatforms);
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
      {/* Platform Scheduler Control Bar */}
      <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 transition-colors">
        {/* Left: Platform Selector */}
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
              Platform Headway Dispatcher
            </h3>
            <p className="text-xs text-[#525C6B] dark:text-[#8B949E]">
              Priority-Greedy Engine with 10-Minute Buffer & Load Balancing
            </p>
          </div>
        </div>

        {/* Right: Controls & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Platform Count Dropdown (1 to 10) */}
          <div className="flex items-center gap-2 bg-[#F6F7F9] dark:bg-[#0E1116] px-3 py-1.5 rounded-lg border border-[#E2E6EC] dark:border-[#262E3A]">
            <span className="text-xs text-[#525C6B] dark:text-[#8B949E] font-medium">Tracks:</span>
            <select
              value={numberOfPlatforms}
              onChange={(e) => onUpdatePlatforms(parseInt(e.target.value, 10))}
              className="bg-transparent text-[#0F766E] dark:text-[#14B8A6] font-bold font-mono tabular-nums text-xs outline-none cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <option key={num} value={num} className="bg-white dark:bg-[#161B22] text-[#111827] dark:text-[#F0F4F8]">
                  {num} {num === 1 ? 'Platform Track' : 'Platform Tracks'}
                </option>
              ))}
            </select>
          </div>

          {/* Run Auto-Schedule Button */}
          <button
            onClick={() => onRunSchedule(numberOfPlatforms)}
            disabled={isScheduling}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#0EA5E9] dark:hover:bg-[#0284C7] text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
          >
            <Zap className={`w-3.5 h-3.5 ${isScheduling ? 'animate-spin' : ''}`} />
            <span>{isScheduling ? 'Dispatching...' : 'Run Auto-Schedule'}</span>
          </button>
        </div>
      </div>

      {/* Conflicts & Reschedule Action Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Conflict Scanner Card */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm space-y-3 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-lg ${
                  conflicts.length > 0
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60'
                }`}
              >
                {conflicts.length > 0 ? (
                  <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                  Anti-Collision Safety Scanner
                </h4>
                <p className="text-[11px] text-[#525C6B] dark:text-[#8B949E]">
                  10-minute headway clearance verification
                </p>
              </div>
            </div>

            <button
              onClick={onCheckConflicts}
              disabled={isScanningConflicts}
              className="px-2.5 py-1 rounded-md bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-medium text-[#525C6B] dark:text-[#8B949E] transition-all flex items-center gap-1.5"
            >
              <RotateCw
                className={`w-3.5 h-3.5 text-[#0F766E] dark:text-[#14B8A6] ${
                  isScanningConflicts ? 'animate-spin' : ''
                }`}
              />
              <span>Verify Tracks</span>
            </button>
          </div>

          {/* Conflict List */}
          {conflicts.length === 0 ? (
            <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-3 text-emerald-800 dark:text-emerald-300 text-xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <span className="font-bold">All Tracks Safe & Conflict-Free</span>
                <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                  No headway violations or platform overlaps detected.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {conflicts.map((c, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                    <span className="font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      Platform Track {c.platform} Overlap
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-rose-700 dark:text-rose-400 font-semibold">
                      Overlap: {c.overlapStart} - {c.overlapEnd}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#525C6B] dark:text-gray-300 font-mono tabular-nums">
                    Train #{c.train1Number} ({c.train1Arrival}-{c.train1Departure}) vs Train #{c.train2Number} ({c.train2Arrival}-{c.train2Departure})
                  </div>
                  <button
                    onClick={() => handleAutoResolveConflict(c)}
                    className="w-full py-1.5 px-3 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Auto-Resolve (Reallocate #{c.train2Number})</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reschedule Train Card */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm space-y-3 transition-colors">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
              <RotateCw className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                Single-Service Reallocation
              </h4>
              <p className="text-[11px] text-[#525C6B] dark:text-[#8B949E]">
                Shift any train to the least loaded available track
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E]">
              Select Service:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedTrainToReschedule}
                onChange={(e) => setSelectedTrainToReschedule(e.target.value)}
                className="w-full min-w-0 flex-1 bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] rounded-lg px-3 py-2 sm:py-1.5 text-xs text-[#111827] dark:text-[#F0F4F8] outline-none cursor-pointer"
              >
                <option value="">-- Choose a service --</option>
                {trains.map((t) => (
                  <option key={t.trainNumber} value={t.trainNumber}>
                    #{t.trainNumber} - {t.trainName} ({t.arrivalTime} - {t.departureTime}) [Current: {t.platform > 0 ? `Track ${t.platform}` : 'Queue'}]
                  </option>
                ))}
              </select>
              <button
                onClick={handleManualReschedule}
                disabled={!selectedTrainToReschedule || isRescheduling}
                className="w-full sm:w-auto justify-center px-3.5 py-2 sm:py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#0EA5E9] dark:hover:bg-[#0284C7] text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isRescheduling ? 'animate-spin' : ''}`} />
                <span>Reallocate</span>
              </button>
            </div>
            <p className="text-[11px] text-[#525C6B] dark:text-[#8B949E]">
              Evaluates current platform loading across all {numberOfPlatforms} tracks with headway buffers.
            </p>
          </div>
        </div>
      </div>

      {/* Platform Status Grid (1 to N) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-[#0F766E] dark:text-[#14B8A6]" />
            <h3 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
              Platform Allocation Matrix ({numberOfPlatforms} Tracks)
            </h3>
          </div>
          <span className="text-xs text-[#525C6B] dark:text-[#8B949E]">
            Ordered by arrival time per track
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: numberOfPlatforms }, (_, i) => i + 1).map((pNum) => {
            const assigned = trainsByPlatform[pNum] || [];

            return (
              <div
                key={pNum}
                className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex flex-col justify-between min-h-[260px] transition-colors"
              >
                <div>
                  {/* Platform Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A] mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6] font-mono tabular-nums font-bold text-xs flex items-center justify-center">
                        {pNum}
                      </span>
                      <span className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                        Track {pNum}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono tabular-nums font-semibold text-[#525C6B] dark:text-[#8B949E] bg-[#F6F7F9] dark:bg-[#0E1116] px-2 py-0.5 rounded border border-[#E2E6EC] dark:border-[#262E3A]">
                      {assigned.length} {assigned.length === 1 ? 'train' : 'trains'}
                    </span>
                  </div>

                  {/* Scheduled Trains */}
                  <div className="space-y-2">
                    {assigned.length === 0 ? (
                      <p className="text-xs text-[#8B949E] py-8 text-center italic">
                        No services assigned.
                      </p>
                    ) : (
                      assigned.map((t) => (
                        <div
                          key={t.trainNumber}
                          className="p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] hover:border-[#0F766E]/40 dark:hover:border-[#14B8A6]/40 transition-all space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] truncate max-w-[120px]">
                              {t.trainName}
                            </span>
                            <span className="text-[10px] font-mono tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                              #{t.trainNumber}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E]">
                            <span>{t.arrivalTime} - {t.departureTime}</span>
                            {t.delayed && (
                              <span className="text-[9px] font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.2 rounded border border-rose-200 dark:border-rose-800/60">
                                Delayed
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => onRescheduleTrain(t.trainNumber)}
                            className="w-full mt-1 py-1 rounded bg-white hover:bg-gray-50 dark:bg-[#161B22] dark:hover:bg-[#1F2633] text-[10px] font-semibold text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] border border-[#E2E6EC] dark:border-[#262E3A] flex items-center justify-center gap-1 transition-colors"
                          >
                            <RotateCw className="w-2.5 h-2.5 text-[#0F766E] dark:text-[#14B8A6]" />
                            <span>Reallocate</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
