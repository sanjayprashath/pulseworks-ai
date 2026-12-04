const fs = require('fs');
const path = require('path');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const { uploadDir } = require('../middleware/upload');

const VALID_STATUSES = ['To do', 'Doing', 'Done'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

async function logActivity(ownerId, taskId, action, taskTitle, details = '') {
  try {
    await Activity.create({
      owner: ownerId,
      task: taskId,
      action,
      taskTitle,
      details,
    });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}

async function getTasks(req, res, next) {
  try {
    const filter = { owner: req.user.id };
    const { status, priority, search } = req.query;

    if (status && status !== 'All') {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status filter' });
      }
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      if (!VALID_PRIORITIES.includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority filter' });
      }
      filter.priority = priority;
    }

    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter).sort({ updatedAt: -1 });
    return res.status(200).json({ tasks });
  } catch (err) {
    return next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, description = '', status = 'To do', priority = 'Medium', dueDate = null } = req.body;
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      return res.status(400).json({ error: 'Title must be 3-120 characters' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    if (!VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    const task = await Task.create({
      owner: req.user.id,
      title: trimmedTitle,
      description: String(description),
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    await logActivity(req.user.id, task._id, 'Created task', task.title, `Status: ${task.status}`);
    return res.status(201).json({ task });
  } catch (err) {
    return next(err);
  }
}

async function getTaskById(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined) {
      const trimmed = typeof title === 'string' ? title.trim() : '';
      if (trimmed.length < 3 || trimmed.length > 120) {
        return res.status(400).json({ error: 'Title must be 3-120 characters' });
      }
      task.title = trimmed;
    }

    if (description !== undefined) {
      task.description = String(description);
    }

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      task.status = status;
    }

    if (priority !== undefined) {
      if (!VALID_PRIORITIES.includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority' });
      }
      task.priority = priority;
    }

    if (dueDate !== undefined) {
      task.dueDate = dueDate ? new Date(dueDate) : null;
    }

    await task.save();
    await logActivity(req.user.id, task._id, 'Updated task', task.title, `Status: ${task.status}`);
    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Clean up any uploaded files on disk
    for (const att of task.attachments || []) {
      const filePath = path.join(uploadDir, att.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, () => {});
      }
    }

    await logActivity(req.user.id, task._id, 'Deleted task', task.title);
    return res.status(200).json({ message: 'Task deleted' });
  } catch (err) {
    return next(err);
  }
}

async function uploadAttachment(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      if (req.file) {
        const filePath = path.join(uploadDir, req.file.filename);
        if (fs.existsSync(filePath)) fs.unlink(filePath, () => {});
      }
      return res.status(404).json({ error: 'Task not found' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const attachment = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
    };

    task.attachments.push(attachment);
    await task.save();

    await logActivity(
      req.user.id,
      task._id,
      'Added attachment',
      task.title,
      req.file.originalname
    );

    return res.status(201).json({ task, attachment: task.attachments[task.attachments.length - 1] });
  } catch (err) {
    return next(err);
  }
}

async function deleteAttachment(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const attachment = task.attachments.id(req.params.attachmentId);
    if (!attachment) {
      return res.status(404).json({ error: 'Attachment not found' });
    }

    const filePath = path.join(uploadDir, attachment.filename);
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, () => {});
    }

    const removedName = attachment.originalName;
    attachment.deleteOne();
    await task.save();

    await logActivity(req.user.id, task._id, 'Removed attachment', task.title, removedName);
    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

async function getRecentActivity(req, res, next) {
  try {
    const activities = await Activity.find({ owner: req.user.id })
      .sort({ createdAt: -1 })
      .limit(15);
    return res.status(200).json({ activities });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
  getRecentActivity,
};
