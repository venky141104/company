import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { FiSun, FiMoon, FiMonitor } from 'react-icons/fi';

const DarkModeToggle = () => {
  const { theme, setTheme } = useTheme();

  const cycleTheme = () => {
    if (theme === 'system') setTheme('light');
    else if (theme === 'light') setTheme('dark');
    else setTheme('system');
  };

  const getThemeDetails = () => {
    if (theme === 'light') {
      return { Icon: FiSun, label: 'Light', color: 'text-amber-500 bg-amber-500/10' };
    }
    if (theme === 'dark') {
      return { Icon: FiMoon, label: 'Dark', color: 'text-indigo-400 bg-indigo-400/10' };
    }
    return { Icon: FiMonitor, label: 'System', color: 'text-slate-500 bg-slate-500/10' };
  };

  const { Icon, label } = getThemeDetails();

  return (
    <button
      onClick={cycleTheme}
      className="flex items-center gap-2 p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/40 bg-white/50 dark:bg-slate-900/40 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all duration-200"
      title={`Theme: ${label} (Click to toggle)`}
      aria-label={`Cycle theme, currently ${label}`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="text-xs font-semibold hidden md:inline">{label}</span>
    </button>
  );
};

export default DarkModeToggle;
