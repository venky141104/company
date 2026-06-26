import { db } from '../config/db.js';

// @desc    Get all projects for current user
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res) => {
  try {
    const isArchived = req.query.archived === 'true';
    const filters = {
      createdBy: req.user.id,
      isArchived,
      search: req.query.search,
      status: req.query.status,
      priority: req.query.priority,
      category: req.query.category
    };

    const projects = await db.projects.findAll(filters);
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req, res) => {
  try {
    const project = await db.projects.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to view this project' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const projectData = {
      ...req.body,
      createdBy: req.user.id
    };

    const project = await db.projects.create(projectData);

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `📁 Project "${project.name}" has been created.`,
      type: 'success'
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res) => {
  try {
    const project = await db.projects.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to modify this project' });
    }

    const updated = await db.projects.update(req.params.id, req.body);

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `✏️ Project "${updated.name}" has been updated.`,
      type: 'info'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res) => {
  try {
    const project = await db.projects.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await db.projects.delete(req.params.id);

    // Create Notification
    await db.notifications.create({
      userId: req.user.id,
      message: `🗑️ Project "${project.name}" was permanently deleted.`,
      type: 'warning'
    });

    res.json({ message: 'Project and all associated tasks deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Archive project
// @route   PATCH /api/projects/:id/archive
// @access  Private
export const archiveProject = async (req, res) => {
  try {
    const project = await db.projects.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await db.projects.update(req.params.id, { isArchived: true });

    // Archive all tasks of this project
    const tasks = await db.tasks.findAll({ projectId: req.params.id });
    for (const t of tasks) {
      await db.tasks.update(t.id, { isArchived: true });
    }

    await db.notifications.create({
      userId: req.user.id,
      message: `📦 Project "${project.name}" and its tasks have been archived.`,
      type: 'info'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restore project
// @route   PATCH /api/projects/:id/restore
// @access  Private
export const restoreProject = async (req, res) => {
  try {
    const project = await db.projects.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await db.projects.update(req.params.id, { isArchived: false });

    // Restore all tasks of this project
    const tasks = await db.tasks.findAll({ projectId: req.params.id });
    for (const t of tasks) {
      await db.tasks.update(t.id, { isArchived: false });
    }

    await db.notifications.create({
      userId: req.user.id,
      message: `♻️ Project "${project.name}" has been restored.`,
      type: 'success'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Duplicate project
// @route   POST /api/projects/:id/duplicate
// @access  Private
export const duplicateProject = async (req, res) => {
  try {
    const project = await db.projects.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.createdBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Duplicate project object
    const dupProjectData = {
      ...project,
      name: `Copy of ${project.name}`,
      createdAt: undefined,
      updatedAt: undefined,
      id: undefined
    };

    const newProject = await db.projects.create(dupProjectData);

    // Duplicate all tasks of the project
    const tasks = await db.tasks.findAll({ projectId: req.params.id });
    for (const t of tasks) {
      const dupTaskData = {
        ...t,
        projectId: newProject.id,
        createdAt: undefined,
        updatedAt: undefined,
        id: undefined
      };
      await db.tasks.create(dupTaskData);
    }

    await db.notifications.create({
      userId: req.user.id,
      message: `📋 Project "${project.name}" has been duplicated.`,
      type: 'success'
    });

    res.status(201).json(newProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
