import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  FiGrid,
  FiFolder,
  FiCheckSquare,
  FiCalendar,
  FiBarChart2,
  FiBell,
  FiUser,
  FiSettings,
  FiShield,
  FiHelpCircle,
  FiInfo,
  FiLogOut,
  FiChevronLeft,
  FiMenu
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();

  const links = [
    { path: '/', label: 'Dashboard', icon: FiGrid },
    { path: '/projects', label: 'Projects', icon: FiFolder },
    { path: '/tasks', label: 'Tasks', icon: FiCheckSquare },
    { path: '/calendar', label: 'Calendar', icon: FiCalendar },
    { path: '/reports', label: 'Reports', icon: FiBarChart2 },
    { path: '/notifications', label: 'Notifications', icon: FiBell },
    { path: '/profile', label: 'Profile', icon: FiUser },
    { path: '/settings', label: 'Settings', icon: FiSettings },
    ...(user?.role === 'Admin' ? [{ path: '/admin', label: 'Admin Panel', icon: FiShield, adminOnly: true }] : []),
    { path: '/help', label: 'Help & Docs', icon: FiHelpCircle },
    { path: '/about', label: 'About', icon: FiInfo }
  ];

  const sidebarVariants = {
    open: { width: 260, transition: { duration: 0.3, ease: 'easeInOut' } },
    closed: { width: 70, transition: { duration: 0.3, ease: 'easeInOut' } }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="md:hidden fixed inset-0 z-40 bg-slate-950"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <motion.aside
        variants={sidebarVariants}
        animate={isOpen ? 'open' : 'closed'}
        className={`fixed md:sticky top-[64px] left-0 bottom-0 z-40 h-[calc(100vh-64px)] flex flex-col justify-between border-r border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-950/60 backdrop-blur-lg transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Navigation Links */}
        <div className="flex-grow py-4 px-3 overflow-y-auto scrollbar-thin">
          <ul className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.path}>
                  <NavLink
                    to={link.path}
                    onClick={() => {
                      if (window.innerWidth < 768) toggleSidebar();
                    }}
                    className={({ isActive }) =>
                      `flex items-center gap-4 px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-200 relative group overflow-hidden ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 hover:text-slate-800 dark:hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    
                    {/* Collapsible Text */}
                    <AnimatePresence mode="wait">
                      {isOpen && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.15 }}
                          className="whitespace-nowrap"
                        >
                          {link.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/10">
          <AnimatePresence>
            {isOpen ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 mb-4"
              >
                <img
                  src={user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                  alt="Profile"
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
                />
                <div className="overflow-hidden min-w-0">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{user?.name}</h4>
                  <p className="text-xs text-slate-500 truncate">{user?.profession || user?.role}</p>
                </div>
              </motion.div>
            ) : (
              <div className="flex justify-center mb-4">
                <img
                  src={user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                  alt="Profile"
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
                  title={user?.name}
                />
              </div>
            )}
          </AnimatePresence>

          <button
            onClick={logout}
            className="flex items-center gap-4 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200"
          >
            <FiLogOut className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence>
              {isOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
