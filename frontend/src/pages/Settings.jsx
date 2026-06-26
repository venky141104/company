import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { FiSettings, FiSun, FiMoon, FiMonitor, FiBell, FiShield, FiSliders } from 'react-icons/fi';

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [emailAlerts, setEmailAlerts] = useState(() => {
    return localStorage.getItem('settings_emailAlerts') || 'digest';
  });

  const [taskReminders, setTaskReminders] = useState(() => {
    return localStorage.getItem('settings_taskReminders') === 'true';
  });

  const [soundEffects, setSoundEffects] = useState(() => {
    return localStorage.getItem('settings_soundEffects') === 'true';
  });

  const handleSave = () => {
    localStorage.setItem('settings_emailAlerts', emailAlerts);
    localStorage.setItem('settings_taskReminders', taskReminders ? 'true' : 'false');
    localStorage.setItem('settings_soundEffects', soundEffects ? 'true' : 'false');
    showToast('Application preferences saved.', 'success');
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <FiSettings className="text-blue-500" />
          Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Adjust look and feel preferences, notification intervals, and localized configurations.
        </p>
      </div>

      <div className="space-y-6">
        {/* Card 1: Theme Settings */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 space-y-4 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <FiSliders className="text-blue-500" /> Color Interface Theme
          </h2>
          <p className="text-xs text-slate-500">
            Customize the color workspace layout. Choosing system sync aligns colors automatically with OS settings.
          </p>

          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setTheme('light')}
              className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                theme === 'light'
                  ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
              }`}
            >
              <FiSun className="w-5 h-5" />
              <span className="text-xs font-bold">Light Mode</span>
            </button>

            <button
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                theme === 'dark'
                  ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
              }`}
            >
              <FiMoon className="w-5 h-5" />
              <span className="text-xs font-bold">Dark Mode</span>
            </button>

            <button
              onClick={() => setTheme('system')}
              className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                theme === 'system'
                  ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
              }`}
            >
              <FiMonitor className="w-5 h-5" />
              <span className="text-xs font-bold">System Sync</span>
            </button>
          </div>
        </div>

        {/* Card 2: Notification Settings */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 space-y-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <FiBell className="text-blue-500" /> Notifications & Reminders
          </h2>

          <div className="space-y-4">
            {/* Email frequency */}
            <div className="flex justify-between items-center gap-4 text-sm">
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Email Alerts</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Frequency for task allocations and reminders.</p>
              </div>
              <select
                value={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs focus:outline-none dark:text-slate-100"
              >
                <option value="instant">Instant Alerts</option>
                <option value="digest">Daily Digest Summary</option>
                <option value="none">Disable Completely</option>
              </select>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/60 my-2" />

            {/* Task due notifications toggler */}
            <div className="flex justify-between items-center gap-4 text-sm">
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Deadline Reminders</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Receive reminders 24h prior to task deadlines.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={taskReminders}
                  onChange={(e) => setTaskReminders(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/60 my-2" />

            {/* Sounds */}
            <div className="flex justify-between items-center gap-4 text-sm">
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Completion Sound Triggers</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Play sound indicators when tasks are completed.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 active:scale-95 transition-all duration-150"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
