import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';
import generateToken from '../utils/generateToken.js';

// Seed mock projects and tasks for demonstration!
const seedDemoData = async (userId) => {
  try {
    // 1. Create a demo Project
    const demoProject = await db.projects.create({
      name: '🚀 Project Nest Launch',
      description: 'The main workspace for managing the launch of the ProjectNest platform. Includes design reviews, testing pipelines, and marketing campaigns.',
      category: 'Launch & Strategy',
      status: 'Active',
      priority: 'Critical',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      startDate: new Date(),
      endDate: null,
      tags: 'SaaS, Launch, Vite, Tailwind',
      teamMembers: 'Alice Miller, David Craig, Sarah Connor',
      estimatedHours: 120,
      progressPercentage: 45,
      attachments: '',
      notes: 'Initial seed project. Keep updated weekly.',
      createdBy: userId
    });

    // 2. Create another Project (Archived for demonstration)
    await db.projects.create({
      name: '📁 Legacy Portal Research',
      description: 'Historical research and requirements gathering documents for building the next generation management system.',
      category: 'Research',
      status: 'Archived',
      priority: 'Low',
      deadline: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      tags: 'legacy, documentation',
      teamMembers: 'Bob Marley',
      estimatedHours: 40,
      progressPercentage: 100,
      attachments: '',
      notes: 'Archive for compliance audit.',
      createdBy: userId,
      isArchived: true
    });

    // 3. Create Tasks for Demo Project
    await db.tasks.create({
      title: '🎯 Design Portal User Interface',
      description: 'Create responsive glassmorphic dashboard designs, forms, and custom color variables using Tailwind CSS and Inter font.',
      projectId: demoProject.id,
      category: 'Design',
      status: 'Completed',
      priority: 'High',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      assignedUser: userId,
      estimatedHours: 16,
      tags: 'ui, ux, tailwind',
      notes: 'Approved by team lead',
      createdBy: userId
    });

    await db.tasks.create({
      title: '⚙️ Configure Node & Express REST API',
      description: 'Establish the server architecture, mount CORS policies, verify JSON parsing, and implement routing middleware handlers.',
      projectId: demoProject.id,
      category: 'Development',
      status: 'Completed',
      priority: 'Critical',
      deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      assignedUser: userId,
      estimatedHours: 24,
      tags: 'backend, express, api',
      notes: 'Running on port 5000',
      createdBy: userId
    });

    await db.tasks.create({
      title: '🛡️ Secure JWT Authentication System',
      description: 'Integrate bcrypt for password hashing, compile jwt tokens on signup/login, and write endpoint verification middlewares.',
      projectId: demoProject.id,
      category: 'Development',
      status: 'In Progress',
      priority: 'High',
      deadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      assignedUser: userId,
      estimatedHours: 12,
      tags: 'backend, jwt, security',
      notes: 'Using cookies or local storage for tokens',
      createdBy: userId
    });

    await db.tasks.create({
      title: '📊 Implement Recharts Progress Analytics',
      description: 'Add server-side queries for task completion, and render line, bar, and pie charts on the frontend dashboard.',
      projectId: demoProject.id,
      category: 'Analytics',
      status: 'Pending',
      priority: 'Medium',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      assignedUser: userId,
      estimatedHours: 8,
      tags: 'frontend, charting, recharts',
      notes: '',
      createdBy: userId
    });

    await db.tasks.create({
      title: '📅 Build Interactive Calendar Page',
      description: 'Render a monthly and weekly grid calendar displaying task deadlines and upcoming project launch dates.',
      projectId: demoProject.id,
      category: 'Feature',
      status: 'Pending',
      priority: 'Low',
      deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      assignedUser: userId,
      estimatedHours: 10,
      tags: 'frontend, calendar',
      notes: 'Need week/month toggle views',
      createdBy: userId
    });

    // Create a notification
    await db.notifications.create({
      userId,
      message: '🎉 Welcome to ProjectNest! We have seeded your account with a demo project and tasks.',
      type: 'success'
    });

    console.log(`🌱 Demo data seeded successfully for user: ${userId}`);
  } catch (error) {
    console.error('❌ Failed to seed demo data:', error);
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const {
    name,
    email,
    password,
    confirmPassword,
    phone,
    profession,
    organization,
    skills,
    experience,
    profilePicture,
    bio,
    role
  } = req.body;

  try {
    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const existingUser = await db.users.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Auto-promote first user or admin emails to Admin role
    let userRole = role || 'Student';
    if (email.toLowerCase().includes('admin') || email.toLowerCase() === 'admin@portal.com') {
      userRole = 'Admin';
    }

    // Default picture if empty
    const defaultPic = profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200';

    const user = await db.users.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || '',
      profession: profession || 'Developer',
      organization: organization || '',
      skills: skills || '',
      experience: experience || '',
      profilePicture: defaultPic,
      bio: bio || '',
      role: userRole
    });

    // Seed demo tasks for instant wow factor!
    await seedDemoData(user.id);

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      profession: user.profession,
      organization: user.organization,
      skills: user.skills,
      experience: user.experience,
      profilePicture: user.profilePicture,
      bio: user.bio,
      token: generateToken(user.id, user.role)
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await db.users.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      return res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profession: user.profession,
        organization: user.organization,
        skills: user.skills,
        experience: user.experience,
        profilePicture: user.profilePicture,
        bio: user.bio,
        token: generateToken(user.id, user.role)
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await db.users.findById(req.user.id);
    if (user) {
      // Don't send password
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  const { name, phone, profession, organization, skills, experience, profilePicture, bio, newPassword } = req.body;

  try {
    const user = await db.users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updates = {};
    if (name) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (profession !== undefined) updates.profession = profession;
    if (organization !== undefined) updates.organization = organization;
    if (skills !== undefined) updates.skills = skills;
    if (experience !== undefined) updates.experience = experience;
    if (profilePicture !== undefined) updates.profilePicture = profilePicture;
    if (bio !== undefined) updates.bio = bio;

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(newPassword, salt);
    }

    const updatedUser = await db.users.update(req.user.id, updates);
    const { password, ...safeUser } = updatedUser;
    
    // Add success notification
    await db.notifications.create({
      userId: req.user.id,
      message: '🔒 Your profile settings have been updated successfully.',
      type: 'info'
    });

    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const users = await db.users.findAll();
    
    // Enrich users with project and task counts
    const enrichedUsers = await Promise.all(
      users.map(async (u) => {
        const userProjects = await db.projects.findAll({ createdBy: u.id });
        const userTasks = await db.tasks.findAll({ createdBy: u.id });
        const { password, ...safeUser } = u;
        return {
          ...safeUser,
          projectCount: userProjects.length,
          taskCount: userTasks.length
        };
      })
    );

    res.json(enrichedUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user & all assets (Admin only)
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await db.users.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Cascades are handled inside db.js delete or manually:
    // Delete all projects created by user
    const projects = await db.projects.findAll({ createdBy: req.params.id });
    for (const p of projects) {
      await db.projects.delete(p.id);
    }

    // Delete tasks created by user
    const tasks = await db.tasks.findAll({ createdBy: req.params.id });
    for (const t of tasks) {
      await db.tasks.delete(t.id);
    }

    await db.users.delete(req.params.id);
    res.json({ message: 'User and all related projects and tasks deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/auth/users/:id/role
// @access  Private/Admin
export const updateUserRole = async (req, res) => {
  const { role } = req.body;
  try {
    const user = await db.users.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!role) {
      return res.status(400).json({ message: 'Please provide a role' });
    }
    const updatedUser = await db.users.update(req.params.id, { role });
    const { password, ...safeUser } = updatedUser;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logoutUser = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};
