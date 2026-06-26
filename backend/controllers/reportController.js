import { db } from '../config/db.js';

// @desc    Get data for reports
// @route   GET /api/reports
// @access  Private
export const getReportData = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch projects and tasks
    const projects = await db.projects.findAll({ createdBy: userId });
    const tasks = await db.tasks.findAll({ createdBy: userId });

    // Compile project summaries
    const projectSummaries = await Promise.all(
      projects.map(async (p) => {
        const projTasks = tasks.filter(t => t.projectId === p.id);
        const totalProjTasks = projTasks.length;
        const completedProjTasks = projTasks.filter(t => t.status === 'Completed').length;
        
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          status: p.status,
          priority: p.priority,
          progress: p.progressPercentage,
          estimatedHours: p.estimatedHours,
          totalTasks: totalProjTasks,
          completedTasks: completedProjTasks,
          deadline: p.deadline,
          startDate: p.startDate,
          endDate: p.endDate
        };
      })
    );

    // Compile task summaries
    const taskSummaries = tasks.map((t) => {
      const parentProj = projects.find(p => p.id === t.projectId);
      return {
        id: t.id,
        title: t.title,
        project: parentProj ? parentProj.name : 'Unknown Project',
        category: t.category,
        status: t.status,
        priority: t.priority,
        deadline: t.deadline,
        estimatedHours: t.estimatedHours,
        assignedUser: t.assignedUser,
        tags: t.tags
      };
    });

    // Aggregated numbers
    const totalHours = projects.reduce((sum, p) => sum + (p.estimatedHours || 0), 0);
    const totalTasksCount = tasks.length;
    const completedTasksCount = tasks.filter(t => t.status === 'Completed').length;
    const completionRate = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

    res.json({
      projectSummaries,
      taskSummaries,
      aggregation: {
        totalProjects: projects.length,
        totalTasks: totalTasksCount,
        completedTasks: completedTasksCount,
        completionRate,
        totalHours
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
