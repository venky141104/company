import React from 'react';
import { motion } from 'framer-motion';
import { FiInfo, FiLayers, FiCpu, FiGithub } from 'react-icons/fi';

const About = () => {
  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto flex flex-col justify-center min-h-[calc(100vh-120px)]">
      {/* Container */}
      <div className="glass-card p-8 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 text-center space-y-6 max-w-2xl mx-auto shadow-xl">
        {/* Logo */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-blue-500/20">
          PN
        </div>

        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100">ProjectNest</h1>
          <p className="text-xs text-blue-600 dark:text-blue-400 font-bold mt-1">Version 1.0.0 (Stable Release)</p>
        </div>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
          ProjectNest is a modern SaaS-inspired full-stack project management portal. Crafted to organize tasks, deadlines, and project folders under a beautiful responsive layout.
        </p>

        {/* Features Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left border-y border-slate-100 dark:border-slate-800/60 py-6">
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
              <FiLayers className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Technology Stack</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">React, Vite, Node.js, Express, Tailwind CSS, Recharts, jsPDF.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
              <FiCpu className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Dual DB Engine</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Automatic, hot fallback between MySQL/Sequelize and file-based JSON storage.</p>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-[11px] text-slate-400 font-semibold pt-2 flex items-center justify-center gap-1.5">
          <span>Released under the MIT License</span>
          <span>•</span>
          <span>© 2026 ProjectNest Team</span>
        </div>
      </div>
    </div>
  );
};

export default About;
