import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, AlertCircle, Train, Clock, Tag, Save } from 'lucide-react';

export default function AddTrainModal({
  isOpen,
  onClose,
  onAddTrain,
  onEditTrain,
  editingTrain = null,
  theme
}) {
  const isEditMode = Boolean(editingTrain);
  const [formData, setFormData] = useState({
    trainNumber: '',
    trainName: '',
    arrivalTime: '',
    departureTime: '',
    priority: '2'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTrain) {
      setFormData({
        trainNumber: String(editingTrain.trainNumber),
        trainName: editingTrain.trainName || '',
        arrivalTime: editingTrain.arrivalTime || '',
        departureTime: editingTrain.departureTime || '',
        priority: String(editingTrain.priority || 2)
      });
    } else {
      setFormData({
        trainNumber: '',
        trainName: '',
        arrivalTime: '',
        departureTime: '',
        priority: '2'
      });
    }
  }, [isOpen, editingTrain]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const tNum = parseInt(formData.trainNumber, 10);
    if (!tNum || tNum <= 0) {
      setError('Train number must be a positive integer.');
      return;
    }
    if (!formData.trainName.trim()) {
      setError('Train name is required.');
      return;
    }
    if (!formData.arrivalTime || !formData.departureTime) {
      setError('Both arrival and departure times are required.');
      return;
    }
    if (formData.departureTime <= formData.arrivalTime) {
      setError('Departure time must be strictly after arrival time.');
      return;
    }

    setSubmitting(true);
    let success = false;
    if (isEditMode && onEditTrain) {
      success = await onEditTrain(editingTrain.trainNumber, {
        trainName: formData.trainName.trim(),
        arrivalTime: formData.arrivalTime,
        departureTime: formData.departureTime,
        priority: parseInt(formData.priority, 10)
      });
    } else {
      success = await onAddTrain({
        trainNumber: tNum,
        trainName: formData.trainName.trim(),
        arrivalTime: formData.arrivalTime,
        departureTime: formData.departureTime,
        priority: parseInt(formData.priority, 10)
      });
    }
    setSubmitting(false);

    if (success) {
      setFormData({
        trainNumber: '',
        trainName: '',
        arrivalTime: '',
        departureTime: '',
        priority: '2'
      });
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
          className="relative bg-white dark:bg-[#161B22] border border-[#E2E6EC] dark:border-[#262E3A] rounded-xl w-full max-w-lg max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl z-10 transition-colors"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E6EC] dark:border-[#262E3A]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#14B8A6]">
                <Train className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111827] dark:text-[#F0F4F8] tracking-tight">
                  {isEditMode ? `Edit Train #${editingTrain.trainNumber}` : 'Schedule New Train Service'}
                </h3>
                <p className="text-xs text-[#525C6B] dark:text-[#8B949E]">
                  {isEditMode
                    ? 'Update train schedule, name, or priority class'
                    : 'Register train into database and dispatch pool'}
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-1.5">
                  Train Number *
                </label>
                <input
                  type="number"
                  name="trainNumber"
                  value={formData.trainNumber}
                  onChange={handleChange}
                  placeholder="e.g. 12002"
                  disabled={isEditMode}
                  className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] focus:ring-1 focus:ring-[#0F766E] dark:focus:ring-[#0EA5E9] rounded-lg px-3.5 py-2 text-xs font-mono tabular-nums text-[#111827] dark:text-[#F0F4F8] placeholder-gray-400 transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-1.5">
                  Train Name *
                </label>
                <input
                  type="text"
                  name="trainName"
                  value={formData.trainName}
                  onChange={handleChange}
                  placeholder="e.g. Eurostar InterCity"
                  className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] focus:ring-1 focus:ring-[#0F766E] dark:focus:ring-[#0EA5E9] rounded-lg px-3.5 py-2 text-xs text-[#111827] dark:text-[#F0F4F8] placeholder-gray-400 transition-all outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
                  Arrival Time (24h) *
                </label>
                <input
                  type="time"
                  name="arrivalTime"
                  value={formData.arrivalTime}
                  onChange={handleChange}
                  className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] focus:ring-1 focus:ring-[#0F766E] dark:focus:ring-[#0EA5E9] rounded-lg px-3.5 py-2 text-xs font-mono tabular-nums text-[#111827] dark:text-[#F0F4F8] transition-all outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0369A1] dark:text-[#0EA5E9]" />
                  Departure Time (24h) *
                </label>
                <input
                  type="time"
                  name="departureTime"
                  value={formData.departureTime}
                  onChange={handleChange}
                  className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] focus:ring-1 focus:ring-[#0F766E] dark:focus:ring-[#0EA5E9] rounded-lg px-3.5 py-2 text-xs font-mono tabular-nums text-[#111827] dark:text-[#F0F4F8] transition-all outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#525C6B] dark:text-[#8B949E] mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Priority Class *
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full bg-[#F6F7F9] dark:bg-[#0E1116] border border-[#E2E6EC] dark:border-[#262E3A] focus:border-[#0F766E] dark:focus:border-[#0EA5E9] focus:ring-1 focus:ring-[#0F766E] dark:focus:ring-[#0EA5E9] rounded-lg px-3.5 py-2 text-xs text-[#111827] dark:text-[#F0F4F8] transition-all outline-none cursor-pointer"
              >
                <option value="1">Priority 1 — High (Express / High-Speed InterCity)</option>
                <option value="2">Priority 2 — Medium (Regional & Commuter)</option>
                <option value="3">Priority 3 — Normal (Local Freight & Empty Coaching)</option>
              </select>
            </div>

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
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#0EA5E9] dark:hover:bg-[#0284C7] text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
              >
                {isEditMode ? (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{submitting ? 'Registering...' : 'Add Train Service'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
