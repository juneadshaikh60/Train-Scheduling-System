import React, { useState } from 'react';
import { Clock, AlertTriangle, CheckCircle, RefreshCw, AlertCircle, ArrowUpRight, ShieldAlert } from 'lucide-react';

export default function TrainDashboard({ trains, loading, onRefresh, apiUrl, onTrainUpdated }) {
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [delayMinutes, setDelayMinutes] = useState(15);
  const [delayLoading, setDelayLoading] = useState(false);
  const [delayError, setDelayError] = useState(null);

  const handleApplyDelay = async (e) => {
    e.preventDefault();
    if (!selectedTrain) return;

    setDelayLoading(true);
    setDelayError(null);

    try {
      const res = await fetch(`${apiUrl}/api/trains/${selectedTrain.trainNumber}/delay`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delayMinutes: parseInt(delayMinutes, 10) })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delay train');
      }

      setSelectedTrain(null);
      if (onTrainUpdated) onTrainUpdated();
    } catch (err) {
      setDelayError(err.message);
    } finally {
      setDelayLoading(false);
    }
  };

  const getPriorityBadge = (prio) => {
    switch (prio) {
      case 1:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-400 border border-red-500/40">1 - High</span>;
      case 2:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-950 text-purple-400 border border-purple-500/40">2 - Medium</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-800 text-gray-300 border border-gray-700">3 - Normal</span>;
    }
  };

  const getStatusBadge = (delayed) => {
    if (delayed) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-red-950 text-red-400 border border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]">
          <AlertCircle className="w-3.5 h-3.5 animate-pulse" /> DELAYED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-950 text-emerald-400 border border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
        <CheckCircle className="w-3.5 h-3.5" /> ON TIME
      </span>
    );
  };

  const getPlatformBadge = (platform) => {
    if (platform === 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-950 text-amber-400 border border-amber-500/50">
          Waiting Queue
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
        Platform {platform}
      </span>
    );
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-800 gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-wide text-white flex items-center gap-2">
            Train Fleet Overview
            <span className="text-xs px-2.5 py-0.5 bg-gray-800 text-cyan-400 rounded-full font-mono border border-gray-700">
              {trains.length} Active
            </span>
          </h2>
          <p className="text-xs text-gray-400">Live operational timetable and delay status</p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white bg-gray-950 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 py-2 px-3 rounded-lg transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {trains.length === 0 ? (
        <div className="py-12 text-center text-gray-500">
          <Clock className="w-12 h-12 mx-auto mb-3 text-gray-700" />
          <p className="text-sm">No trains registered in database.</p>
          <p className="text-xs text-gray-600 mt-1">Use the Add Train form above to create your first train service.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 uppercase text-xs tracking-wider font-semibold bg-gray-950/60">
                <th className="py-3 px-4">Train No.</th>
                <th className="py-3 px-4">Service Name</th>
                <th className="py-3 px-4">Arrival</th>
                <th className="py-3 px-4">Departure</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {trains.map((train) => (
                <tr key={train.trainNumber} className="hover:bg-gray-800/40 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                    #{train.trainNumber}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {train.trainName}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400 font-bold">
                    {train.arrivalTime}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-amber-400 font-bold">
                    {train.departureTime}
                  </td>
                  <td className="py-3.5 px-4">
                    {getPriorityBadge(train.priority)}
                  </td>
                  <td className="py-3.5 px-4">
                    {getPlatformBadge(train.platform)}
                  </td>
                  <td className="py-3.5 px-4">
                    {getStatusBadge(train.delayed)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedTrain(train);
                        setDelayError(null);
                      }}
                      className="text-xs bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 font-semibold py-1.5 px-3 rounded-md transition duration-150 inline-flex items-center gap-1 shadow-sm"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      <span>Delay</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delay Modal Dialog */}
      {selectedTrain && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center space-x-3 mb-4 text-red-400 pb-3 border-b border-gray-800">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="font-bold text-lg text-white">Report Service Delay</h3>
                <p className="text-xs text-gray-400">Train #{selectedTrain.trainNumber} - {selectedTrain.trainName}</p>
              </div>
            </div>

            {delayError && (
              <div className="mb-4 p-3 bg-red-950 border border-red-500 rounded text-red-300 text-xs">
                {delayError}
              </div>
            )}

            <form onSubmit={handleApplyDelay} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Delay Offset (Minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={delayMinutes}
                  onChange={(e) => setDelayMinutes(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3.5 py-2 text-white outline-none font-mono"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Current: {selectedTrain.arrivalTime} → {selectedTrain.departureTime}
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setSelectedTrain(null)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-semibold rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={delayLoading}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-bold rounded-lg transition disabled:opacity-50 shadow-lg shadow-red-950/60"
                >
                  {delayLoading ? 'Applying...' : 'Apply Delay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
