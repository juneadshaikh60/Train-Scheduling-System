import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Clock,
  Radio,
  Train,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function StationView({ trains, numberOfPlatforms, theme }) {
  // Mode: 'realtime' or 'simulation'
  const [mode, setMode] = useState('simulation');

  // Simulation time in minutes from 00:00 (0 to 1439)
  // Default to 08:15 (495 minutes) so trains are immediately visible arriving
  const [simMinutes, setSimMinutes] = useState(495);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(10); // 1x, 10x, 60x

  // Real-time wall clock minutes
  const [realClockMinutes, setRealClockMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  // Ticker for real-time mode
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setRealClockMinutes(d.getHours() * 60 + d.getMinutes());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Ticker for simulation mode
  useEffect(() => {
    if (mode !== 'simulation' || !isPlaying) return;

    // Advance simulation time every 1000ms by speedMultiplier minutes
    const interval = setInterval(() => {
      setSimMinutes((prev) => (prev + speedMultiplier) % (24 * 60));
    }, 1000);

    return () => clearInterval(interval);
  }, [mode, isPlaying, speedMultiplier]);

  // Active clock minutes based on mode
  const currentMinutes = mode === 'realtime' ? realClockMinutes : simMinutes;

  // Format minutes into HH:MM
  const formatTime = (totalMinutes) => {
    let m = Math.floor(totalMinutes) % (24 * 60);
    if (m < 0) m += 24 * 60;
    const hour = Math.floor(m / 60).toString().padStart(2, '0');
    const min = (m % 60).toString().padStart(2, '0');
    return `${hour}:${min}`;
  };

  const displayClock = formatTime(currentMinutes);

  // Jump to actual real time
  const handleResetToRealTime = () => {
    const d = new Date();
    setSimMinutes(d.getHours() * 60 + d.getMinutes());
  };

  // Find trains currently on each platform
  const platformOccupancy = useMemo(() => {
    const occupancy = {};
    for (let p = 1; p <= numberOfPlatforms; p++) {
      occupancy[p] = null;
    }

    trains.forEach((t) => {
      if (
        t.platform > 0 &&
        t.platform <= numberOfPlatforms &&
        currentMinutes >= t.arrivalMinutes &&
        currentMinutes <= t.departureMinutes
      ) {
        occupancy[t.platform] = t;
      }
    });

    return occupancy;
  }, [trains, numberOfPlatforms, currentMinutes]);

  // Upcoming arrivals: trains arriving within next 30 minutes of current station clock
  const upcomingArrivals = useMemo(() => {
    return trains
      .filter((t) => {
        const diff = t.arrivalMinutes - currentMinutes;
        return diff > 0 && diff <= 30;
      })
      .sort((a, b) => a.arrivalMinutes - b.arrivalMinutes);
  }, [trains, currentMinutes]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      {/* Simulation Master Controller Card */}
      <div className="p-5 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5">
          {/* Large Digital Clock */}
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
              <Radio className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
                  Station Master Clock
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    mode === 'simulation'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60'
                  }`}
                >
                  {mode === 'simulation' ? 'Simulation' : 'Wall Clock'}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl md:text-5xl font-mono tabular-nums font-bold text-[#111827] dark:text-[#F0F4F8] tracking-tight flex items-baseline gap-2 mt-0.5">
                <span className="text-amber-600 dark:text-amber-400">{displayClock}</span>
                <span className="text-xs font-sans text-[#525C6B] dark:text-[#8B949E] font-medium uppercase tracking-normal">
                  24H Track Time
                </span>
              </div>
            </div>
          </div>

          {/* Mode Switch & Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mode Toggle */}
            <div className="flex items-center bg-[#F6F7F9] dark:bg-[#0E1116] p-1 rounded-lg border border-[#E2E6EC] dark:border-[#262E3A]">
              <button
                onClick={() => setMode('realtime')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  mode === 'realtime'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8]'
                }`}
              >
                Wall Clock
              </button>
              <button
                onClick={() => setMode('simulation')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  mode === 'simulation'
                    ? 'bg-[#0F766E] dark:bg-[#0EA5E9] text-white shadow-xs'
                    : 'text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8]'
                }`}
              >
                Simulation
              </button>
            </div>

            {mode === 'simulation' && (
              <>
                {/* Play / Pause */}
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`p-2 rounded-lg border font-semibold text-xs transition-all flex items-center gap-1.5 ${
                    isPlaying
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                  }`}
                  title={isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                {/* Speed Multiplier */}
                <div className="flex items-center bg-[#F6F7F9] dark:bg-[#0E1116] p-1 rounded-lg border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-mono tabular-nums font-bold">
                  {[1, 10, 60].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpeedMultiplier(s)}
                      className={`px-2 py-1 rounded-md transition-all ${
                        speedMultiplier === s
                          ? 'bg-[#0F766E] dark:bg-[#0EA5E9] text-white'
                          : 'text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8]'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>

                {/* Reset to Real Time */}
                <button
                  onClick={handleResetToRealTime}
                  className="p-2 rounded-lg bg-[#F6F7F9] hover:bg-[#ECEEF2] dark:bg-[#0E1116] dark:hover:bg-[#1F2633] text-[#525C6B] hover:text-[#111827] dark:text-[#8B949E] dark:hover:text-[#F0F4F8] border border-[#E2E6EC] dark:border-[#262E3A] text-xs font-semibold transition-all"
                  title="Reset scrubber to current wall-clock time"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Time Scrubber Slider (Simulation Mode) */}
        {mode === 'simulation' && (
          <div className="mt-4 pt-3 border-t border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="flex items-center justify-between text-xs text-[#525C6B] dark:text-[#8B949E] mb-1 font-mono tabular-nums">
              <span>00:00 (Midnight)</span>
              <span className="text-[#0F766E] dark:text-[#14B8A6] font-bold">
                Time Scrubber: {formatTime(simMinutes)}
              </span>
              <span>23:59 (End of Day)</span>
            </div>
            <input
              type="range"
              min="0"
              max="1439"
              value={simMinutes}
              onChange={(e) => setSimMinutes(parseInt(e.target.value, 10))}
              className="w-full accent-[#0F766E] dark:accent-[#0EA5E9] cursor-pointer h-2 bg-[#E2E6EC] dark:bg-[#0E1116] rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Main Grid: Platforms Live Tracks & Upcoming Arrivals */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left Tracks Column (3 spans) */}
        <div className="xl:col-span-3 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <Train className="w-4 h-4 text-[#0F766E] dark:text-[#14B8A6]" />
              <h3 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                Live Platform Tracks ({numberOfPlatforms} Operational)
              </h3>
            </div>
            <span className="text-xs text-[#525C6B] dark:text-[#8B949E]">
              Track positions advance automatically with station time
            </span>
          </div>

          {/* Dynamic Platform Tracks Rendering */}
          <div className="space-y-4">
            {Array.from({ length: numberOfPlatforms }, (_, i) => i + 1).map((pNum) => {
              const activeTrain = platformOccupancy[pNum];

              return (
                <div
                  key={pNum}
                  className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm relative overflow-hidden transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    {/* Platform Badge */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] text-[#0F766E] dark:text-[#14B8A6] font-mono tabular-nums font-bold text-sm flex items-center justify-center">
                        {pNum}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                          Platform Track {pNum}
                        </h4>
                        <p className="text-[10px] text-[#525C6B] dark:text-[#8B949E]">
                          Standard Gauge Mainline
                        </p>
                      </div>
                    </div>

                    {/* Platform Status Chip */}
                    <div>
                      {activeTrain ? (
                        <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                          OCCUPIED / AT PLATFORM
                        </span>
                      ) : (
                        <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          TRACK AVAILABLE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Physical Rail Track Visualization */}
                  <div className="min-h-[5rem] py-2.5 railway-track rounded-lg flex items-center px-2.5 sm:px-4 relative overflow-hidden">
                    <AnimatePresence mode="wait">
                      {activeTrain ? (
                        <motion.div
                          key={activeTrain.trainNumber}
                          initial={{ x: -250, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          exit={{ x: 300, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                          className="w-full max-w-lg bg-white dark:bg-[#0E1116] border border-[#0F766E]/40 dark:border-[#14B8A6]/40 rounded-lg p-2.5 sm:p-3 shadow-md flex items-center justify-between gap-2.5 sm:gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6] shrink-0">
                              <Train className="w-5 h-5" />
                            </div>
                            <div className="truncate">
                              <div className="flex items-center gap-2">
                                <span className="font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6] text-xs">
                                  #{activeTrain.trainNumber}
                                </span>
                                <span className="font-bold text-[#111827] dark:text-[#F0F4F8] text-xs truncate">
                                  {activeTrain.trainName}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E] mt-0.5">
                                Arrived: {activeTrain.arrivalTime} • Departs: {activeTrain.departureTime}
                              </div>
                            </div>
                          </div>

                          {/* Countdown to departure */}
                          <div className="text-right shrink-0">
                            <span className="text-[10px] text-[#525C6B] dark:text-[#8B949E] uppercase font-medium block">
                              Departing in
                            </span>
                            <span className="text-xs font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
                              {Math.max(0, activeTrain.departureMinutes - currentMinutes)} min
                            </span>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="w-full flex items-center justify-center text-xs text-[#525C6B] dark:text-[#8B949E] font-mono italic"
                        >
                          — Track Clear • Signal Green —
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (1 span): Upcoming Arrivals Ticker */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] shadow-sm transition-colors">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#262E3A]">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] uppercase tracking-wider">
                    Next 30 Min Feed
                  </h3>
                  <p className="text-[10px] text-[#525C6B] dark:text-[#8B949E]">Station Line Inbound</p>
                </div>
              </div>
              <span className="text-[11px] font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6] bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 px-2 py-0.5 rounded border border-[#0F766E]/20 dark:border-[#14B8A6]/30">
                {upcomingArrivals.length}
              </span>
            </div>

            <div className="mt-3 space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {upcomingArrivals.length === 0 ? (
                <div className="text-center py-10 text-[#8B949E]">
                  <CheckCircle className="w-6 h-6 mx-auto mb-2 text-emerald-600 dark:text-emerald-400 opacity-60" />
                  <p className="text-xs font-semibold text-[#111827] dark:text-[#F0F4F8]">No arrivals in 30 min</p>
                  <p className="text-[10px] mt-0.5 text-[#525C6B] dark:text-[#8B949E]">
                    Adjust simulation clock to test arriving trains.
                  </p>
                </div>
              ) : (
                upcomingArrivals.map((t) => {
                  const minutesUntil = t.arrivalMinutes - currentMinutes;
                  return (
                    <div
                      key={t.trainNumber}
                      className="p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] hover:border-[#0F766E]/40 dark:hover:border-[#14B8A6]/40 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono tabular-nums font-bold text-[#0F766E] dark:text-[#14B8A6]">
                            #{t.trainNumber}
                          </span>
                          <span className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] truncate">
                            {t.trainName}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-[#525C6B] dark:text-[#8B949E] mt-0.5">
                          ETA {t.arrivalTime} • Track {t.platform > 0 ? t.platform : 'Queue'}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2 py-0.5 rounded">
                          in {minutesUntil}m
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
