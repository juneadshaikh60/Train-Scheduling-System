import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Train,
  Clock,
  Layers,
  RotateCw,
  Plus,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  SlidersHorizontal,
  Pencil,
  Trash2
} from 'lucide-react';

export default function DashboardView({
  trains,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteTrain,
  onOpenDelayModal,
  onRescheduleTrain,
  onNavigateToView,
  theme
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // KPI calculations
  const totalCount = trains.length;
  const assignedCount = trains.filter((t) => t.platform > 0).length;
  const waitingCount = trains.filter((t) => t.platform === 0).length;
  const delayedCount = trains.filter((t) => t.delayed).length;

  // Filtered train list
  const filteredTrains = useMemo(() => {
    return trains.filter((t) => {
      const matchSearch =
        t.trainNumber.toString().includes(searchTerm) ||
        t.trainName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchPriority =
        priorityFilter === 'ALL' || t.priority.toString() === priorityFilter;

      return matchSearch && matchPriority;
    });
  }, [trains, searchTerm, priorityFilter]);

  // Priority Queue sorted list: Priority 1->3, then arrivalMinutes
  const priorityQueueList = useMemo(() => {
    return [...trains].sort((a, b) => {
      if (a.priority === b.priority) {
        return a.arrivalMinutes - b.arrivalMinutes;
      }
      return a.priority - b.priority;
    });
  }, [trains]);

  const getPriorityBadge = (p) => {
    switch (p) {
      case 1:
        return (
          <span className="whitespace-nowrap inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
            P1 • Express
          </span>
        );
      case 2:
        return (
          <span className="whitespace-nowrap inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
            P2 • Regional
          </span>
        );
      default:
        return (
          <span className="whitespace-nowrap inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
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
      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Trains */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
              Fleet Capacity
            </p>
            <p className="text-2xl font-bold text-[#111827] dark:text-[#F0F4F8] mt-0.5 font-mono tabular-nums">
              {totalCount}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0F766E]/10 dark:bg-[#0EA5E9]/15 text-[#0F766E] dark:text-[#0EA5E9]">
            <Train className="w-5 h-5" />
          </div>
        </div>

        {/* Assigned Trains */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
              Assigned Tracks
            </p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono tabular-nums">
              {assignedCount}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Waiting Queue */}
        <div
          onClick={() => onNavigateToView('waiting')}
          className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-400 dark:hover:border-amber-500/50 transition-all group"
        >
          <div>
            <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider flex items-center gap-1">
              <span>Waiting Buffer</span>
              <ArrowRight className="w-3 h-3 text-amber-500 group-hover:translate-x-0.5 transition-transform" />
            </p>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5 font-mono tabular-nums">
              {waitingCount}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Delayed Trains */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
              Delayed Fleet
            </p>
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-0.5 font-mono tabular-nums">
              {delayedCount}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Grid: Left Table & Right Priority Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Trains Table */}
        <div className="xl:col-span-2 space-y-4">
          {/* Search, Filter & Action Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8B949E] absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Search train by name or number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] focus:ring-1 focus:ring-[#0F766E] dark:focus:ring-[#0EA5E9] rounded-lg pl-9 pr-3.5 py-1.5 text-xs text-[#111827] dark:text-[#F0F4F8] placeholder-gray-400 transition-all outline-none"
              />
            </div>

            {/* Priority Filters */}
            <div className="flex items-center gap-1 shrink-0 bg-[#F6F7F9] dark:bg-[#0E1116] p-1 rounded-lg border border-[#E2E6EC] dark:border-[#262E3A] overflow-x-auto">
              {['ALL', '1', '2', '3'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`flex-1 sm:flex-initial px-2.5 py-1.5 sm:py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
                    priorityFilter === p
                      ? 'bg-[#0F766E] dark:bg-[#0EA5E9] text-white shadow-xs'
                      : 'text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8]'
                  }`}
                >
                  {p === 'ALL' ? 'All Classes' : `P${p}`}
                </button>
              ))}
            </div>

            {/* Quick Add Button */}
            <button
              onClick={onOpenAddModal}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#0EA5E9] dark:hover:bg-[#0284C7] text-white text-xs font-bold transition-all shadow-sm shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add Service</span>
            </button>
          </div>

          {/* Mobile Card List (< md) */}
          <div className="md:hidden space-y-3">
            {filteredTrains.length === 0 ? (
              <div className="rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] py-10 px-4 text-center text-[#8B949E]">
                <Train className="w-7 h-7 mx-auto mb-2 opacity-40" />
                <p className="text-xs font-semibold text-[#111827] dark:text-[#F0F4F8]">No matching train services</p>
                <p className="text-[11px] mt-0.5 text-[#525C6B] dark:text-[#8B949E]">
                  Adjust filter criteria or register a new train.
                </p>
              </div>
            ) : (
              filteredTrains.map((train) => (
                <div
                  key={train.trainNumber}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6] bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 px-2 py-0.5 rounded text-[11px]">
                          #{train.trainNumber}
                        </span>
                        <span className="font-bold text-sm text-[#111827] dark:text-[#F0F4F8] truncate">
                          {train.trainName}
                        </span>
                      </div>
                    </div>
                    {train.delayed ? (
                      <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                        Delayed
                      </span>
                    ) : (
                      <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        On Time
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] text-xs">
                    <div>
                      <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] block uppercase">Arrival</span>
                      <span className="font-mono tabular-nums font-bold text-[#111827] dark:text-[#F0F4F8]">{train.arrivalTime}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] block uppercase">Departure</span>
                      <span className="font-mono tabular-nums font-bold text-[#111827] dark:text-[#F0F4F8]">{train.departureTime}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] block uppercase">Track</span>
                      {train.platform > 0 ? (
                        <span className="font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6]">Track {train.platform}</span>
                      ) : (
                        <span className="font-bold text-amber-700 dark:text-amber-400">In Queue</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {getPriorityBadge(train.priority)}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        onClick={() => onOpenDelayModal(train)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F6F7F9] active:bg-[#ECEEF2] dark:bg-[#0E1116] dark:active:bg-[#1F2633] text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800/60 font-semibold text-xs flex items-center gap-1"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Delay</span>
                      </button>
                      <button
                        onClick={() => onRescheduleTrain(train.trainNumber)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F6F7F9] active:bg-[#ECEEF2] dark:bg-[#0E1116] dark:active:bg-[#1F2633] text-[#111827] dark:text-[#F0F4F8] border border-[#E2E6EC] dark:border-[#262E3A] font-semibold text-xs flex items-center gap-1"
                      >
                        <RotateCw className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
                        <span>Reallocate</span>
                      </button>
                      {onOpenEditModal && (
                        <button
                          onClick={() => onOpenEditModal(train)}
                          className="p-1.5 rounded-lg bg-[#F6F7F9] active:bg-[#ECEEF2] dark:bg-[#0E1116] dark:active:bg-[#1F2633] text-[#525C6B] dark:text-[#8B949E] border border-[#E2E6EC] dark:border-[#262E3A]"
                          title="Edit train"
                          aria-label={`Edit train ${train.trainNumber}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDeleteTrain && (
                        <button
                          onClick={() => onDeleteTrain(train.trainNumber)}
                          className="p-1.5 rounded-lg bg-[#F6F7F9] active:bg-[#ECEEF2] dark:bg-[#0E1116] dark:active:bg-[#1F2633] text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60"
                          title="Delete train"
                          aria-label={`Delete train ${train.trainNumber}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Trains Table */}
          <div className="hidden md:block rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm overflow-hidden transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E6EC] dark:border-[#262E3A] bg-[#F6F7F9]/80 dark:bg-[#0E1116]/80 text-[#525C6B] dark:text-[#8B949E] font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-3">Arrival</th>
                    <th className="py-3 px-3">Departure</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3">Track</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC]/60 dark:divide-[#262E3A]/60">
                  {filteredTrains.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#8B949E]">
                        <Train className="w-7 h-7 mx-auto mb-2 opacity-40" />
                        <p className="font-semibold text-[#111827] dark:text-[#F0F4F8]">No matching train services</p>
                        <p className="text-[11px] mt-0.5 text-[#525C6B] dark:text-[#8B949E]">
                          Adjust filter criteria or register a new train.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredTrains.map((train) => (
                      <tr
                        key={train.trainNumber}
                        className="hover:bg-[#F6F7F9] dark:hover:bg-[#1F2633] transition-colors group"
                      >
                        {/* Train Info */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6] bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 px-2 py-0.5 rounded text-[11px]">
                              #{train.trainNumber}
                            </span>
                            <span className="font-semibold text-[#111827] dark:text-[#F0F4F8]">
                              {train.trainName}
                            </span>
                          </div>
                        </td>

                        {/* Arrival */}
                        <td className="py-3 px-3 font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E] font-medium">
                          {train.arrivalTime}
                        </td>

                        {/* Departure */}
                        <td className="py-3 px-3 font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E] font-medium">
                          {train.departureTime}
                        </td>

                        {/* Priority */}
                        <td className="py-3 px-3">{getPriorityBadge(train.priority)}</td>

                        {/* Platform */}
                        <td className="py-3 px-3">
                          {train.platform > 0 ? (
                            <span className="whitespace-nowrap px-2.5 py-0.5 rounded-md text-xs font-mono tabular-nums font-bold bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6] border border-[#0F766E]/20 dark:border-[#14B8A6]/30">
                              Track {train.platform}
                            </span>
                          ) : (
                            <span className="whitespace-nowrap px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
                              In Queue
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-3">
                          {train.delayed ? (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                              Delayed
                            </span>
                          ) : (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              On Time
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Delay Train Button */}
                            <button
                              onClick={() => onOpenDelayModal(train)}
                              className="px-2.5 py-1 rounded-md bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800/60 font-semibold text-[11px] transition-all flex items-center gap-1"
                              title="Report service delay"
                            >
                              <Clock className="w-3 h-3" />
                              <span>Delay</span>
                            </button>

                            {/* Reschedule Button */}
                            <button
                              onClick={() => onRescheduleTrain(train.trainNumber)}
                              className="px-2.5 py-1 rounded-md bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] border border-[#E2E6EC] dark:border-[#262E3A] font-semibold text-[11px] transition-all flex items-center gap-1"
                              title="Reallocate to least loaded track"
                            >
                              <RotateCw className="w-3 h-3 text-[#0F766E] dark:text-[#14B8A6]" />
                              <span>Reallocate</span>
                            </button>

                            {/* Edit Button */}
                            {onOpenEditModal && (
                              <button
                                onClick={() => onOpenEditModal(train)}
                                className="p-1.5 rounded-md bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] border border-[#E2E6EC] dark:border-[#262E3A] transition-all"
                                title="Edit train details"
                                aria-label={`Edit train ${train.trainNumber}`}
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            )}

                            {/* Delete Button */}
                            {onDeleteTrain && (
                              <button
                                onClick={() => onDeleteTrain(train.trainNumber)}
                                className="p-1.5 rounded-md bg-[#F6F7F9] hover:bg-rose-50 dark:bg-[#0E1116] dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 transition-all"
                                title="Delete train"
                                aria-label={`Delete train ${train.trainNumber}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (1 span): Priority Queue Ordering Panel */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A]">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                    Priority Queue Matrix
                  </h3>
                  <p className="text-[10px] text-[#525C6B] dark:text-[#8B949E]">
                    Ordered by Priority (1→3), then Arrival
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6] bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 px-2 py-0.5 rounded border border-[#0F766E]/20 dark:border-[#14B8A6]/30">
                {priorityQueueList.length}
              </span>
            </div>

            {/* List */}
            <div className="mt-3 space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {priorityQueueList.length === 0 ? (
                <p className="text-xs text-[#8B949E] text-center py-8">
                  No trains in priority queue.
                </p>
              ) : (
                priorityQueueList.map((t, index) => (
                  <div
                    key={t.trainNumber}
                    className="p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] hover:border-[#0F766E]/40 dark:hover:border-[#14B8A6]/40 transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] text-[#525C6B] dark:text-[#8B949E] font-mono text-[10px] font-bold tabular-nums flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] truncate">
                            {t.trainName}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                            #{t.trainNumber}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E] mt-0.5">
                          {t.arrivalTime} - {t.departureTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {getPriorityBadge(t.priority)}
                      {t.platform > 0 ? (
                        <span className="text-[10px] font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E]">
                          Track {t.platform}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                          Queued
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
