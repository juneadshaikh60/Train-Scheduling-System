import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, X, Check } from 'lucide-react';

export default function DelayModal({ isOpen, onClose, train, onDelayTrain, theme }) {
  const [delayMinutes, setDelayMinutes] = useState(15);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !train) return null;

  const presetChips = [5, 10, 15, 30, 45, 60];

  // Helper to preview new time
  const previewTime = (baseMinutes, delay) => {
    let total = (baseMinutes + delay) % (24 * 60);
    if (total < 0) total += 24 * 60;
    const h = Math.floor(total / 60).toString().padStart(2, '0');
    const m = (total % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  };

  const newArrival = previewTime(train.arrivalMinutes, delayMinutes);
  const newDeparture = previewTime(train.departureMinutes, delayMinutes);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (delayMinutes <= 0) return;
    setSubmitting(true);
    const success = await onDelayTrain(train.trainNumber, delayMinutes);
    setSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className="relative bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] rounded-xl w-full max-w-md max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl z-10 transition-colors"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111827] dark:text-[#F0F4F8] tracking-tight">
                  Report Service Delay
                </h3>
                <p className="text-xs text-[#525C6B] dark:text-[#8B949E] font-mono tabular-nums">
                  #{train.trainNumber} • {train.trainName}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8] p-1 rounded-lg hover:bg-[#F1F3F5] dark:hover:bg-[#1F2633] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Quick preset chips */}
            <div>
              <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-2">
                Quick Select Delay (Minutes)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {presetChips.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDelayMinutes(mins)}
                    className={`py-1.5 px-2 text-xs font-mono font-bold tabular-nums rounded-lg border transition-all ${
                      delayMinutes === mins
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400 dark:border-amber-500 shadow-sm'
                        : 'bg-[#F6F7F9] dark:bg-[#0E1116] border-[#E2E6EC] dark:border-[#262E3A] text-[#525C6B] dark:text-[#8B949E] hover:border-gray-400'
                    }`}
                  >
                    +{mins}m
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Delay Input */}
            <div>
              <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-1.5">
                Or Custom Delay (Minutes)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="720"
                  value={delayMinutes}
                  onChange={(e) => setDelayMinutes(Math.max(1, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3.5 py-2 text-xs font-mono tabular-nums text-[#111827] dark:text-[#F0F4F8] transition-all outline-none"
                  required
                />
                <span className="absolute right-3.5 top-2 text-xs text-[#8B949E] font-medium">
                  minutes
                </span>
              </div>
            </div>

            {/* Time Comparison Preview Box */}
            <div className="p-3.5 rounded-lg bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] space-y-2">
              <div className="text-[11px] font-semibold text-[#525C6B] dark:text-[#8B949E] uppercase tracking-wider">
                Recalculated Timetable Slot
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#8B949E] block text-[11px]">Arrival</span>
                  <div className="flex items-center gap-1.5 mt-0.5 font-mono tabular-nums">
                    <span className="text-[#8B949E] line-through">{train.arrivalTime}</span>
                    <span className="text-[#8B949E]">→</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">{newArrival}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[#8B949E] block text-[11px]">Departure</span>
                  <div className="flex items-center gap-1.5 mt-0.5 font-mono tabular-nums">
                    <span className="text-[#8B949E] line-through">{train.departureTime}</span>
                    <span className="text-[#8B949E]">→</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">{newDeparture}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#E2E6EC] dark:border-[#262E3A]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8] hover:bg-[#F1F3F5] dark:hover:bg-[#161B22] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{submitting ? 'Updating...' : `Apply +${delayMinutes}m Delay`}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
