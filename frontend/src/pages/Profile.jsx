import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FiUser, FiMail, FiPhone, FiBookOpen, FiBriefcase, FiCompass, FiLock, FiFileText } from 'react-icons/fi';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('info'); // 'info' or 'password'
  
  // Profile Info state
  const [infoForm, setInfoForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    skills: user?.skills || '',
    experience: user?.experience || '',
    bio: user?.bio || '',
    profilePicture: user?.profilePicture || ''
  });

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  const [submitting, setSubmitting] = useState(false);

  const handleInfoChange = (e) => {
    const { name, value } = e.target;
    setInfoForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    if (!infoForm.name || !infoForm.email) {
      showToast('Name and Email are required', 'warning');
      return;
    }

    setSubmitting(true);
    const res = await updateProfile(infoForm);
    setSubmitting(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const { newPassword, confirmNewPassword } = passwordForm;

    if (!newPassword || !confirmNewPassword) {
      showToast('Please fill in password fields', 'warning');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }

    setSubmitting(true);
    const res = await updateProfile({ newPassword });
    setSubmitting(false);

    if (res.success) {
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          Profile Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Customize your public profile card, email preferences, and account security details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 flex flex-col items-center text-center justify-between min-h-[420px]">
          <div className="w-full flex flex-col items-center">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl relative mb-4">
              <img
                src={infoForm.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                alt="Profile Avatar"
                className="w-full h-full object-cover"
              />
            </div>

            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{user?.name}</h3>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider mt-0.5">
              {user?.role}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : '2026'}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 px-2 italic leading-relaxed max-w-xs">
              "{user?.bio || 'No biography written yet. Introduce yourself to the team!'}"
            </p>
          </div>

          {/* Skills Badges */}
          <div className="w-full border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-6">
            <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2.5">
              Acquired Skills
            </h4>
            <div className="flex flex-wrap justify-center gap-1.5">
              {user?.skills ? (
                user.skills.split(',').map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] font-extrabold bg-blue-500/10 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-2.5 py-1 rounded-md"
                  >
                    {skill.trim()}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-slate-400 italic">None added yet</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Edit Tabs */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 flex flex-col justify-between">
          <div>
            {/* Tabs Selector */}
            <div className="flex border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-6">
              <button
                onClick={() => setActiveTab('info')}
                className={`px-4 py-2 font-bold text-xs uppercase tracking-wide border-b-2 transition-all ${
                  activeTab === 'info'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                Edit Information
              </button>
              <button
                onClick={() => setActiveTab('password')}
                className={`px-4 py-2 font-bold text-xs uppercase tracking-wide border-b-2 transition-all ${
                  activeTab === 'password'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                Change Password
              </button>
            </div>

            {/* TAB 1: Profile Info Form */}
            {activeTab === 'info' && (
              <form onSubmit={handleInfoSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Full Name *</label>
                    <div className="relative">
                      <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        name="name"
                        value={infoForm.name}
                        onChange={handleInfoChange}
                        className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Email Address *</label>
                    <div className="relative">
                      <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        name="email"
                        value={infoForm.email}
                        onChange={handleInfoChange}
                        className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Phone Number</label>
                    <div className="relative">
                      <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        name="phone"
                        value={infoForm.phone}
                        onChange={handleInfoChange}
                        className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Organization / College</label>
                    <div className="relative">
                      <FiBookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        name="organization"
                        value={infoForm.organization}
                        onChange={handleInfoChange}
                        className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Experience (Brief description)</label>
                    <div className="relative">
                      <FiCompass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        name="experience"
                        value={infoForm.experience}
                        onChange={handleInfoChange}
                        className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Profile Picture URL</label>
                    <input
                      type="text"
                      name="profilePicture"
                      value={infoForm.profilePicture}
                      onChange={handleInfoChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Skills (Comma separated list)</label>
                  <input
                    type="text"
                    name="skills"
                    value={infoForm.skills}
                    onChange={handleInfoChange}
                    className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Short Bio</label>
                  <textarea
                    name="bio"
                    value={infoForm.bio}
                    onChange={handleInfoChange}
                    rows="3"
                    className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none dark:text-slate-100 resize-none"
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 active:scale-95 transition-all duration-150"
                  >
                    {submitting ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: Change Password Form */}
            {activeTab === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">New Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Confirm New Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      name="confirmNewPassword"
                      value={passwordForm.confirmNewPassword}
                      onChange={handlePasswordChange}
                      className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none dark:text-slate-100"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 active:scale-95 transition-all duration-150"
                  >
                    {submitting ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
