import { db } from '../config/db.js';

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const list = await db.notifications.findAll(req.user.id);
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id
// @access  Private
export const markNotificationRead = async (req, res) => {
  try {
    const notif = await db.notifications.markAsRead(req.params.id);
    if (!notif) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json(notif);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all/read
// @access  Private
export const markAllNotificationsRead = async (req, res) => {
  try {
    await db.notifications.markAllAsRead(req.user.id);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
