import React from 'react';
import { FiFolderPlus, FiPlusCircle, FiSearch, FiBellOff, FiWifiOff } from 'react-icons/fi';

const EmptyState = ({ type = 'projects', onAction, actionText }) => {
  let Icon = FiFolderPlus;
  let title = 'No projects found';
  let desc = 'Get started by creating your very first project and organizing your roadmap.';

  if (type === 'tasks') {
    Icon = FiPlusCircle;
    title = 'No tasks in this board';
    desc = 'Add tasks to this project to track implementation details, priorities, and assignments.';
  } else if (type === 'search') {
    Icon = FiSearch;
    title = 'No matching results';
    desc = 'We couldn\'t find any matching items. Try refining your keywords, tags, or filters.';
  } else if (type === 'notifications') {
    Icon = FiBellOff;
    title = 'All caught up!';
    desc = 'You have no unread alerts or reminders. Any future system actions will appear here.';
  } else if (type === 'error') {
    Icon = FiWifiOff;
    title = 'Server Connection Error';
    desc = 'We are having trouble communicating with the ProjectNest server. Retrying connection...';
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center glass-card rounded-2xl border border-slate-200/30 dark:border-slate-800/40 max-w-lg mx-auto my-6">
      <div className="w-16 h-16 rounded-2xl bg-blue-500/10 dark:bg-blue-400/10 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 animate-bounce">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-5 leading-relaxed">{desc}</p>
      
      {onAction && actionText && (
        <button
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 text-white font-medium text-sm hover:shadow-lg transition-all duration-200 glass-button"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
