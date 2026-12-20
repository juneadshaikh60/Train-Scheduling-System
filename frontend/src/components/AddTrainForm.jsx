import React, { useState } from 'react';
import { PlusCircle, AlertCircle, CheckCircle2, Clock, Train as TrainIcon, Hash, Tag, Award } from 'lucide-react';

export default function AddTrainForm({ onTrainAdded, apiUrl }) {
  const [trainNumber, setTrainNumber] = useState('');
  const [trainName, setTrainName] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [priority, setPriority] = useState('3');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const num = parseInt(trainNumber, 10);
    const prio = parseInt(priority, 10);

    if (isNaN(num) || num <= 0) {
      setError('Please provide a valid positive Train Number.');
      return;
    }

    if (!trainName.trim()) {
      setError('Train Name cannot be empty.');
      return;
    }

    if (!arrivalTime || !departureTime) {
      setError('Both Arrival and Departure times are required.');
      return;
    }

    if (departureTime <= arrivalTime) {
      setError('Departure time must be strictly after Arrival time.');
      return;
    }

    const payload = {
      trainNumber: num,
      trainName: trainName.trim(),
      arrivalTime: arrivalTime,
      departureTime: departureTime,
      priority: prio
    };

    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/trains`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      setSuccess(`Train ${payload.trainNumber} (${payload.trainName}) successfully added!`);
      // Reset form
      setTrainNumber('');
      setTrainName('');
      setArrivalTime('');
      setDepartureTime('');
      setPriority('3');

      if (onTrainAdded) {
        onTrainAdded();
      }
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center space-x-3 mb-6 pb-3 border-b border-gray-800">
        <div className="p-2 bg-cyan-950 border border-cyan-500/30 rounded-lg text-cyan-400">
          <TrainIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-wide text-white">Add New Train</h2>
          <p className="text-xs text-gray-400">Register incoming service to the dispatch grid</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-950/80 border border-red-500/50 rounded-lg flex items-start space-x-3 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-lg flex items-start space-x-3 text-emerald-200 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Train Number */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-cyan-400" /> Train Number
            </label>
            <input
              type="number"
              placeholder="e.g. 101"
              value={trainNumber}
              onChange={(e) => setTrainNumber(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-3.5 py-2.5 text-white placeholder-gray-600 outline-none transition"
              required
            />
          </div>

          {/* Train Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-cyan-400" /> Train Name
            </label>
            <input
              type="text"
              placeholder="e.g. Rajdhani Superfast"
              value={trainName}
              onChange={(e) => setTrainName(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-3.5 py-2.5 text-white placeholder-gray-600 outline-none transition"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Arrival Time */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> Arrival Time
            </label>
            <input
              type="time"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3.5 py-2.5 text-white outline-none transition"
              required
            />
          </div>

          {/* Departure Time */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> Departure Time
            </label>
            <input
              type="time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3.5 py-2.5 text-white outline-none transition"
              required
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-purple-400" /> Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg px-3.5 py-2.5 text-white outline-none transition"
            >
              <option value="1">1 - High (Express / VIP)</option>
              <option value="2">2 - Medium (Passenger)</option>
              <option value="3">3 - Normal (Freight / Local)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-950/50"
        >
          <PlusCircle className="w-5 h-5" />
          <span>{loading ? 'Adding Train...' : 'Add Train to Grid'}</span>
        </button>
      </form>
    </div>
  );
}
