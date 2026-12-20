import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  Printer,
  FileSpreadsheet,
  Clock,
  Train
} from 'lucide-react';

export default function TimetableBoard({ trains, theme }) {
  // Sort chronologically by arrivalMinutes
  const sortedTrains = useMemo(() => {
    return [...trains].sort((a, b) => a.arrivalMinutes - b.arrivalMinutes);
  }, [trains]);

  // Export timetable to CSV
  const handleExportCSV = () => {
    const headers = [
      'Train Number',
      'Train Name',
      'Arrival Time',
      'Departure Time',
      'Priority',
      'Platform',
      'Status'
    ];

    const rows = sortedTrains.map((t) => [
      t.trainNumber,
      `"${t.trainName.replace(/"/g, '""')}"`,
      t.arrivalTime,
      t.departureTime,
      t.priority === 1 ? 'High (P1)' : t.priority === 2 ? 'Medium (P2)' : 'Normal (P3)',
      t.platform > 0 ? `Platform ${t.platform}` : 'Waiting Queue',
      t.delayed ? 'Delayed' : 'On Time'
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `railway_timetable_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
              Terminal Departure Matrix
            </h3>
            <p className="text-xs text-[#525C6B] dark:text-[#8B949E]">
              High-Legibility Station Master Information Display
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-initial justify-center flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-semibold text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] transition-all shadow-xs"
            title="Download CSV spreadsheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-initial justify-center flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-semibold text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] transition-all shadow-xs"
            title="Print departure board"
          >
            <Printer className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#0EA5E9]" />
            <span>Print Board</span>
          </button>
        </div>
      </div>

      {/* Realistic European / Japanese Station Departure Board Housing */}
      <div className="rounded-xl station-board-bg p-3.5 sm:p-4 md:p-6 transition-colors">
        {/* Departure Board Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-3.5 border-b border-gray-800 mb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-mono text-sm md:text-base font-bold uppercase tracking-widest text-amber-400 led-amber">
              DEPARTURES & ARRIVALS MATRIX
            </span>
          </div>
          <div className="font-mono text-xs text-amber-400/80 tracking-widest uppercase">
            LIVE FEED • {new Date().toLocaleDateString()}
          </div>
        </div>

        {/* Mobile LED Cards (< sm) */}
        <div className="sm:hidden space-y-2.5 font-mono">
          {sortedTrains.length === 0 ? (
            <div className="py-10 text-center text-gray-500 text-xs">
              NO ACTIVE TRAIN MOVEMENTS SCHEDULED
            </div>
          ) : (
            sortedTrains.map((t) => (
              <div
                key={t.trainNumber}
                className="p-3 rounded-lg bg-white/[0.03] border border-gray-800 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-cyan-300 font-bold text-xs tabular-nums shrink-0">
                      #{t.trainNumber}
                    </span>
                    <span className="font-bold text-white text-xs uppercase tracking-wider truncate">
                      {t.trainName}
                    </span>
                  </div>
                  {t.delayed ? (
                    <span className="text-red-400 font-bold text-[10px] tracking-widest uppercase shrink-0">
                      DELAYED
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-bold text-[10px] tracking-widest uppercase shrink-0">
                      ON TIME
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-800/70">
                  <div className="text-amber-400 font-bold tabular-nums">
                    {t.arrivalTime} <span className="text-gray-500">→</span> {t.departureTime}
                  </div>
                  {t.platform > 0 ? (
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/40 font-bold text-amber-400 text-[11px] tabular-nums">
                      TR {t.platform}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-400 text-[10px] font-bold">
                      STANDBY
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop / Tablet Board Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-amber-400/90 uppercase tracking-widest text-[11px]">
                <th className="py-2.5 px-3">Arrival</th>
                <th className="py-2.5 px-3">Service #</th>
                <th className="py-2.5 px-4">Destination & Train Name</th>
                <th className="py-2.5 px-3">Dwell</th>
                <th className="py-2.5 px-3">Dep Time</th>
                <th className="py-2.5 px-3 text-center">Track</th>
                <th className="py-2.5 px-4 text-right">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {sortedTrains.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500 font-mono">
                    NO ACTIVE TRAIN MOVEMENTS SCHEDULED
                  </td>
                </tr>
              ) : (
                sortedTrains.map((t) => (
                  <tr
                    key={t.trainNumber}
                    className="hover:bg-white/[0.03] transition-colors"
                  >
                    {/* Arrival Time */}
                    <td className="py-3 px-3 font-bold text-sm text-amber-400 tabular-nums">
                      {t.arrivalTime}
                    </td>

                    {/* Train # */}
                    <td className="py-3 px-3 text-cyan-300 font-bold tabular-nums">
                      {t.trainNumber}
                    </td>

                    {/* Train Name */}
                    <td className="py-3 px-4 font-bold text-white uppercase tracking-wider">
                      {t.trainName}
                    </td>

                    {/* Dwell time */}
                    <td className="py-3 px-3 text-gray-400 tabular-nums">
                      {t.departureMinutes - t.arrivalMinutes} MIN
                    </td>

                    {/* Dep Time */}
                    <td className="py-3 px-3 text-amber-300 tabular-nums font-semibold">
                      {t.departureTime}
                    </td>

                    {/* Platform */}
                    <td className="py-3 px-3 text-center">
                      {t.platform > 0 ? (
                        <span className="px-2.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/40 font-bold text-amber-400 text-xs tabular-nums">
                          TR {t.platform}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-400 text-[10px] font-bold">
                          STANDBY
                        </span>
                      )}
                    </td>

                    {/* Expected Status */}
                    <td className="py-3 px-4 text-right">
                      {t.delayed ? (
                        <span className="text-red-400 font-bold tracking-widest uppercase">
                          DELAYED
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-bold tracking-widest uppercase">
                          ON TIME
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
