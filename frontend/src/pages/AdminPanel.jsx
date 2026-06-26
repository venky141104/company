import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import API from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { FiShield, FiUser, FiTrash2, FiEdit, FiDatabase, FiSettings, FiActivity } from 'react-icons/fi';

const AdminPanel = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [dbInfo, setDbInfo] = useState({ mode: 'mysql', status: 'Online' });
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [newRole, setNewRole] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [usersRes, statsRes] = await Promise.all([
        API.get('/auth/users'),
        API.get('/dashboard/stats') // To check database mode
      ]);
      setUsers(usersRes.data);
      setDbInfo({
        mode: statsRes.data.dbStatus || 'mysql',
        status: statsRes.data.dbStatus === 'mysql' ? 'Online (Sequelize)' : 'JSON File Local Fallback'
      });
    } catch (err) {
      console.error(err);
      showToast('Unauthorized or unable to fetch admin metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleChange = async (userId) => {
    if (!newRole) return;
    try {
      // Modify user profile settings
      await API.put(`/auth/users/${userId}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      showToast('User role updated successfully.', 'success');
      setEditingUser(null);
      fetchAdminData(); // Refresh to confirm changes
    } catch (err) {
      console.error(err);
      showToast('Failed to modify user role.', 'error');
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (userId === currentUser.id) {
      showToast('You cannot delete your own administrative account!', 'warning');
      return;
    }
    if (!window.confirm(`Delete the user "${name}" and all their project folders permanently?`)) return;

    try {
      await API.delete(`/auth/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      showToast(`User "${name}" has been removed.`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to delete user.', 'error');
    }
  };

  if (loading) {
    return <Loading fullPage />;
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <FiShield className="text-blue-500" />
          Admin Panel
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Perform global administration, audit registered user accounts, and examine database storage configurations.
        </p>
      </div>

      {/* Grid: Server Health & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* DB Connection State */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiDatabase className="text-blue-500" /> Database Connection
          </h3>
          <div>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase">
              {dbInfo.mode === 'mysql' ? 'MySQL Database' : 'JSON File Engine'}
            </span>
            <p className="text-xs text-slate-500 mt-1">
              Active Storage State: <span className="font-bold text-emerald-500">{dbInfo.status}</span>
            </p>
          </div>
        </div>

        {/* User Count */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiUser className="text-blue-500" /> Registered Accounts
          </h3>
          <div>
            <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
              {users.length} Users
            </span>
            <p className="text-xs text-slate-500 mt-1">
              Active sessions tracked dynamically in memory.
            </p>
          </div>
        </div>

        {/* Server State */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiActivity className="text-blue-500" /> API Server Status
          </h3>
          <div>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase">
              HTTP: ONLINE
            </span>
            <p className="text-xs text-slate-500 mt-1">
              Endpoints: <span className="font-bold text-blue-500">http://localhost:5000</span>
            </p>
          </div>
        </div>
      </div>

      {/* Accounts Audit List */}
      <div className="glass-card rounded-3xl border border-slate-200/30 dark:border-slate-800/40 overflow-hidden shadow-lg p-6">
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Accounts Directory</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">User Details</th>
                <th className="py-3 px-4">Profession / Role</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Signup Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300 font-medium">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={u.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full border object-cover"
                    />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{u.name}</span>
                      <span className="text-[10px] text-slate-400">{u.organization || 'No Organization'}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {editingUser === u.id ? (
                      <div className="flex items-center gap-1.5">
                        <select
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                          className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded text-[10px] focus:outline-none"
                        >
                          <option value="">Select Role</option>
                          <option value="Student">Student</option>
                          <option value="Working Professional">Working Professional</option>
                          <option value="Freelancer">Freelancer</option>
                          <option value="Team Leader">Team Leader</option>
                          <option value="Faculty">Faculty</option>
                          <option value="Startup Founder">Startup Founder</option>
                          <option value="Admin">Admin</option>
                        </select>
                        <button
                          onClick={() => handleRoleChange(u.id)}
                          className="px-2 py-1 bg-blue-600 text-white rounded font-bold text-[9px] uppercase"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingUser(null)}
                          className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-500 rounded font-bold text-[9px] uppercase"
                        >
                          X
                        </button>
                      </div>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full font-bold uppercase text-[9px] ${
                        u.role === 'Admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {u.role}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-semibold">{u.email}</td>
                  <td className="py-3 px-4 text-slate-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingUser(u.id);
                          setNewRole(u.role);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-500"
                        title="Edit User Role"
                      >
                        <FiEdit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-red-50 text-slate-400 hover:text-red-500"
                        title="Delete User"
                        disabled={u.id === currentUser.id}
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
