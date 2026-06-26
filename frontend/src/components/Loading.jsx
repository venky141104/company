import React from 'react';
import { motion } from 'framer-motion';

const Loading = ({ fullPage = false, skeleton = false, count = 3 }) => {
  if (skeleton) {
    return (
      <div className="space-y-4 w-full">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="w-full h-16 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse border border-slate-200/20 dark:border-slate-800/30 p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3 w-2/3">
              <div className="w-10 h-10 rounded-lg bg-slate-300 dark:bg-slate-700 flex-shrink-0" />
              <div className="space-y-2 w-full">
                <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-1/3" />
                <div className="h-3 bg-slate-300 dark:bg-slate-700 rounded w-2/3" />
              </div>
            </div>
            <div className="w-16 h-6 rounded bg-slate-300 dark:bg-slate-700" />
          </div>
        ))}
      </div>
    );
  }

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50/70 dark:bg-slate-950/70 backdrop-blur-md">
        <div className="relative flex flex-col items-center">
          {/* Logo Glow Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
            className="w-16 h-16 rounded-full border-t-4 border-r-4 border-blue-500 border-b-4 border-l-4 border-b-transparent border-l-transparent"
          />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-bold text-gradient text-sm">
            PN
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase"
          >
            ProjectNest Loading...
          </motion.p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-6">
      <div className="w-8 h-8 rounded-full border-2 border-slate-300 dark:border-slate-800 border-t-blue-500 animate-spin" />
    </div>
  );
};

export default Loading;
