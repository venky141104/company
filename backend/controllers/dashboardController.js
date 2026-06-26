import { db } from '../config/db.js';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch all projects and tasks for this user
    const projects = await db.projects.findAll({ createdBy: userId });
    const tasks = await db.tasks.findAll({ createdBy: userId });
    const notifications = await db.notifications.findAll(userId);

    // Projects stats
    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => p.status === 'Active' && !p.isArchived).length;
    const completedProjects = projects.filter(p => p.status === 'Completed' && !p.isArchived).length;

    // Tasks stats
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => t.status === 'Pending' && !t.isArchived).length;
    const inProgressTasks = tasks.filter(t => t.status === 'In Progress' && !t.isArchived).length;
    const completedTasks = tasks.filter(t => t.status === 'Completed' && !t.isArchived).length;
    const highPriorityTasks = tasks.filter(t => (t.priority === 'High' || t.priority === 'Critical') && !t.isArchived).length;

    // Overdue tasks checking
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTasks = tasks.filter(t => {
      if (t.status === 'Completed' || t.isArchived || !t.deadline) return false;
      return new Date(t.deadline) < today;
    }).length;

    // Today's tasks (deadline matches today)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todaysTasksList = tasks.filter(t => {
      if (t.isArchived) return false;
      if (!t.deadline) return false;
      const d = new Date(t.deadline);
      return d >= todayStart && d <= todayEnd;
    });

    // Upcoming deadlines (deadline within next 7 days, excluding completed/archived)
    const next7Days = new Date();
    next7Days.setDate(today.getDate() + 7);
    next7Days.setHours(23, 59, 59, 999);

    const upcomingDeadlines = tasks
      .filter(t => {
        if (t.status === 'Completed' || t.isArchived || !t.deadline) return false;
        const d = new Date(t.deadline);
        return d >= todayStart && d <= next7Days;
      })
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5);

    // Productivity Score (percentage of tasks completed)
    const productivityScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Recent Projects (latest 3 projects created)
    const recentProjects = projects
      .filter(p => !p.isArchived)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3);

    // Recent activity list (latest 8 notifications)
    const recentActivity = notifications.slice(0, 8);

    // Weekly progress chart data (last 7 days of completed tasks count)
    const weeklyProgress = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d);
      dEnd.setHours(23, 59, 59, 999);

      const dayLabel = days[d.getDay()];
      const completedCount = tasks.filter(t => {
        if (t.status !== 'Completed' || t.isArchived || !t.updatedAt) return false;
        const u = new Date(t.updatedAt);
        return u >= d && u <= dEnd;
      }).length;

      weeklyProgress.push({
        day: dayLabel,
        completed: completedCount
      });
    }

    // Monthly progress chart data (last 6 months tasks completed vs pending)
    const monthlyProgress = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mIdx = d.getMonth();
      const year = d.getFullYear();
      const mLabel = `${months[mIdx]} ${year.toString().slice(-2)}`;

      const completedInMonth = tasks.filter(t => {
        if (t.status !== 'Completed' || t.isArchived || !t.updatedAt) return false;
        const u = new Date(t.updatedAt);
        return u.getMonth() === mIdx && u.getFullYear() === year;
      }).length;

      const createdInMonth = tasks.filter(t => {
        if (t.isArchived) return false;
        const c = new Date(t.createdAt);
        return c.getMonth() === mIdx && c.getFullYear() === year;
      }).length;

      monthlyProgress.push({
        month: mLabel,
        completed: completedInMonth,
        created: createdInMonth
      });
    }

    res.json({
      projectStats: {
        totalProjects,
        activeProjects,
        completedProjects
      },
      taskStats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        highPriorityTasks,
        overdueTasks
      },
      productivityScore,
      todaysTasks: todaysTasksList,
      upcomingDeadlines,
      recentProjects,
      recentActivity,
      weeklyProgress,
      monthlyProgress,
      dbStatus: db.getMode()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
