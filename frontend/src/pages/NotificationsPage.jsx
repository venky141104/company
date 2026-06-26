import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { FiBell, FiCheck, FiCheckSquare, FiAlertCircle, FiSettings } from 'react-icons/fi';

const NotificationsPage = () => {
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await API.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load notifications feed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      showToast('Notification marked as read.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to update notification state.', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/mark-all/read');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to update notifications state.', 'error');
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return <Loading fullPage />;
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FiBell className="text-blue-500" />
            Notifications
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Keep track of updates, due dates, project changes, and system warnings.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 flex items-center gap-1.5 active:scale-95 transition-all duration-150"
          >
            <FiCheckSquare /> Mark All As Read
          </button>
        )}
      </div>

      {/* Notifications Feed */}
      {notifications.length === 0 ? (
        <EmptyState type="notifications" />
      ) : (
        <div className="glass-card rounded-3xl border border-slate-200/30 dark:border-slate-800/40 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60 shadow-lg">
          {notifications.map((n) => {
            let itemBg = 'bg-transparent';
            let borderLeft = 'border-l-4 border-l-transparent';
            
            if (!n.isRead) {
              itemBg = 'bg-blue-500/5 dark:bg-blue-500/10';
              borderLeft = 'border-l-4 border-l-blue-500';
            }

            return (
              <div
                key={n.id}
                className={`p-4 flex items-start justify-between gap-4 transition-all duration-200 ${itemBg} ${borderLeft}`}
              >
                <div className="flex gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {n.type === 'success' ? (
                      <FiCheck className="text-emerald-500 w-5 h-5" />
                    ) : n.type === 'warning' || n.type === 'error' ? (
                      <FiAlertCircle className="text-rose-500 w-5 h-5" />
                    ) : (
                      <FiBell className="text-blue-500 w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0 text-sm">
                    <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                      {n.message}
                    </p>
                    <span className="text-xs text-slate-400 mt-1 block">
                      {new Date(n.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric'
                      })}{' '}
                      at{' '}
                      {new Date(n.createdAt).toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {!n.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-500 transition-colors flex-shrink-0"
                    title="Mark as Read"
                  >
                    <FiCheck className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
