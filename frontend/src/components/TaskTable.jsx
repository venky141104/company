import React, { useState } from 'react';
import { FiCheckCircle, FiTrash2, FiClock, FiPlay } from 'react-icons/fi';

const TaskTable = ({ tasks, onUpdateStatus, onDelete }) => {
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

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

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md">
      <table className="w-full text-left border-collapse bg-white/70 dark:bg-slate-900/65 backdrop-blur-lg">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider bg-slate-50/50 dark:bg-slate-950/20">
            <th className="px-6 py-4">Task</th>
            <th className="px-6 py-4">Description</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Created At</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
          {tasks.map((task) => (
            <tr
              key={task._id}
              className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors duration-150 text-slate-700 dark:text-slate-200"
            >
              {/* Task Title */}
              <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white max-w-[200px] truncate">
                {task.title}
              </td>

              {/* Task Description */}
              <td className="px-6 py-4 max-w-[320px] truncate text-slate-500 dark:text-slate-400">
                {task.description}
              </td>

              {/* Status Badge */}
              <td className="px-6 py-4">
                <span className={`inline-block text-xs px-2.5 py-1 font-semibold rounded-full border ${getStatusStyles(task.status)}`}>
                  {task.status}
                </span>
              </td>

              {/* Date */}
              <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                <span className="flex items-center">
                  <FiClock className="mr-1.5" />
                  {formatDate(task.createdAt)}
                </span>
              </td>

              {/* Actions */}
              <td className="px-6 py-4 text-right">
                {deleteConfirmId === task._id ? (
                  <div className="flex items-center justify-end space-x-2">
                    <span className="text-xs text-red-500 font-medium">Delete?</span>
                    <button
                      onClick={() => {
                        onDelete(task._id);
                        setDeleteConfirmId(null);
                      }}
                      className="px-2.5 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-semibold"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-xs font-semibold"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-end space-x-1.5">
                    {task.status !== 'Completed' && (
                      <>
                        {task.status === 'Pending' && (
                          <button
                            onClick={() => onUpdateStatus(task._id, 'In Progress')}
                            className="flex items-center space-x-1 p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 active:scale-95 transition-all"
                            title="Start Task"
                          >
                            <FiPlay className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onUpdateStatus(task._id, 'Completed')}
                          className="flex items-center space-x-1 p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 active:scale-95 transition-all"
                          title="Complete Task"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => setDeleteConfirmId(task._id)}
                      className="flex items-center justify-center p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                      title="Delete Task"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;
