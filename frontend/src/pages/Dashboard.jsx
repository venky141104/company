import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import {
  FiFolder,
  FiCheckSquare,
  FiClock,
  FiAlertTriangle,
  FiZap,
  FiTrendingUp,
  FiPlus,
  FiCheckCircle,
  FiCalendar
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await API.get('/dashboard/stats');
      setStats(res.data);
      setError(false);
    } catch (err) {
      console.error(err);
      setError(true);
      showToast('Failed to load dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return <Loading fullPage />;
  }

  if (error) {
    return <EmptyState type="error" onAction={fetchStats} actionText="Retry Connection" />;
  }

  const {
    projectStats,
    taskStats,
    productivityScore,
    todaysTasks,
    upcomingDeadlines,
    recentProjects,
    recentActivity,
    weeklyProgress,
    monthlyProgress,
    dbStatus
  } = stats;

  // Pie chart status config
  const statusPieData = [
    { name: 'Pending', value: taskStats.pendingTasks, color: '#f59e0b' },
    { name: 'In Progress', value: taskStats.inProgressTasks, color: '#3b82f6' },
    { name: 'Completed', value: taskStats.completedTasks, color: '#10b981' }
  ].filter((item) => item.value > 0);

  // Quick Action card list
  const quickActions = [
    { label: 'New Project', path: '/projects', icon: FiPlus, color: 'from-blue-600 to-cyan-500' },
    { label: 'New Task', path: '/tasks', icon: FiCheckSquare, color: 'from-purple-600 to-indigo-500' },
    { label: 'View Calendar', path: '/calendar', icon: FiCalendar, color: 'from-pink-600 to-rose-500' },
    { label: 'Download Reports', path: '/reports', icon: FiTrendingUp, color: 'from-emerald-600 to-teal-500' }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            {getGreeting()}, {user?.name}! 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Here's what is happening with your projects and workspace today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wide border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 dark:text-slate-300">
            DB: {dbStatus === 'mysql' ? 'MySQL (Sequelize)' : 'Local JSON Fallback'}
          </span>
          <span className="text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wide bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Grid: Statistics cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <FiFolder className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Projects</p>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">
              {projectStats.totalProjects}
              <span className="text-xs text-slate-400 font-normal ml-1.5">({projectStats.activeProjects} active)</span>
            </h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
            <FiCheckSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Completed Tasks</p>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">
              {taskStats.completedTasks}
              <span className="text-xs text-slate-400 font-normal ml-1.5">/ {taskStats.totalTasks}</span>
            </h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
            <FiClock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Tasks</p>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">
              {taskStats.pendingTasks + taskStats.inProgressTasks}
            </h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
            <FiAlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Overdue Tasks</p>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">
              {taskStats.overdueTasks}
            </h3>
          </div>
        </div>
      </div>

      {/* Grid: Charts & Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productivity score & Status breakdown */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 flex flex-col justify-between">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-1.5">
            <FiZap className="text-amber-500" /> Productivity Score
          </h2>
          
          <div className="flex flex-col items-center py-4">
            {/* Circle Progress */}
            <div className="relative w-36 h-36 flex items-center justify-center mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  className="stroke-blue-600 dark:stroke-blue-500 transition-all duration-500"
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={377}
                  strokeDashoffset={377 - (377 * productivityScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-slate-800 dark:text-slate-100">{productivityScore}%</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Completed</span>
              </div>
            </div>
            
            <p className="text-xs text-slate-500 text-center max-w-xs leading-relaxed">
              Task completions are aggregated. Keep clearing tasks to increase your overall rating score!
            </p>
          </div>

          {/* Mini status counts */}
          <div className="flex justify-around border-t border-slate-200/50 dark:border-slate-800/40 pt-4 mt-2">
            <div className="text-center">
              <span className="block w-2.5 h-2.5 rounded-full bg-amber-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 font-semibold">Pending</span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{taskStats.pendingTasks}</p>
            </div>
            <div className="text-center">
              <span className="block w-2.5 h-2.5 rounded-full bg-blue-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 font-semibold">Progress</span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{taskStats.inProgressTasks}</p>
            </div>
            <div className="text-center">
              <span className="block w-2.5 h-2.5 rounded-full bg-emerald-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 font-semibold">Completed</span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{taskStats.completedTasks}</p>
            </div>
          </div>
        </div>

        {/* Weekly Activity Line/Bar chart */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-1.5">
            <FiTrendingUp className="text-blue-500" /> Weekly Task Activity
          </h2>
          
          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyProgress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.05)'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#2563eb"
                  strokeWidth={3}
                  activeDot={{ r: 6 }}
                  dot={{ stroke: '#2563eb', strokeWidth: 2, fill: '#fff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Action Buttons & Monthly Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.path}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all text-slate-700 dark:text-slate-300 text-center"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${action.color} text-white flex items-center justify-center mb-2 shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold">{action.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Monthly progress comparison Bar chart */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Monthly Overview (Created vs Completed)</h2>
          <div className="h-44 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyProgress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.05)'
                  }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="created" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Todays Tasks & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Due Today</h2>
            <Link to="/tasks" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold">
              View all tasks
            </Link>
          </div>
          
          <div className="space-y-3">
            {todaysTasks.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                No tasks due today. Sweet!
              </div>
            ) : (
              todaysTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-slate-900/10"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200">{t.title}</h4>
                    <span className="text-[10px] text-slate-400">{t.category}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                    t.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                  }`}>
                    {t.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Upcoming Deadlines (7 Days)</h2>
            <Link to="/calendar" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold">
              Open Calendar
            </Link>
          </div>
          
          <div className="space-y-3">
            {upcomingDeadlines.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                No upcoming deadlines in the next 7 days.
              </div>
            ) : (
              upcomingDeadlines.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-slate-900/10"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200">{t.title}</h4>
                    <span className="text-[10px] text-slate-400">{t.category}</span>
                  </div>
                  <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-1">
                    <FiCalendar /> {new Date(t.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Grid: Recent Projects & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Recent Projects</h2>
            <Link to="/projects" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold">
              All Projects
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentProjects.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500 col-span-3">
                No projects yet. Create a project to start tracking.
              </div>
            ) : (
              recentProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate('/projects')}
                  className="p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/10 cursor-pointer hover:border-blue-500 dark:hover:border-blue-500 transition-all flex flex-col justify-between min-h-36"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">{p.name}</h4>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">{p.category}</span>
                  </div>
                  
                  <div className="mt-4">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold mb-1">
                      <span>Progress</span>
                      <span>{p.progressPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 dark:bg-blue-500 h-full rounded-full"
                        style={{ width: `${p.progressPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity notifications feed */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/30 dark:border-slate-800/40">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Recent Activity</h2>
          <div className="space-y-4 max-h-[170px] overflow-y-auto pr-1">
            {recentActivity.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                No recent activity feed.
              </div>
            ) : (
              recentActivity.map((act) => (
                <div key={act.id} className="flex gap-2 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-slate-700 dark:text-slate-300 leading-normal">{act.message}</p>
                    <span className="text-[9px] text-slate-400">{new Date(act.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
