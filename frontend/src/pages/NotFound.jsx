import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiAlertTriangle } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-red-500/10 dark:bg-red-400/10 flex items-center justify-center text-red-500 mb-6 animate-bounce">
        <FiAlertTriangle className="w-10 h-10" />
      </div>

      <h1 className="text-6xl font-black text-slate-800 dark:text-slate-100">404</h1>
      <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300 mt-2">Page Not Found</h2>
      
      <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-3 max-w-sm leading-relaxed">
        The link you followed may be broken or the page may have been removed. Verify the URL path and try again.
      </p>

      <Link
        to="/"
        className="mt-8 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 active:scale-95 transition-all duration-150 flex items-center gap-1.5"
      >
        <FiHome /> Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
