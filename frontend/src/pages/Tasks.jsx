import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import confetti from 'canvas-confetti';
import {
  FiCheckSquare,
  FiPlus,
  FiGrid,
  FiList,
  FiSearch,
  FiCalendar,
  FiUser,
  FiClock,
  FiTrash2,
  FiEdit,
  FiCopy,
  FiArchive,
  FiRefreshCw,
  FiX,
  FiCheckCircle,
  FiAlertTriangle,
  FiPaperclip,
  FiFileText,
  FiChevronRight
} from 'react-icons/fi';

const Tasks = () => {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Views & Filters
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState(searchParams.get('projectId') || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewArchived, setViewArchived] = useState(false);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    category: 'General',
    status: 'Pending',
    priority: 'Medium',
    deadline: '',
    assignedUser: '',
    estimatedHours: 0,
    tags: '',
    notes: '',
    attachments: ''
  });

  const categories = ['General', 'Feature', 'Bug', 'Documentation', 'Design', 'Research', 'Testing'];
  const priorities = ['Low', 'Medium', 'High', 'Critical'];
  const statuses = ['Pending', 'In Progress', 'Completed'];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projectsRes] = await Promise.all([
        API.get('/tasks', {
          params: {
            archived: viewArchived,
            projectId: projectFilter === 'All' ? undefined : projectFilter,
            search: searchQuery,
            status: statusFilter === 'All' ? undefined : statusFilter,
            priority: priorityFilter === 'All' ? undefined : priorityFilter,
            category: categoryFilter === 'All' ? undefined : categoryFilter
          }
        }),
        API.get('/projects', { params: { archived: false } })
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to retrieve task data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [viewArchived, projectFilter, statusFilter, priorityFilter, categoryFilter, searchQuery]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      projectId: projects[0]?.id || '',
      category: 'General',
      status: 'Pending',
      priority: 'Medium',
      deadline: '',
      assignedUser: '',
      estimatedHours: 0,
      tags: '',
      notes: '',
      attachments: ''
    });
    setShowCreateModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      projectId: task.projectId || '',
      category: task.category || 'General',
      status: task.status || 'Pending',
      priority: task.priority || 'Medium',
      deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
      assignedUser: task.assignedUser || '',
      estimatedHours: task.estimatedHours || 0,
      tags: task.tags || '',
      notes: task.notes || '',
      attachments: task.attachments || ''
    });
    setShowCreateModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.projectId) {
      showToast('Task title and project are required', 'warning');
      return;
    }

    try {
      if (editingTask) {
        // Update
        const res = await API.put(`/tasks/${editingTask.id}`, formData);
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? res.data : t)));
        showToast('Task updated successfully.', 'success');
        
        // Trigger confetti if updated to completed
        if (formData.status === 'Completed' && editingTask.status !== 'Completed') {
          triggerConfetti();
        }
      } else {
        // Create
        const res = await API.post('/tasks', formData);
        setTasks((prev) => [res.data, ...prev]);
        showToast('Task created successfully.', 'success');
        
        if (formData.status === 'Completed') {
          triggerConfetti();
        }
      }
      setShowCreateModal(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to save task.', 'error');
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 }
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task permanently?')) return;
    try {
      await API.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast('Task deleted successfully.', 'success');
      if (selectedTask?.id === id) setShowViewModal(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to delete task.', 'error');
    }
  };

  const handleArchive = async (id, title, archiveMode) => {
    try {
      if (archiveMode) {
        await API.patch(`/tasks/${id}/archive`);
        setTasks((prev) => prev.filter((t) => t.id !== id));
        showToast(`Task "${title}" archived.`, 'info');
      } else {
        await API.patch(`/tasks/${id}/restore`);
        setTasks((prev) => prev.filter((t) => t.id !== id));
        showToast(`Task "${title}" restored.`, 'success');
      }
      if (selectedTask?.id === id) setShowViewModal(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to archive/restore task.', 'error');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await API.post(`/tasks/${id}/duplicate`);
      setTasks((prev) => [res.data, ...prev]);
      showToast('Task duplicated successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to duplicate task.', 'error');
    }
  };

  // Kanban Native Drag and Drop Handlers
  const handleDragStart = (e, id) => {
    e.dataTransfer.setData('taskId', id);
  };

  const handleDrop = async (e, newStatus) => {
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    // Find original task status
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await API.patch(`/tasks/${taskId}/status`, { status: newStatus });
      showToast(`Task status updated to ${newStatus}.`, 'success');

      if (newStatus === 'Completed') {
        triggerConfetti();
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update task status.', 'error');
      // Rollback
      fetchData();
    }
  };

  const getTasksByStatus = (status) => {
    return tasks.filter((t) => t.status === status);
  };

  const getPriorityColor = (prio) => {
    if (prio === 'Critical') return 'bg-red-500/10 text-red-600 dark:text-red-400';
    if (prio === 'High') return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
    if (prio === 'Medium') return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
    return 'bg-slate-500/10 text-slate-600 dark:text-slate-400';
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FiCheckSquare className="text-blue-500" />
            {viewArchived ? 'Archived Tasks' : 'Task Hub'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Sort and track roadmap deliverables using Kanban boards or structured lists.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View Toggles */}
          <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 p-0.5 rounded-xl">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Kanban Board"
            >
              <FiGrid className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="List View"
            >
              <FiList className="w-3.5 h-3.5" /> <span className="hidden sm:inline">List</span>
            </button>
          </div>

          <button
            onClick={() => setViewArchived(!viewArchived)}
            className={`px-3 py-2 text-xs font-bold uppercase rounded-xl border transition-all ${
              viewArchived
                ? 'bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-950/20 dark:border-amber-800/50 dark:text-amber-400'
                : 'bg-white hover:bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {viewArchived ? 'Active' : 'Archived'}
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 flex items-center gap-1.5 active:scale-95 transition-all duration-150"
          >
            <FiPlus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Filters Area */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-white/40 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-md">
        {/* Search */}
        <div className="relative md:col-span-2">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks by title, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-slate-100 placeholder-slate-400"
          />
        </div>
        
        {/* Project select */}
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none dark:text-slate-100"
        >
          <option value="All">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        
        {/* Priority select */}
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none dark:text-slate-100"
        >
          <option value="All">All Priorities</option>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        
        {/* Category select */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none dark:text-slate-100"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Main Board/List Rendering */}
      {loading ? (
        <Loading />
      ) : tasks.length === 0 ? (
        <EmptyState type={searchQuery || projectFilter !== 'All' ? 'search' : 'tasks'} onAction={openCreateModal} actionText="Add Task" />
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {statuses.map((status) => {
            const columnTasks = getTasksByStatus(status);
            
            // Header colors
            let headBg = 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
            if (status === 'In Progress') headBg = 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
            if (status === 'Completed') headBg = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';

            return (
              <div
                key={status}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, status)}
                className="bg-slate-50/50 dark:bg-slate-900/20 p-4 rounded-3xl border border-slate-200/40 dark:border-slate-800/30 flex flex-col gap-4 min-h-[450px]"
              >
                {/* Column Title */}
                <div className={`flex justify-between items-center px-4 py-2 rounded-2xl ${headBg} font-bold text-xs uppercase tracking-wider`}>
                  <span>{status}</span>
                  <span className="font-black">{columnTasks.length}</span>
                </div>

                {/* Column Cards */}
                <div className="flex flex-col gap-3 overflow-y-auto max-h-[500px] scrollbar-none pr-0.5">
                  {columnTasks.length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-400 dark:text-slate-500 italic">
                      Drag tasks here
                    </div>
                  ) : (
                    columnTasks.map((t) => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, t.id)}
                        onClick={() => {
                          setSelectedTask(t);
                          setShowViewModal(true);
                        }}
                        className="p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all group"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-[9px] font-black uppercase bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">
                            {t.category}
                          </span>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${getPriorityColor(t.priority)}`}>
                            {t.priority}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-3 truncate group-hover:text-blue-500">
                          {t.title}
                        </h4>
                        
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 line-clamp-2">
                          {t.description || 'No description.'}
                        </p>

                        <div className="flex justify-between items-center mt-4 border-t border-slate-100 dark:border-slate-800/60 pt-3 text-[10px] text-slate-400 font-semibold">
                          <span className="flex items-center gap-1">
                            <FiCalendar /> {t.deadline ? new Date(t.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No Due'}
                          </span>
                          {t.assignedUser && (
                            <span className="flex items-center gap-1 max-w-[80px] truncate">
                              <FiUser /> {t.assignedUser}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="glass-card rounded-3xl border border-slate-200/30 dark:border-slate-800/40 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
          {tasks.map((t) => (
            <div
              key={t.id}
              onClick={() => {
                setSelectedTask(t);
                setShowViewModal(true);
              }}
              className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all text-xs"
            >
              <div className="flex items-center gap-3 min-w-0 flex-grow">
                <FiCheckSquare className={`w-5 h-5 flex-shrink-0 ${
                  t.status === 'Completed' ? 'text-emerald-500' : 'text-slate-400'
                }`} />
                <div className="min-w-0">
                  <h4 className={`font-bold text-sm text-slate-800 dark:text-slate-200 truncate ${
                    t.status === 'Completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                  }`}>
                    {t.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {t.category} • Project ID: {t.projectId.slice(-6)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${getPriorityColor(t.priority)}`}>
                  {t.priority}
                </span>

                <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                  t.status === 'Completed'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                    : t.status === 'In Progress'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                }`}>
                  {t.status}
                </span>

                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
                  <FiCalendar /> {t.deadline ? new Date(t.deadline).toLocaleDateString() : 'No Due'}
                </span>
                
                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold max-w-[80px] truncate">
                  <FiUser /> {t.assignedUser || 'Unassigned'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL 1: Create & Edit Task Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl p-6"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  {editingTask ? 'Edit Task Settings' : 'Add New Task'}
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Task Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                    placeholder="E.g., Design signup interface"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Parent Project *</label>
                    <select
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      required
                    >
                      <option value="">Select Project</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Priority</label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                    >
                      {priorities.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1 col-span-2">
                    <label className="text-xs font-bold text-slate-500">Assigned To</label>
                    <input
                      type="text"
                      name="assignedUser"
                      value={formData.assignedUser}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="Name or Email"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Hours</label>
                    <input
                      type="number"
                      name="estimatedHours"
                      value={formData.estimatedHours}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm focus:outline-none dark:text-slate-100"
                      min="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Due Date</label>
                    <input
                      type="date"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Tags (Comma separated)</label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="ui, frontend, high-priority"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Task Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none dark:text-slate-100 resize-none"
                    placeholder="Short description of task roadmap deliverables..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Attachments (Link)</label>
                    <input
                      type="text"
                      name="attachments"
                      value={formData.attachments}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="Figma / GitHub link etc."
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Private Notes</label>
                    <input
                      type="text"
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="Reminder details..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20"
                  >
                    Save Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: View Task Details Modal */}
      <AnimatePresence>
        {showViewModal && selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl p-6"
            >
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    {selectedTask.category}
                  </span>
                  <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 mt-2">
                    {selectedTask.title}
                  </h3>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</h4>
                  <p className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                    {selectedTask.description || 'No description provided.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-y border-slate-100 dark:border-slate-800/60 py-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Priority</h4>
                    <p className="text-slate-800 dark:text-slate-200 mt-1 font-semibold">
                      {selectedTask.priority}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Status</h4>
                    <p className="text-slate-800 dark:text-slate-200 mt-1 font-semibold">
                      {selectedTask.status}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Deadline</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-medium text-rose-500 flex items-center gap-1">
                      <FiCalendar /> {selectedTask.deadline ? new Date(selectedTask.deadline).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Assigned To</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-medium flex items-center gap-1">
                      <FiUser /> {selectedTask.assignedUser || 'Unassigned'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Est. Hours</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-medium flex items-center gap-1">
                      <FiClock /> {selectedTask.estimatedHours || 0} Hours
                    </p>
                  </div>
                </div>

                {selectedTask.tags && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Tags</h4>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {selectedTask.tags.split(',').map((tag, idx) => (
                        <span key={idx} className="text-[10px] font-bold bg-blue-500/5 text-blue-600 dark:bg-blue-400/5 dark:text-blue-400 px-2.5 py-0.5 rounded">
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(selectedTask.attachments || selectedTask.notes) && (
                  <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 space-y-3">
                    {selectedTask.attachments && (
                      <div className="flex items-start gap-2">
                        <FiPaperclip className="text-slate-400 mt-1 flex-shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Attachments</h4>
                          <a
                            href={selectedTask.attachments}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline break-all"
                          >
                            {selectedTask.attachments}
                          </a>
                        </div>
                      </div>
                    )}
                    {selectedTask.notes && (
                      <div className="flex items-start gap-2">
                        <FiFileText className="text-slate-400 mt-1 flex-shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Private Notes</h4>
                          <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5 leading-relaxed">
                            {selectedTask.notes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        openEditModal(selectedTask);
                        setShowViewModal(false);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase flex items-center gap-1"
                    >
                      <FiEdit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleArchive(selectedTask.id, selectedTask.title, !selectedTask.isArchived)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase flex items-center gap-1"
                    >
                      <FiArchive className="w-3.5 h-3.5" /> {selectedTask.isArchived ? 'Restore' : 'Archive'}
                    </button>
                    <button
                      onClick={() => handleDuplicate(selectedTask.id)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase flex items-center gap-1"
                    >
                      <FiCopy className="w-3.5 h-3.5" /> Duplicate
                    </button>
                    <button
                      onClick={() => handleDelete(selectedTask.id)}
                      className="px-3 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-600 font-bold text-xs uppercase flex items-center gap-1"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 font-bold text-xs uppercase"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tasks;
