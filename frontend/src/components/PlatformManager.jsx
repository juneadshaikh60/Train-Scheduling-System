import React, { useState } from 'react';
import { Play, Layers, Clock, AlertCircle, CheckCircle, Hourglass, Train as TrainIcon, Sparkles } from 'lucide-react';

export default function PlatformManager({ trains, onScheduleCompleted, apiUrl }) {
  const [scheduling, setScheduling] = useState(false);
  const [scheduleStatus, setScheduleStatus] = useState(null);
  const [platformCount, setPlatformCount] = useState(5);

  const handleRunSchedule = async () => {
    setScheduling(true);
    setScheduleStatus(null);

    try {
      const res = await fetch(`${apiUrl}/api/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numberOfPlatforms: platformCount })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Auto-scheduling failed');
      }

      setScheduleStatus({
        type: 'success',
        message: `Optimization complete! ${data.assignedTrains?.length || 0} trains assigned, ${data.waitingQueue?.length || 0} in waiting queue.`
      });

      if (onScheduleCompleted) {
        onScheduleCompleted();
      }
    } catch (err) {
      setScheduleStatus({
        type: 'error',
        message: err.message || 'Error communicating with scheduler service.'
      });
    } finally {
      setScheduling(false);
    }
  };

  // Group trains by platform (1 to 5)
  const platforms = [1, 2, 3, 4, 5];
  const platformOccupancy = {};
  platforms.forEach((p) => {
    platformOccupancy[p] = trains.filter((t) => t.platform === p);
  });

  // Waiting queue is platform === 0
  const waitingTrains = trains.filter((t) => t.platform === 0);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 mb-6 border-b border-gray-800 gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-wide text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            Platform Dispatcher & Track Allocation
          </h2>
          <p className="text-xs text-gray-400">
            Real-time multi-track assignment with conflict-prevention algorithm
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-xs bg-gray-950 border border-gray-800 rounded-lg px-3 py-1.5">
            <span className="text-gray-400 font-medium">Platforms:</span>
            <select
              value={platformCount}
              onChange={(e) => setPlatformCount(parseInt(e.target.value, 10))}
              className="bg-transparent text-cyan-400 font-bold outline-none cursor-pointer"
            >
              <option value="3" className="bg-gray-900 text-white">3 Platforms</option>
              <option value="4" className="bg-gray-900 text-white">4 Platforms</option>
              <option value="5" className="bg-gray-900 text-white">5 Platforms</option>
            </select>
          </div>

          <button
            onClick={handleRunSchedule}
            disabled={scheduling || trains.length === 0}
            className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-gray-950 font-black text-sm uppercase tracking-wider py-2.5 px-5 rounded-lg shadow-lg shadow-emerald-950/60 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Sparkles className={`w-4 h-4 ${scheduling ? 'animate-spin' : ''}`} />
            <span>{scheduling ? 'Scheduling...' : 'Run Auto-Schedule'}</span>
          </button>
        </div>
      </div>

      {scheduleStatus && (
        <div
          className={`mb-6 p-3.5 rounded-lg border text-xs font-semibold flex items-center space-x-2.5 ${
            scheduleStatus.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
              : 'bg-red-950/80 border-red-500 text-red-300'
          }`}
        >
          {scheduleStatus.type === 'success' ? (
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          )}
          <span>{scheduleStatus.message}</span>
        </div>
      )}

      {/* Grid of Platforms 1 through 5 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        {platforms.map((p) => {
          const assigned = platformOccupancy[p] || [];
          const isOccupied = assigned.length > 0;

          return (
            <div
              key={p}
              className={`rounded-xl border transition-all duration-200 overflow-hidden flex flex-col ${
                isOccupied
                  ? 'bg-gray-950 border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                  : 'bg-gray-950/50 border-gray-800/80'
              }`}
            >
              {/* Platform Header */}
              <div
                className={`py-2 px-3 border-b flex items-center justify-between text-xs font-bold ${
                  isOccupied
                    ? 'bg-cyan-950/60 border-cyan-800 text-cyan-300'
                    : 'bg-gray-900 border-gray-800 text-gray-400'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <TrainIcon className="w-3.5 h-3.5" />
                  <span>PLATFORM {p}</span>
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-mono ${
                    isOccupied ? 'bg-cyan-900/80 text-cyan-200' : 'bg-gray-800 text-gray-500'
                  }`}
                >
                  {isOccupied ? `${assigned.length} Train` : 'FREE'}
                </span>
              </div>

              {/* Platform Body */}
              <div className="p-3 flex-1 flex flex-col justify-start space-y-2.5">
                {isOccupied ? (
                  assigned.map((t) => (
                    <div
                      key={t.trainNumber}
                      className="p-3 bg-gray-900/90 border border-gray-800 rounded-lg space-y-2 hover:border-gray-700 transition"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-mono text-cyan-400 font-extrabold text-sm">
                            #{t.trainNumber}
                          </div>
                          <div className="text-xs text-white font-semibold line-clamp-1">
                            {t.trainName}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            t.delayed
                              ? 'bg-red-950 text-red-400 border border-red-600/50'
                              : 'bg-emerald-950 text-emerald-400 border border-emerald-600/50'
                          }`}
                        >
                          {t.delayed ? 'DELAY' : 'ON TIME'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono bg-gray-950 p-2 rounded border border-gray-800/80 text-gray-300">
                        <span className="text-emerald-400 font-bold">{t.arrivalTime}</span>
                        <span className="text-gray-500">→</span>
                        <span className="text-amber-400 font-bold">{t.departureTime}</span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-800/60">
                        <span>Priority Level</span>
                        <span className="font-bold text-gray-200">
                          {t.priority === 1 ? 'High (VIP)' : t.priority === 2 ? 'Medium' : 'Normal'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-gray-600 text-xs">
                    <div className="w-2 h-2 rounded-full bg-emerald-500/50 mx-auto mb-2 animate-ping" />
                    Track Ready & Available
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Waiting Queue Section */}
      <div className="border border-amber-500/30 bg-amber-950/20 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-amber-500/20">
          <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
            <Hourglass className="w-4 h-4 animate-spin" />
            <span>Waiting Queue (Unassigned / Platform Conflict Resolution)</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-amber-950 text-amber-300 border border-amber-500/40">
            {waitingTrains.length} Pending
          </span>
        </div>

        {waitingTrains.length === 0 ? (
          <p className="text-xs text-gray-400 py-3 italic">
            ✓ No trains in waiting queue. All active fleet assignments satisfied without platform collision.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {waitingTrains.map((t, idx) => (
              <div
                key={t.trainNumber}
                className="bg-gray-950 border border-amber-500/40 rounded-lg p-3 text-xs space-y-1.5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-amber-400 font-mono font-bold">
                    Queue #{idx + 1}
                  </span>
                  <span className="text-cyan-400 font-mono font-black">
                    #{t.trainNumber}
                  </span>
                </div>
                <div className="font-semibold text-white truncate">{t.trainName}</div>
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-300 bg-gray-900 p-1.5 rounded">
                  <span>Arr: {t.arrivalTime}</span>
                  <span>Dep: {t.departureTime}</span>
                </div>
                <div className="text-[10px] text-gray-400 flex items-center justify-between pt-1">
                  <span>Priority: {t.priority}</span>
                  <span className="text-amber-300 font-bold">Waiting for Platform</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
