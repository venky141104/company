import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiBell, FiSearch, FiLogOut, FiCheck, FiFolder, FiCheckSquare } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import DarkModeToggle from './DarkModeToggle';
import API from '../services/api';

const Navbar = ({ toggleSidebar, searchVal, setSearchVal }) => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [user]);

  // Click outside to close notifications panel
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifPanel(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/mark-all/read');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-950/60 backdrop-blur-lg px-4 flex items-center justify-between">
      {/* Left section: Hamburger & Logo */}
      <div className="flex items-center gap-3">
        {user && (
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 transition-colors"
            aria-label="Toggle Sidebar"
          >
            <FiMenu className="w-5 h-5" />
          </button>
        )}
        <Link to="/" className="flex items-center gap-2">
          {/* Logo icon */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 flex items-center justify-center text-white font-extrabold shadow-md shadow-blue-500/20">
            PN
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-800 dark:text-slate-100 hidden sm:inline-block">
            ProjectNest
          </span>
        </Link>
      </div>

      {/* Middle section: Global Search (Only if user logged in) */}
      {user && (
        <div className="flex-grow max-w-md mx-6 hidden md:block">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search projects, tasks, tags..."
              value={searchVal || ''}
              onChange={(e) => {
                if (setSearchVal) setSearchVal(e.target.value);
                // Redirect to projects/tasks page if search started from elsewhere
                if (window.location.pathname !== '/projects' && window.location.pathname !== '/tasks') {
                  navigate('/tasks');
                }
              }}
              className="w-full bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-slate-100"
            />
          </div>
        </div>
      )}

      {/* Right section: Theme, Notifications, User Menu */}
      <div className="flex items-center gap-3">
        {user && <DarkModeToggle />}

        {/* Notification Bell */}
        {user && (
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifPanel(!showNotifPanel)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 transition-colors relative"
              aria-label="View notifications"
            >
              <FiBell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-ping-slow" />
              )}
            </button>

            {/* Notification Dropdown Panel */}
            <AnimatePresence>
              {showNotifPanel && (
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-3 w-80 max-h-[420px] rounded-2xl border border-slate-200/50 dark:border-slate-800/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg shadow-xl overflow-hidden flex flex-col z-[100]"
                >
                  <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Notifications</h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="overflow-y-auto flex-grow divide-y divide-slate-100 dark:divide-slate-800 max-h-[300px]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 flex items-start justify-between gap-2 text-xs transition-colors ${
                            n.isRead ? 'bg-transparent' : 'bg-blue-500/5 dark:bg-blue-500/10'
                          }`}
                        >
                          <div className="flex-grow">
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{n.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {!n.isRead && (
                            <button
                              onClick={() => handleMarkAsRead(n.id)}
                              className="text-blue-500 hover:text-blue-700 p-1 rounded-md"
                              title="Mark read"
                            >
                              <FiCheck className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                  
                  <Link
                    to="/notifications"
                    onClick={() => setShowNotifPanel(false)}
                    className="p-3 text-center border-t border-slate-200/50 dark:border-slate-800/40 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                  >
                    View all notifications
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* User Card (Logged out -> Show Login/Register) */}
        {!user ? (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all duration-200 shadow-md shadow-blue-500/20"
            >
              Get Started
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3 pl-2 border-l border-slate-200/50 dark:border-slate-800/40">
            <Link to="/profile">
              <img
                src={user.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                alt="Profile"
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 object-cover hover:border-blue-500 transition-colors"
              />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
