import { Sequelize, DataTypes, Op } from 'sequelize';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');

let dbMode = 'json';
let sequelize = null;

// Sequelize models definitions
let UserModel, ProjectModel, TaskModel, NotificationModel;

// Helper to generate unique string ID
const generateId = () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36);

// JSON File Database Helper Functions
const initJsonDb = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Ensure files exist
    const checkAndCreate = async (filePath) => {
      try {
        await fs.access(filePath);
      } catch {
        await fs.writeFile(filePath, JSON.stringify([], null, 2));
      }
    };

    await checkAndCreate(USERS_FILE);
    await checkAndCreate(PROJECTS_FILE);
    await checkAndCreate(TASKS_FILE);
    await checkAndCreate(NOTIFICATIONS_FILE);
    
    console.log('📂 Local JSON Database initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize JSON database:', error);
  }
};

const readJson = async (filePath) => {
  const data = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(data);
};

const writeJson = async (filePath, data) => {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
};

// Main Database Connect Function
export const connectDB = async () => {
  try {
    console.log('🔄 Attempting to connect to MySQL database via Sequelize...');
    
    sequelize = new Sequelize(
      process.env.DB_NAME || 'projectnest',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false,
        dialectOptions: {
          connectTimeout: 5000 // 5 seconds timeout
        }
      }
    );

    await sequelize.authenticate();
    dbMode = 'mysql';
    console.log('🚀 MySQL Connected successfully (Sequelize)');

    // Define Models
    UserModel = sequelize.define('User', {
      id: { type: DataTypes.STRING, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, unique: true, allowNull: false },
      password: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING },
      profession: { type: DataTypes.STRING },
      organization: { type: DataTypes.STRING },
      skills: { type: DataTypes.TEXT },
      experience: { type: DataTypes.TEXT },
      profilePicture: { type: DataTypes.TEXT },
      bio: { type: DataTypes.TEXT },
      role: { type: DataTypes.STRING, defaultValue: 'Student' }
    });

    ProjectModel = sequelize.define('Project', {
      id: { type: DataTypes.STRING, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT },
      category: { type: DataTypes.STRING },
      status: { type: DataTypes.STRING, defaultValue: 'Planning' },
      priority: { type: DataTypes.STRING, defaultValue: 'Medium' },
      deadline: { type: DataTypes.DATE },
      startDate: { type: DataTypes.DATE },
      endDate: { type: DataTypes.DATE },
      tags: { type: DataTypes.TEXT },
      teamMembers: { type: DataTypes.TEXT },
      estimatedHours: { type: DataTypes.FLOAT, defaultValue: 0 },
      progressPercentage: { type: DataTypes.INTEGER, defaultValue: 0 },
      attachments: { type: DataTypes.TEXT },
      notes: { type: DataTypes.TEXT },
      createdBy: { type: DataTypes.STRING },
      isArchived: { type: DataTypes.BOOLEAN, defaultValue: false }
    });

    TaskModel = sequelize.define('Task', {
      id: { type: DataTypes.STRING, primaryKey: true },
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT },
      projectId: { type: DataTypes.STRING, allowNull: false },
      category: { type: DataTypes.STRING },
      status: { type: DataTypes.STRING, defaultValue: 'Pending' },
      priority: { type: DataTypes.STRING, defaultValue: 'Medium' },
      deadline: { type: DataTypes.DATE },
      assignedUser: { type: DataTypes.STRING },
      estimatedHours: { type: DataTypes.FLOAT, defaultValue: 0 },
      tags: { type: DataTypes.TEXT },
      notes: { type: DataTypes.TEXT },
      attachments: { type: DataTypes.TEXT },
      createdBy: { type: DataTypes.STRING },
      isArchived: { type: DataTypes.BOOLEAN, defaultValue: false }
    });

    NotificationModel = sequelize.define('Notification', {
      id: { type: DataTypes.STRING, primaryKey: true },
      userId: { type: DataTypes.STRING, allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: false },
      type: { type: DataTypes.STRING },
      isRead: { type: DataTypes.BOOLEAN, defaultValue: false }
    });

    // Associations
    ProjectModel.hasMany(TaskModel, { foreignKey: 'projectId', onDelete: 'CASCADE' });
    TaskModel.belongsTo(ProjectModel, { foreignKey: 'projectId' });

    // Sync models
    await sequelize.sync({ alter: true });
    console.log('✅ Sequelize Models Synced');

  } catch (error) {
    console.warn('⚠️ MySQL connection failed. Switching to Local JSON Database Fallback...');
    console.warn(`Reason: ${error.message}`);
    dbMode = 'json';
    await initJsonDb();
  }
};

// Unified Repository API
export const db = {
  getMode: () => dbMode,
  
  users: {
    create: async (data) => {
      const id = generateId();
      const timestamp = new Date();
      if (dbMode === 'mysql') {
        const user = await UserModel.create({ id, ...data });
        return user.toJSON();
      } else {
        const list = await readJson(USERS_FILE);
        const newUser = { id, ...data, createdAt: timestamp, updatedAt: timestamp };
        list.push(newUser);
        await writeJson(USERS_FILE, list);
        return newUser;
      }
    },
    findByEmail: async (email) => {
      if (dbMode === 'mysql') {
        const user = await UserModel.findOne({ where: { email: email.toLowerCase() } });
        return user ? user.toJSON() : null;
      } else {
        const list = await readJson(USERS_FILE);
        const user = list.find(u => u.email.toLowerCase() === email.toLowerCase());
        return user || null;
      }
    },
    findById: async (id) => {
      if (dbMode === 'mysql') {
        const user = await UserModel.findByPk(id);
        return user ? user.toJSON() : null;
      } else {
        const list = await readJson(USERS_FILE);
        const user = list.find(u => u.id === id);
        return user || null;
      }
    },
    findAll: async () => {
      if (dbMode === 'mysql') {
        const users = await UserModel.findAll();
        return users.map(u => u.toJSON());
      } else {
        return await readJson(USERS_FILE);
      }
    },
    update: async (id, data) => {
      if (dbMode === 'mysql') {
        await UserModel.update(data, { where: { id } });
        const user = await UserModel.findByPk(id);
        return user ? user.toJSON() : null;
      } else {
        const list = await readJson(USERS_FILE);
        const idx = list.findIndex(u => u.id === id);
        if (idx === -1) return null;
        list[idx] = { ...list[idx], ...data, updatedAt: new Date() };
        await writeJson(USERS_FILE, list);
        return list[idx];
      }
    },
    delete: async (id) => {
      if (dbMode === 'mysql') {
        return await UserModel.destroy({ where: { id } });
      } else {
        const list = await readJson(USERS_FILE);
        const filtered = list.filter(u => u.id !== id);
        await writeJson(USERS_FILE, filtered);
        return list.length !== filtered.length;
      }
    }
  },

  projects: {
    create: async (data) => {
      const id = generateId();
      const timestamp = new Date();
      if (dbMode === 'mysql') {
        const project = await ProjectModel.create({ id, ...data });
        return project.toJSON();
      } else {
        const list = await readJson(PROJECTS_FILE);
        const newProj = {
          id,
          name: data.name,
          description: data.description || '',
          category: data.category || 'General',
          status: data.status || 'Planning',
          priority: data.priority || 'Medium',
          deadline: data.deadline ? new Date(data.deadline) : null,
          startDate: data.startDate ? new Date(data.startDate) : null,
          endDate: data.endDate ? new Date(data.endDate) : null,
          tags: data.tags || '',
          teamMembers: data.teamMembers || '',
          estimatedHours: Number(data.estimatedHours) || 0,
          progressPercentage: Number(data.progressPercentage) || 0,
          attachments: data.attachments || '',
          notes: data.notes || '',
          createdBy: data.createdBy,
          isArchived: data.isArchived || false,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        list.push(newProj);
        await writeJson(PROJECTS_FILE, list);
        return newProj;
      }
    },
    findById: async (id) => {
      if (dbMode === 'mysql') {
        const proj = await ProjectModel.findByPk(id);
        return proj ? proj.toJSON() : null;
      } else {
        const list = await readJson(PROJECTS_FILE);
        return list.find(p => p.id === id) || null;
      }
    },
    findAll: async (filters = {}) => {
      const { createdBy, isArchived, search, status, priority, category } = filters;
      if (dbMode === 'mysql') {
        const whereClause = {};
        if (createdBy) whereClause.createdBy = createdBy;
        if (isArchived !== undefined) whereClause.isArchived = isArchived;
        if (status && status !== 'All') whereClause.status = status;
        if (priority && priority !== 'All') whereClause.priority = priority;
        if (category && category !== 'All') whereClause.category = category;
        
        if (search) {
          whereClause[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { description: { [Op.like]: `%${search}%` } },
            { tags: { [Op.like]: `%${search}%` } }
          ];
        }
        
        const list = await ProjectModel.findAll({ where: whereClause, order: [['createdAt', 'DESC']] });
        return list.map(p => p.toJSON());
      } else {
        let list = await readJson(PROJECTS_FILE);
        if (createdBy) list = list.filter(p => p.createdBy === createdBy);
        if (isArchived !== undefined) list = list.filter(p => p.isArchived === !!isArchived);
        if (status && status !== 'All') list = list.filter(p => p.status === status);
        if (priority && priority !== 'All') list = list.filter(p => p.priority === priority);
        if (category && category !== 'All') list = list.filter(p => p.category === category);
        
        if (search) {
          const s = search.toLowerCase();
          list = list.filter(p => 
            p.name.toLowerCase().includes(s) || 
            p.description.toLowerCase().includes(s) || 
            p.tags.toLowerCase().includes(s)
          );
        }
        
        // Sort descending by default
        return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    },
    update: async (id, data) => {
      if (dbMode === 'mysql') {
        await ProjectModel.update(data, { where: { id } });
        const proj = await ProjectModel.findByPk(id);
        return proj ? proj.toJSON() : null;
      } else {
        const list = await readJson(PROJECTS_FILE);
        const idx = list.findIndex(p => p.id === id);
        if (idx === -1) return null;
        list[idx] = { ...list[idx], ...data, updatedAt: new Date() };
        await writeJson(PROJECTS_FILE, list);
        return list[idx];
      }
    },
    delete: async (id) => {
      if (dbMode === 'mysql') {
        return await ProjectModel.destroy({ where: { id } });
      } else {
        const list = await readJson(PROJECTS_FILE);
        const filtered = list.filter(p => p.id !== id);
        await writeJson(PROJECTS_FILE, filtered);
        // Also cascade delete tasks associated with this project
        const tasks = await readJson(TASKS_FILE);
        const remainingTasks = tasks.filter(t => t.projectId !== id);
        await writeJson(TASKS_FILE, remainingTasks);
        return list.length !== filtered.length;
      }
    }
  },

  tasks: {
    create: async (data) => {
      const id = generateId();
      const timestamp = new Date();
      if (dbMode === 'mysql') {
        const task = await TaskModel.create({ id, ...data });
        return task.toJSON();
      } else {
        const list = await readJson(TASKS_FILE);
        const newTask = {
          id,
          title: data.title,
          description: data.description || '',
          projectId: data.projectId,
          category: data.category || 'Development',
          status: data.status || 'Pending',
          priority: data.priority || 'Medium',
          deadline: data.deadline ? new Date(data.deadline) : null,
          assignedUser: data.assignedUser || '',
          estimatedHours: Number(data.estimatedHours) || 0,
          tags: data.tags || '',
          notes: data.notes || '',
          attachments: data.attachments || '',
          createdBy: data.createdBy,
          isArchived: data.isArchived || false,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        list.push(newTask);
        await writeJson(TASKS_FILE, list);
        return newTask;
      }
    },
    findById: async (id) => {
      if (dbMode === 'mysql') {
        const task = await TaskModel.findByPk(id);
        return task ? task.toJSON() : null;
      } else {
        const list = await readJson(TASKS_FILE);
        return list.find(t => t.id === id) || null;
      }
    },
    findAll: async (filters = {}) => {
      const { createdBy, projectId, assignedUser, isArchived, search, status, priority, category } = filters;
      if (dbMode === 'mysql') {
        const whereClause = {};
        if (createdBy) whereClause.createdBy = createdBy;
        if (projectId) whereClause.projectId = projectId;
        if (assignedUser) whereClause.assignedUser = assignedUser;
        if (isArchived !== undefined) whereClause.isArchived = isArchived;
        if (status && status !== 'All') whereClause.status = status;
        if (priority && priority !== 'All') whereClause.priority = priority;
        if (category && category !== 'All') whereClause.category = category;
        
        if (search) {
          whereClause[Op.or] = [
            { title: { [Op.like]: `%${search}%` } },
            { description: { [Op.like]: `%${search}%` } },
            { tags: { [Op.like]: `%${search}%` } }
          ];
        }
        
        const list = await TaskModel.findAll({ where: whereClause, order: [['createdAt', 'DESC']] });
        return list.map(t => t.toJSON());
      } else {
        let list = await readJson(TASKS_FILE);
        if (createdBy) list = list.filter(t => t.createdBy === createdBy);
        if (projectId) list = list.filter(t => t.projectId === projectId);
        if (assignedUser) list = list.filter(t => t.assignedUser === assignedUser);
        if (isArchived !== undefined) list = list.filter(t => t.isArchived === !!isArchived);
        if (status && status !== 'All') list = list.filter(t => t.status === status);
        if (priority && priority !== 'All') list = list.filter(t => t.priority === priority);
        if (category && category !== 'All') list = list.filter(t => t.category === category);
        
        if (search) {
          const s = search.toLowerCase();
          list = list.filter(t => 
            t.title.toLowerCase().includes(s) || 
            t.description.toLowerCase().includes(s) || 
            t.tags.toLowerCase().includes(s)
          );
        }
        
        return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    },
    update: async (id, data) => {
      if (dbMode === 'mysql') {
        await TaskModel.update(data, { where: { id } });
        const task = await TaskModel.findByPk(id);
        return task ? task.toJSON() : null;
      } else {
        const list = await readJson(TASKS_FILE);
        const idx = list.findIndex(t => t.id === id);
        if (idx === -1) return null;
        list[idx] = { ...list[idx], ...data, updatedAt: new Date() };
        await writeJson(TASKS_FILE, list);
        return list[idx];
      }
    },
    delete: async (id) => {
      if (dbMode === 'mysql') {
        return await TaskModel.destroy({ where: { id } });
      } else {
        const list = await readJson(TASKS_FILE);
        const filtered = list.filter(t => t.id !== id);
        await writeJson(TASKS_FILE, filtered);
        return list.length !== filtered.length;
      }
    }
  },

  notifications: {
    create: async (data) => {
      const id = generateId();
      const timestamp = new Date();
      if (dbMode === 'mysql') {
        const notif = await NotificationModel.create({ id, ...data });
        return notif.toJSON();
      } else {
        const list = await readJson(NOTIFICATIONS_FILE);
        const newNotif = {
          id,
          userId: data.userId,
          message: data.message,
          type: data.type || 'info',
          isRead: false,
          createdAt: timestamp
        };
        list.push(newNotif);
        await writeJson(NOTIFICATIONS_FILE, list);
        return newNotif;
      }
    },
    findAll: async (userId) => {
      if (dbMode === 'mysql') {
        const list = await NotificationModel.findAll({ where: { userId }, order: [['createdAt', 'DESC']] });
        return list.map(n => n.toJSON());
      } else {
        const list = await readJson(NOTIFICATIONS_FILE);
        return list.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    },
    markAsRead: async (id) => {
      if (dbMode === 'mysql') {
        await NotificationModel.update({ isRead: true }, { where: { id } });
        const notif = await NotificationModel.findByPk(id);
        return notif ? notif.toJSON() : null;
      } else {
        const list = await readJson(NOTIFICATIONS_FILE);
        const idx = list.findIndex(n => n.id === id);
        if (idx === -1) return null;
        list[idx].isRead = true;
        await writeJson(NOTIFICATIONS_FILE, list);
        return list[idx];
      }
    },
    markAllAsRead: async (userId) => {
      if (dbMode === 'mysql') {
        await NotificationModel.update({ isRead: true }, { where: { userId } });
        return true;
      } else {
        const list = await readJson(NOTIFICATIONS_FILE);
        const updated = list.map(n => n.userId === userId ? { ...n, isRead: true } : n);
        await writeJson(NOTIFICATIONS_FILE, updated);
        return true;
      }
    }
  }
};
