const prisma = require('../config/database');

/**
 * Get tasks. Users see only their own tasks; Admins see all.
 */
const getTasks = async (user, query = {}) => {
  const { status, priority, page = 1, limit = 20, search } = query;

  const where = {};

  // Role-based filtering: regular users only see their tasks
  if (user.role !== 'ADMIN') {
    where.userId = user.id;
  }

  // Optional filters
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / take),
    },
  };
};

/**
 * Get a single task by ID.
 */
const getTaskById = async (taskId, user) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!task) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }

  // Authorization: users can only view their own tasks
  if (user.role !== 'ADMIN' && task.userId !== user.id) {
    const error = new Error('Access denied. You can only view your own tasks.');
    error.statusCode = 403;
    throw error;
  }

  return task;
};

/**
 * Create a new task.
 */
const createTask = async (data, userId) => {
  return prisma.task.create({
    data: {
      title: data.title,
      description: data.description || null,
      status: data.status || 'PENDING',
      priority: data.priority || 'MEDIUM',
      userId,
    },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });
};

/**
 * Update an existing task.
 */
const updateTask = async (taskId, data, user) => {
  // Check task exists and user has access
  const existingTask = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
  });

  if (!existingTask) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== 'ADMIN' && existingTask.userId !== user.id) {
    const error = new Error('Access denied. You can only update your own tasks.');
    error.statusCode = 403;
    throw error;
  }

  return prisma.task.update({
    where: { id: parseInt(taskId) },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.priority !== undefined && { priority: data.priority }),
    },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });
};

/**
 * Delete a task.
 */
const deleteTask = async (taskId, user) => {
  const existingTask = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
  });

  if (!existingTask) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== 'ADMIN' && existingTask.userId !== user.id) {
    const error = new Error('Access denied. You can only delete your own tasks.');
    error.statusCode = 403;
    throw error;
  }

  await prisma.task.delete({
    where: { id: parseInt(taskId) },
  });

  return { message: 'Task deleted successfully.' };
};

/**
 * Get task statistics for the dashboard.
 */
const getTaskStats = async (user) => {
  const where = user.role !== 'ADMIN' ? { userId: user.id } : {};

  const [total, pending, inProgress, completed] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'PENDING' } }),
    prisma.task.count({ where: { ...where, status: 'IN_PROGRESS' } }),
    prisma.task.count({ where: { ...where, status: 'COMPLETED' } }),
  ]);

  return { total, pending, inProgress, completed };
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask, getTaskStats };
