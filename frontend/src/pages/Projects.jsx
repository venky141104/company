import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import {
  FiFolder,
  FiPlus,
  FiSearch,
  FiCalendar,
  FiUsers,
  FiClock,
  FiMoreVertical,
  FiTrash2,
  FiEdit,
  FiArchive,
  FiRefreshCw,
  FiCopy,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiPaperclip,
  FiFileText
} from 'react-icons/fi';

const Projects = () => {
  const { showToast } = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewArchived, setViewArchived] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'General',
    status: 'Planning',
    priority: 'Medium',
    deadline: '',
    startDate: '',
    endDate: '',
    tags: '',
    teamMembers: '',
    estimatedHours: 0,
    progressPercentage: 0,
    attachments: '',
    notes: ''
  });

  const categories = ['General', 'Launch & Strategy', 'Development', 'Design', 'Marketing', 'Research', 'Operations'];
  const statuses = ['Planning', 'Active', 'On Hold', 'Completed', 'Cancelled', 'Archived'];
  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await API.get('/projects', {
        params: {
          archived: viewArchived,
          search: searchQuery,
          status: statusFilter,
          priority: priorityFilter,
          category: categoryFilter
        }
      });
      setProjects(res.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load projects.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [viewArchived, statusFilter, priorityFilter, categoryFilter, searchQuery]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({
      name: '',
      description: '',
      category: 'General',
      status: 'Planning',
      priority: 'Medium',
      deadline: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      tags: '',
      teamMembers: '',
      estimatedHours: 0,
      progressPercentage: 0,
      attachments: '',
      notes: ''
    });
    setShowCreateModal(true);
  };

  const openEditModal = (proj) => {
    setEditingProject(proj);
    setFormData({
      name: proj.name,
      description: proj.description || '',
      category: proj.category || 'General',
      status: proj.status || 'Planning',
      priority: proj.priority || 'Medium',
      deadline: proj.deadline ? new Date(proj.deadline).toISOString().split('T')[0] : '',
      startDate: proj.startDate ? new Date(proj.startDate).toISOString().split('T')[0] : '',
      endDate: proj.endDate ? new Date(proj.endDate).toISOString().split('T')[0] : '',
      tags: proj.tags || '',
      teamMembers: proj.teamMembers || '',
      estimatedHours: proj.estimatedHours || 0,
      progressPercentage: proj.progressPercentage || 0,
      attachments: proj.attachments || '',
      notes: proj.notes || ''
    });
    setShowCreateModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      showToast('Project name is required', 'warning');
      return;
    }

    try {
      if (editingProject) {
        // Update
        const res = await API.put(`/projects/${editingProject.id}`, formData);
        setProjects((prev) => prev.map((p) => (p.id === editingProject.id ? res.data : p)));
        showToast('Project updated successfully.', 'success');
      } else {
        // Create
        const res = await API.post('/projects', formData);
        setProjects((prev) => [res.data, ...prev]);
        showToast('Project created successfully.', 'success');
      }
      setShowCreateModal(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to save project.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you absolutely sure? This will delete the project and ALL its tasks.')) return;
    try {
      await API.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      showToast('Project deleted successfully.', 'success');
      if (selectedProject?.id === id) setShowViewModal(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to delete project.', 'error');
    }
  };

  const handleArchive = async (id, name, archiveMode) => {
    try {
      if (archiveMode) {
        await API.patch(`/projects/${id}/archive`);
        setProjects((prev) => prev.filter((p) => p.id !== id));
        showToast(`Project "${name}" archived.`, 'info');
      } else {
        await API.patch(`/projects/${id}/restore`);
        setProjects((prev) => prev.filter((p) => p.id !== id));
        showToast(`Project "${name}" restored.`, 'success');
      }
      if (selectedProject?.id === id) setShowViewModal(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to archive/restore project.', 'error');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await API.post(`/projects/${id}/duplicate`);
      setProjects((prev) => [res.data, ...prev]);
      showToast('Project duplicated successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to duplicate project.', 'error');
    }
  };

  // Sorting
  const sortedProjects = [...projects].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'progress') return b.progressPercentage - a.progressPercentage;
    if (sortBy === 'deadline') {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    }
    return 0;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FiFolder className="text-blue-500" />
            {viewArchived ? 'Archived Projects' : 'Projects'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Manage your project folders, workspace settings, and team progress indicators.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewArchived(!viewArchived)}
            className={`px-4 py-2 text-xs font-bold uppercase rounded-xl border transition-all ${
              viewArchived
                ? 'bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-950/20 dark:border-amber-800/50 dark:text-amber-400'
                : 'bg-white hover:bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {viewArchived ? 'View Active' : 'View Archived'}
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 flex items-center gap-1.5 active:scale-95 transition-all duration-150"
          >
            <FiPlus className="w-4 h-4" /> Create Project
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-white/40 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-md">
        {/* Search */}
        <div className="relative md:col-span-2">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search projects by name, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-slate-100 placeholder-slate-400"
          />
        </div>
        {/* Category */}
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
        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none dark:text-slate-100"
        >
          <option value="All">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none dark:text-slate-100"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Alphabetical</option>
          <option value="progress">Highest Progress</option>
          <option value="deadline">Nearest Deadline</option>
        </select>
      </div>

      {/* Grid: Projects */}
      {loading ? (
        <Loading />
      ) : sortedProjects.length === 0 ? (
        <EmptyState type={searchQuery || statusFilter !== 'All' ? 'search' : 'projects'} onAction={openCreateModal} actionText="New Project" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sortedProjects.map((proj) => (
            <div
              key={proj.id}
              className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group relative min-h-60"
            >
              {/* Top Details */}
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    {proj.category}
                  </span>
                  
                  {/* Actions Popover (Direct actions on card) */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(proj)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-500 transition-colors"
                      title="Edit"
                    >
                      <FiEdit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleArchive(proj.id, proj.name, !proj.isArchived)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-amber-500 transition-colors"
                      title={proj.isArchived ? 'Restore' : 'Archive'}
                    >
                      {proj.isArchived ? <FiRefreshCw className="w-3.5 h-3.5" /> : <FiArchive className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleDuplicate(proj.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-500 transition-colors"
                      title="Duplicate"
                    >
                      <FiCopy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(proj.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Name */}
                <h3
                  onClick={() => {
                    setSelectedProject(proj);
                    setShowViewModal(true);
                  }}
                  className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 truncate"
                >
                  {proj.name}
                </h3>
                
                {/* Description */}
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                  {proj.description || 'No description provided.'}
                </p>

                {/* Tags */}
                {proj.tags && (
                  <div className="flex flex-wrap gap-1 mt-4">
                    {proj.tags.split(',').map((tag, idx) => (
                      <span key={idx} className="text-[9px] font-bold bg-blue-500/5 text-blue-600 dark:bg-blue-400/5 dark:text-blue-400 px-2 py-0.5 rounded">
                        #{tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Progress & Bottom Bar */}
              <div className="mt-6 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-1">
                  <span>Progress</span>
                  <span className="text-slate-700 dark:text-slate-300">{proj.progressPercentage}%</span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full"
                    style={{ width: `${proj.progressPercentage}%` }}
                  />
                </div>

                <div className="flex justify-between items-center mt-4 text-[10px] text-slate-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <FiCalendar /> {proj.deadline ? new Date(proj.deadline).toLocaleDateString() : 'No Deadline'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                    proj.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : proj.status === 'On Hold'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400'
                  }`}>
                    {proj.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL 1: Create & Edit Form Modal */}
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
                  {editingProject ? 'Edit Project Settings' : 'Create New Project'}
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
                  <label className="text-xs font-bold text-slate-500">Project Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                    placeholder="E.g., Launch Campaign"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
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
                    <label className="text-xs font-bold text-slate-500">Estimated Hours</label>
                    <input
                      type="number"
                      name="estimatedHours"
                      value={formData.estimatedHours}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      min="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Deadline</label>
                    <input
                      type="date"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none dark:text-slate-100 resize-none"
                    placeholder="Short description of goals and scope..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Team Members (Comma separated)</label>
                    <input
                      type="text"
                      name="teamMembers"
                      value={formData.teamMembers}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="E.g., Alice, Bob, Sarah"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Tags (Comma separated)</label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="E.g., launch, design, v1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Attachments (Link/Text)</label>
                    <input
                      type="text"
                      name="attachments"
                      value={formData.attachments}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="Google Drive link etc."
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Notes</label>
                    <input
                      type="text"
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="Important side notes..."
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
                    Save Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: View Project Details Modal */}
      <AnimatePresence>
        {showViewModal && selectedProject && (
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
                    {selectedProject.category}
                  </span>
                  <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mt-2">
                    {selectedProject.name}
                  </h3>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-5 text-sm">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</h4>
                  <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {selectedProject.description || 'No description provided.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-y border-slate-100 dark:border-slate-800/60 py-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Priority</h4>
                    <p className="text-slate-800 dark:text-slate-200 mt-1 font-semibold flex items-center gap-1.5">
                      <FiAlertCircle className={
                        selectedProject.priority === 'Critical' || selectedProject.priority === 'High' ? 'text-red-500' : 'text-slate-500'
                      } />
                      {selectedProject.priority}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Status</h4>
                    <p className="text-slate-800 dark:text-slate-200 mt-1 font-semibold">
                      {selectedProject.status}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-sans">Start Date</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-medium">
                      {selectedProject.startDate ? new Date(selectedProject.startDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-sans">End Date</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-medium">
                      {selectedProject.endDate ? new Date(selectedProject.endDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-sans">Deadline</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-medium text-rose-500 flex items-center gap-1">
                      <FiCalendar /> {selectedProject.deadline ? new Date(selectedProject.deadline).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <FiUsers className="w-3.5 h-3.5" /> Team Members
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed font-semibold">
                      {selectedProject.teamMembers || 'Only you'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <FiClock className="w-3.5 h-3.5" /> Estimated Hours
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1 font-semibold">
                      {selectedProject.estimatedHours || 0} Hours
                    </p>
                  </div>
                </div>

                {(selectedProject.attachments || selectedProject.notes) && (
                  <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 space-y-3">
                    {selectedProject.attachments && (
                      <div className="flex items-start gap-2">
                        <FiPaperclip className="text-slate-400 mt-1 flex-shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Attachments</h4>
                          <a
                            href={selectedProject.attachments}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline break-all"
                          >
                            {selectedProject.attachments}
                          </a>
                        </div>
                      </div>
                    )}
                    {selectedProject.notes && (
                      <div className="flex items-start gap-2">
                        <FiFileText className="text-slate-400 mt-1 flex-shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Notes</h4>
                          <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5 leading-relaxed">
                            {selectedProject.notes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-1">
                    <span>Progress Percentage</span>
                    <span className="text-blue-600 dark:text-blue-400">{selectedProject.progressPercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${selectedProject.progressPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        openEditModal(selectedProject);
                        setShowViewModal(false);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase flex items-center gap-1"
                    >
                      <FiEdit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleArchive(selectedProject.id, selectedProject.name, !selectedProject.isArchived)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase flex items-center gap-1"
                    >
                      <FiArchive className="w-3.5 h-3.5" /> {selectedProject.isArchived ? 'Restore' : 'Archive'}
                    </button>
                    <button
                      onClick={() => handleDelete(selectedProject.id)}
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

export default Projects;
