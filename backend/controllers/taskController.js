import { db } from '../config/db.js';

// Helper to update progress percentage of a project
const updateProjectProgress = async (projectId) => {
  try {
    if (!projectId) return;
    const projectTasks = await db.tasks.findAll({ projectId, isArchived: false });
    if (projectTasks.length === 0) {
      await db.projects.update(projectId, { progressPercentage: 0 });
      return;
    }
    const completedTasks = projectTasks.filter(t => t.status === 'Completed').length;
    const progress = Math.round((completedTasks / projectTasks.length) * 100);
    await db.projects.update(projectId, { progressPercentage: progress });
  } catch (error) {
    console.error('Error updating project progress:', error);
  }
};

// @desc    Get all tasks for current user
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res) => {
  try {
    const isArchived = req.query.archived === 'true';
    const filters = {
      createdBy: req.user.id,
      isArchived,
      projectId: req.query.projectId,
      assignedUser: req.query.assignedUser,
      search: req.query.search,
      status: req.query.status,
      priority: req.query.priority,
      category: req.query.category
    };

    const tasks = await db.tasks.findAll(filters);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res) => {
  try {
    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to view this task' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res) => {
  try {
    const { title, projectId } = req.body;
    if (!title || !projectId) {
      return res.status(400).json({ message: 'Task title and Project ID are required' });
    }

    const taskData = {
      ...req.body,
      createdBy: req.user.id
    };

    const task = await db.tasks.create(taskData);
    
    // Update progress
    await updateProjectProgress(projectId);

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `➕ Task "${task.title}" has been created.`,
      type: 'success'
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  try {
    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to modify this task' });
    }

    const updated = await db.tasks.update(req.params.id, req.body);
    
    // Update progress for both old and new projects if changed
    await updateProjectProgress(task.projectId);
    if (req.body.projectId && req.body.projectId !== task.projectId) {
      await updateProjectProgress(req.body.projectId);
    }

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `✏️ Task "${updated.title}" has been updated.`,
      type: 'info'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res) => {
  try {
    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await db.tasks.delete(req.params.id);
    
    // Update progress
    await updateProjectProgress(task.projectId);

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `🗑️ Task "${task.title}" was permanently deleted.`,
      type: 'warning'
    });

    res.json({ message: 'Task removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task status specifically (Kanban board)
// @route   PATCH /api/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to change this status' });
    }

    const updated = await db.tasks.update(req.params.id, { status });
    
    // Update parent project progress
    await updateProjectProgress(task.projectId);

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `🔄 Task "${task.title}" status changed to "${status}".`,
      type: 'info'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Archive task
// @route   PATCH /api/tasks/:id/archive
// @access  Private
export const archiveTask = async (req, res) => {
  try {
    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await db.tasks.update(req.params.id, { isArchived: true });
    
    await updateProjectProgress(task.projectId);

    await db.notifications.create({
      userId: req.user.id,
      message: `📦 Task "${task.title}" has been archived.`,
      type: 'info'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restore task
// @route   PATCH /api/tasks/:id/restore
// @access  Private
export const restoreTask = async (req, res) => {
  try {
    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await db.tasks.update(req.params.id, { isArchived: false });
    
    await updateProjectProgress(task.projectId);

    await db.notifications.create({
      userId: req.user.id,
      message: `♻️ Task "${task.title}" has been restored.`,
      type: 'success'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Duplicate task
// @route   POST /api/tasks/:id/duplicate
// @access  Private
export const duplicateTask = async (req, res) => {
  try {
    const task = await db.tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const dupTaskData = {
      ...task,
      title: `Copy of ${task.title}`,
      createdAt: undefined,
      updatedAt: undefined,
      id: undefined
    };

    const newTask = await db.tasks.create(dupTaskData);
    
    await updateProjectProgress(task.projectId);

    await db.notifications.create({
      userId: req.user.id,
      message: `📋 Task "${task.title}" has been duplicated.`,
      type: 'success'
    });

    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
