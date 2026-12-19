const mongoose = require('mongoose');
const Task = require('../models/Task');
const { PRIORITIES } = require('../models/Task');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Escape regex special chars for safe search queries
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/tasks/stats
async function getTaskStats(req, res, next) {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [pending, completed, overdue, upcoming, total] = await Promise.all([
      Task.countDocuments({ user: userId, completed: false }),
      Task.countDocuments({ user: userId, completed: true }),
      Task.countDocuments({ user: userId, completed: false, dueDate: { $lt: now } }),
      Task.countDocuments({ user: userId, completed: false, dueDate: { $gte: now } }),
      Task.countDocuments({ user: userId }),
    ]);

    return res.status(200).json({
      success: true,
      stats: { total, pending, completed, overdue, upcoming },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/tasks
async function getTasks(req, res, next) {
  try {
    const { status = 'all', priority = 'all', search = '', sort = 'dueDateAsc' } = req.query;
    const now = new Date();

    // ALWAYS scope strictly to authenticated user
    const filter = { user: req.user._id };

    switch (status) {
      case 'pending':
        filter.completed = false;
        break;
      case 'completed':
        filter.completed = true;
        break;
      case 'overdue':
        filter.completed = false;
        filter.dueDate = { $lt: now };
        break;
      case 'upcoming':
        filter.completed = false;
        filter.dueDate = { $gte: now };
        break;
      case 'all':
      default:
        break;
    }

    if (priority && priority !== 'all' && PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    let sortSpec = { dueDate: 1 };
    if (sort === 'dueDateDesc') sortSpec = { dueDate: -1 };
    else if (sort === 'newest') sortSpec = { createdAt: -1 };
    else if (sort === 'oldest') sortSpec = { createdAt: 1 };

    let tasks = await Task.find(filter).sort(sortSpec);

    if (sort === 'priority') {
      const rank = { high: 1, medium: 2, low: 3 };
      tasks = tasks.sort((a, b) => {
        const diff = (rank[a.priority] || 4) - (rank[b.priority] || 4);
        if (diff !== 0) return diff;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    }

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/tasks/:id
async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID.',
      });
    }

    // Strict ownership check in query — never leak other users' tasks
    const task = await Task.findOne({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/tasks
async function createTask(req, res, next) {
  try {
    const { title, description = '', priority = 'medium', dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required.',
      });
    }

    if (!dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Due date and time are required.',
      });
    }

    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid due date and time.',
      });
    }

    if (!PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Priority must be low, medium, or high.',
      });
    }

    // Owner is always derived from req.user._id, never from req.body
    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      priority,
      dueDate: parsedDate,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/tasks/:id
async function updateTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID.',
      });
    }

    const { title, description, priority, dueDate, completed } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Task title cannot be empty.',
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = typeof description === 'string' ? description.trim() : '';
    }

    if (priority !== undefined) {
      if (!PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: 'Priority must be low, medium, or high.',
        });
      }
      updates.priority = priority;
    }

    if (dueDate !== undefined) {
      const parsedDate = new Date(dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid due date and time.',
        });
      }
      updates.dueDate = parsedDate;
    }

    if (completed !== undefined) {
      updates.completed = Boolean(completed);
      updates.completedAt = updates.completed ? new Date() : null;
    }

    // Strict ownership check in query — user cannot edit someone else's task
    const task = await Task.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/tasks/:id/toggle
async function toggleTaskCompletion(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID.',
      });
    }

    // Strict ownership check in query
    const task = await Task.findOne({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    return res.status(200).json({
      success: true,
      message: task.completed ? 'Task marked as completed.' : 'Task reopened.',
      task,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/tasks/:id
async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID.',
      });
    }

    // Strict ownership check in query
    const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTaskStats,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
};
