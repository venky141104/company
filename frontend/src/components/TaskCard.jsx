import React, { useState } from 'react';
import { FiCheckCircle, FiTrash2, FiClock, FiPlay } from 'react-icons/fi';

const TaskCard = ({ task, onUpdateStatus, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  // Status color mappings
  const getStatusStyles = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'In Progress':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'Pending':
      default:
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleDeleteClick = () => {
    setIsDeleting(true);
  };

  const handleConfirmDelete = () => {
    onDelete(task._id);
    setIsDeleting(false);
  };

  const handleCancelDelete = () => {
    setIsDeleting(false);
  };

  return (
    <div className="group relative glass-card rounded-2xl p-5 hover:translate-y-[-4px] hover:shadow-xl dark:hover:shadow-indigo-950/10 transition-all duration-300 animate-fade-in flex flex-col justify-between min-h-[220px]">
      
      {/* Delete Confirmation Overlay */}
      {isDeleting && (
        <div className="absolute inset-0 bg-slate-900/90 dark:bg-slate-950/95 backdrop-blur-sm rounded-2xl p-5 flex flex-col justify-between z-10 animate-fade-in text-white">
          <div>
            <h4 className="text-lg font-bold text-red-400">Delete Task?</h4>
            <p className="text-xs text-slate-300 mt-2">
              Are you sure you want to delete "{task.title}"? This action cannot be undone.
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleConfirmDelete}
              className="flex-1 py-2 rounded-lg text-xs font-semibold bg-red-500 hover:bg-red-600 transition-colors"
            >
              Yes, Delete
            </button>
            <button
              onClick={handleCancelDelete}
              className="flex-1 py-2 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div>
        <div className="flex justify-between items-start mb-3">
          <span className={`text-xs px-2.5 py-1 font-semibold rounded-full border ${getStatusStyles(task.status)}`}>
            {task.status}
          </span>
          <span className="flex items-center text-xs text-slate-400 dark:text-slate-500">
            <FiClock className="mr-1.5" />
            {formatDate(task.createdAt)}
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary dark:group-hover:text-blue-400 transition-colors duration-200 line-clamp-1 mb-2">
          {task.title}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
          {task.description}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-auto">
        <div className="flex space-x-1.5">
          {task.status !== 'Completed' && (
            <>
              {task.status === 'Pending' && (
                <button
                  onClick={() => onUpdateStatus(task._id, 'In Progress')}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 active:scale-95 transition-all"
                  title="Move to In Progress"
                >
                  <FiPlay className="w-3.5 h-3.5" />
                  <span>Start</span>
                </button>
              )}
              <button
                onClick={() => onUpdateStatus(task._id, 'Completed')}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 active:scale-95 transition-all"
                title="Complete Task"
              >
                <FiCheckCircle className="w-3.5 h-3.5" />
                <span>Complete</span>
              </button>
            </>
          )}
        </div>
        <button
          onClick={handleDeleteClick}
          className="flex items-center justify-center p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all ml-auto"
          title="Delete Task"
        >
          <FiTrash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
