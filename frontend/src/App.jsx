import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import ToastContainer from './components/ToastContainer';
import AddTrainModal from './components/AddTrainModal';
import DelayModal from './components/DelayModal';

import DashboardView from './views/DashboardView';
import StationView from './views/StationView';
import SchedulerView from './views/SchedulerView';
import WaitingQueueView from './views/WaitingQueueView';
import TimetableBoard from './views/TimetableBoard';
import StatsView from './views/StatsView';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '' : 'http://localhost:8080')
).replace(/\/+$/, '');

export default function App() {
  // Theme State ("dark" or "light") with localStorage persistence
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('railflow_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    localStorage.setItem('railflow_theme', theme);
  }, [theme]);

  // Navigation State
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Global Railway Data State
  const [trains, setTrains] = useState([]);
  const [stats, setStats] = useState(null);
  const [conflicts, setConflicts] = useState([]);
  const [numberOfPlatforms, setNumberOfPlatforms] = useState(5);

  // System & Health State
  const [serverOnline, setServerOnline] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  // Loading States
  const [isScheduling, setIsScheduling] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isScanningConflicts, setIsScanningConflicts] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTrain, setEditingTrain] = useState(null);
  const [delayModalTrain, setDelayModalTrain] = useState(null);

  // Toast Notification State
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // API Health Check
  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/health`);
      if (res.ok) {
        setServerOnline(true);
        return true;
      }
      setServerOnline(false);
      return false;
    } catch {
      setServerOnline(false);
      return false;
    }
  }, []);

  // Fetch Trains
  const fetchTrains = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/trains`);
      if (res.ok) {
        const data = await res.json();
        setTrains(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching trains:', err);
    }
  }, []);

  // Fetch Stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stats`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
        if (data.numberOfPlatforms && data.numberOfPlatforms > 0) {
          setNumberOfPlatforms(data.numberOfPlatforms);
        }
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, []);

  // Fetch Conflicts
  const fetchConflicts = useCallback(async () => {
    setIsScanningConflicts(true);
    try {
      const res = await fetch(`${API_BASE}/api/conflicts`);
      if (res.ok) {
        const data = await res.json();
        setConflicts(Array.isArray(data) ? data : []);
        return Array.isArray(data) ? data : [];
      }
    } catch (err) {
      console.error('Error fetching conflicts:', err);
    } finally {
      setIsScanningConflicts(false);
    }
    return [];
  }, []);

  // Refresh all system state
  const refreshAll = useCallback(async () => {
    await checkHealth();
    await Promise.all([fetchTrains(), fetchStats(), fetchConflicts()]);
  }, [checkHealth, fetchTrains, fetchStats, fetchConflicts]);

  // Initial load & 5s auto-polling
  useEffect(() => {
    refreshAll();
    const poll = setInterval(() => {
      checkHealth();
      fetchTrains();
      fetchStats();
    }, 5000);
    return () => clearInterval(poll);
  }, [refreshAll, checkHealth, fetchTrains, fetchStats]);

  // 1. Add Train Operation
  const handleAddTrain = async (newTrain) => {
    try {
      const res = await fetch(`${API_BASE}/api/trains`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTrain)
      });
      const data = await res.json();

      if (!res.ok) {
        addToast('Failed to Add Train', data.error || 'Server rejected train insertion', 'error');
        return false;
      }

      addToast('Train Registered', `Train #${data.trainNumber} (${data.trainName}) successfully added.`, 'success');
      await refreshAll();
      return true;
    } catch (err) {
      addToast('Network Error', err.message, 'error');
      return false;
    }
  };

  // 1b. Edit Train Operation
  const handleEditTrain = async (trainNumber, updatedFields) => {
    try {
      const res = await fetch(`${API_BASE}/api/trains/${trainNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      const data = await res.json();

      if (!res.ok) {
        addToast('Update Failed', data.error || 'Could not update train details', 'error');
        return false;
      }

      addToast('Train Updated', `Train #${trainNumber} (${data.train?.trainName || updatedFields.trainName}) updated.`, 'success');
      await refreshAll();
      return true;
    } catch (err) {
      addToast('Network Error', err.message, 'error');
      return false;
    }
  };

  // 1c. Delete Train Operation
  const handleDeleteTrain = async (trainNumber) => {
    try {
      const res = await fetch(`${API_BASE}/api/trains/${trainNumber}`, {
        method: 'DELETE'
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        addToast('Delete Failed', data.error || 'Could not remove train', 'error');
        return false;
      }

      addToast('Train Removed', `Train #${trainNumber} deleted from schedule.`, 'info');
      await refreshAll();
      return true;
    } catch (err) {
      addToast('Network Error', err.message, 'error');
      return false;
    }
  };

  // 2. Schedule Platform Allocation Operation
  const handleRunSchedule = async (platformsToUse) => {
    setIsScheduling(true);
    const chosenPlatforms = platformsToUse || numberOfPlatforms;
    try {
      const res = await fetch(`${API_BASE}/api/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numberOfPlatforms: chosenPlatforms })
      });
      const data = await res.json();

      if (!res.ok) {
        addToast('Scheduling Failed', data.error || 'Could not execute scheduler', 'error');
        return;
      }

      const assigned = data.assignedTrains?.length || 0;
      const waiting = data.waitingQueue?.length || 0;
      addToast(
        'Dispatcher Executed',
        `Allocated ${assigned} trains across ${chosenPlatforms} platforms. (${waiting} in waiting queue)`,
        waiting > 0 ? 'warning' : 'success'
      );

      await refreshAll();
    } catch (err) {
      addToast('Error Running Dispatcher', err.message, 'error');
    } finally {
      setIsScheduling(false);
    }
  };

  // 3. Dynamic Platform Dropdown Change
  const handleUpdatePlatforms = async (newCount) => {
    setNumberOfPlatforms(newCount);
    await handleRunSchedule(newCount);
  };

  // 4. Delay Train Operation
  const handleDelayTrain = async (trainNumber, delayMinutes) => {
    try {
      const res = await fetch(`${API_BASE}/api/trains/${trainNumber}/delay`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delayMinutes })
      });
      const data = await res.json();

      if (!res.ok) {
        addToast('Delay Failed', data.error || 'Could not update delay', 'error');
        return false;
      }

      addToast('Train Delayed', `Train #${trainNumber} delayed by +${delayMinutes} minutes. Timetable updated.`, 'warning');
      await refreshAll();
      return true;
    } catch (err) {
      addToast('Network Error', err.message, 'error');
      return false;
    }
  };

  // 5. Single Train Reschedule Operation
  const handleRescheduleTrain = async (trainNumber) => {
    try {
      const res = await fetch(`${API_BASE}/api/trains/${trainNumber}/reschedule`, {
        method: 'PUT'
      });
      const data = await res.json();

      if (!res.ok) {
        addToast('Reschedule Failed', data.error || 'Could not reallocate train', 'error');
        return;
      }

      if (data.newPlatform > 0) {
        addToast(
          'Platform Reallocated',
          `Train #${trainNumber} reassigned: Platform ${data.oldPlatform || 'Queue'} → Platform ${data.newPlatform}`,
          'success'
        );
      } else {
        addToast(
          'Added to Waiting Buffer',
          `No platform track available for Train #${trainNumber}. Moved to waiting queue.`,
          'warning'
        );
      }

      await refreshAll();
    } catch (err) {
      addToast('Network Error', err.message, 'error');
    }
  };

  // 6. Sync Database Operation (Reload)
  const handleSyncDb = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`${API_BASE}/api/reload`, { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        addToast('Database Synced', `Reloaded ${data.totalTrains} trains fresh from SQLite storage.`, 'success');
        await refreshAll();
      } else {
        addToast('Sync Failed', data.error || 'Could not reload database', 'error');
      }
    } catch (err) {
      addToast('Sync Error', err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // 7. Export Database Operation (Download Backup JSON)
  const handleExportDb = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/export`);
      if (!res.ok) throw new Error('Export endpoint error');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `railway_system_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      addToast('Database Exported', 'Full database JSON backup downloaded successfully.', 'success');
    } catch (err) {
      addToast('Export Failed', err.message, 'error');
    }
  };

  // Manual Trigger for Conflict Scanner
  const handleManualScanConflicts = async () => {
    const list = await fetchConflicts();
    if (list.length === 0) {
      addToast('Tracks Clear', 'All platforms are 100% free of time conflicts.', 'success');
    } else {
      addToast('Conflicts Detected', `Found ${list.length} platform overlap warnings. Review in Scheduler.`, 'error');
    }
  };

  const waitingCount = trains.filter((t) => t.platform === 0).length;

  return (
    <div className="min-h-[100dvh] bg-[#F6F7F9] dark:bg-[#0E1116] text-[#111827] dark:text-[#F0F4F8] flex md:overflow-hidden transition-colors duration-200">
      {/* Persistent Collapsible Sidebar + Mobile Drawer & Bottom Bar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        waitingCount={waitingCount}
        conflictsCount={conflicts.length}
        theme={theme}
        toggleTheme={toggleTheme}
        onSyncDb={handleSyncDb}
        onExportDb={handleExportDb}
        isSyncing={isSyncing}
      />

      {/* Main App Workspace */}
      <div className="flex-1 flex flex-col min-w-0 min-h-[100dvh] md:h-screen md:overflow-y-auto">
        {/* Top Status Bar */}
        <TopNavbar
          currentTime={currentTime}
          serverOnline={serverOnline}
          activePlatforms={numberOfPlatforms}
          onSyncDb={handleSyncDb}
          onExportDb={handleExportDb}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          isSyncing={isSyncing}
          activeView={activeView}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        {/* Dynamic View Router */}
        <main className="flex-1 p-3 sm:p-4 md:p-6 max-w-7xl w-full mx-auto pb-24 md:pb-16">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <DashboardView
                key="dashboard"
                trains={trains}
                onOpenAddModal={() => {
                  setEditingTrain(null);
                  setIsAddModalOpen(true);
                }}
                onOpenEditModal={(t) => {
                  setEditingTrain(t);
                  setIsAddModalOpen(true);
                }}
                onDeleteTrain={handleDeleteTrain}
                onOpenDelayModal={(t) => setDelayModalTrain(t)}
                onRescheduleTrain={handleRescheduleTrain}
                onNavigateToView={setActiveView}
                theme={theme}
              />
            )}

            {activeView === 'station' && (
              <StationView
                key="station"
                trains={trains}
                numberOfPlatforms={numberOfPlatforms}
                theme={theme}
              />
            )}

            {activeView === 'scheduler' && (
              <SchedulerView
                key="scheduler"
                trains={trains}
                numberOfPlatforms={numberOfPlatforms}
                onUpdatePlatforms={handleUpdatePlatforms}
                onRunSchedule={handleRunSchedule}
                onRescheduleTrain={handleRescheduleTrain}
                conflicts={conflicts}
                onCheckConflicts={handleManualScanConflicts}
                isScheduling={isScheduling}
                isScanningConflicts={isScanningConflicts}
                theme={theme}
              />
            )}

            {activeView === 'waiting' && (
              <WaitingQueueView
                key="waiting"
                trains={trains}
                numberOfPlatforms={numberOfPlatforms}
                onNavigateToScheduler={() => setActiveView('scheduler')}
                onRunSchedule={handleRunSchedule}
                theme={theme}
              />
            )}

            {activeView === 'timetable' && (
              <TimetableBoard
                key="timetable"
                trains={trains}
                theme={theme}
              />
            )}

            {activeView === 'stats' && (
              <StatsView
                key="stats"
                stats={stats}
                trains={trains}
                numberOfPlatforms={numberOfPlatforms}
                theme={theme}
              />
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Modals & Overlays */}
      <AddTrainModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTrain(null);
        }}
        onAddTrain={handleAddTrain}
        onEditTrain={handleEditTrain}
        editingTrain={editingTrain}
        theme={theme}
      />

      <DelayModal
        isOpen={!!delayModalTrain}
        onClose={() => setDelayModalTrain(null)}
        train={delayModalTrain}
        onDelayTrain={handleDelayTrain}
        theme={theme}
      />

      {/* Floating Toast Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} theme={theme} />
    </div>
  );
}
