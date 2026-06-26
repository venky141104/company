import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiAlertCircle, FiCheck, FiBriefcase, FiAlignLeft, FiActivity } from 'react-icons/fi';
import API from '../services/api';

const AddTask = () => {
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [loading, setLoading] = useState(false);

  // Validation States
  const [titleError, setTitleError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Real-time validation checkers
  const validateTitle = (val) => {
    if (!val.trim()) {
      setTitleError('Task title is required');
      return false;
    }
    setTitleError('');
    return true;
  };

  const validateDescription = (val) => {
    if (!val.trim()) {
      setDescriptionError('Description is required');
      return false;
    }
    if (val.trim().length < 20) {
      setDescriptionError(`Description must be at least 20 characters long (currently ${val.length} characters)`);
      return false;
    }
    setDescriptionError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const isTitleValid = validateTitle(title);
    const isDescValid = validateDescription(description);

    if (!isTitleValid || !isDescValid) {
      return;
    }

    setLoading(true);
    try {
      await API.post('/tasks', { title, description, status });
      navigate('/');
    } catch (err) {
      console.error(err);
      setSubmitError(
        err.response?.data?.message || 'Failed to create task. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-6 transition-colors duration-150"
      >
        <FiArrowLeft className="w-4 h-4" />
        <span>Back to Board</span>
      </Link>

      <div className="glass-card rounded-3xl p-6 md:p-8 border border-white/20 dark:border-slate-800/40">
        
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Create New Task
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Add a new item to your project board with explicit details.
          </p>
        </div>

        {submitError && (
          <div className="flex items-center space-x-2.5 p-4 mb-6 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-sm animate-fade-in">
            <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Task Title
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-slate-500">
                <FiBriefcase className="w-5 h-5" />
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) validateTitle(e.target.value);
                }}
                onBlur={(e) => validateTitle(e.target.value)}
                className={`w-full glass-input pl-10 ${
                  titleError ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''
                }`}
                placeholder="e.g., Implement OAuth Authentication"
                required
              />
            </div>
            {titleError && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-2 flex items-center">
                <FiAlertCircle className="mr-1 flex-shrink-0" />
                {titleError}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Description
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-slate-400 dark:text-slate-500">
                <FiAlignLeft className="w-5 h-5" />
              </span>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (descriptionError) validateDescription(e.target.value);
                }}
                onBlur={(e) => validateDescription(e.target.value)}
                rows="5"
                className={`w-full glass-input pl-10 resize-none ${
                  descriptionError ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''
                }`}
                placeholder="Provide a detailed description of the task requirements (minimum 20 characters)..."
                required
              />
            </div>
            <div className="flex justify-between items-center mt-2">
              {descriptionError ? (
                <p className="text-xs text-red-500 dark:text-red-400 flex items-center">
                  <FiAlertCircle className="mr-1 flex-shrink-0" />
                  {descriptionError}
                </p>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Minimum 20 characters required.
                </span>
              )}
              <span className={`text-xs font-semibold ${
                description.length < 20 ? 'text-slate-400' : 'text-emerald-500'
              }`}>
                {description.length} chars
              </span>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Initial Status
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-slate-500">
                <FiActivity className="w-5 h-5" />
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full glass-input pl-10 appearance-none bg-transparent cursor-pointer"
              >
                <option value="Pending" className="dark:bg-slate-900">Pending</option>
                <option value="In Progress" className="dark:bg-slate-900">In Progress</option>
                <option value="Completed" className="dark:bg-slate-900">Completed</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-secondary-dark text-white font-semibold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300 glass-button flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <FiCheck className="w-5 h-5" />
                  <span>Submit Task</span>
                </>
              )}
            </button>
            <Link
              to="/"
              className="flex-1 py-3 text-center border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 active:scale-95 transition-all duration-150"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTask;
