import { createTaskSchema, updateTaskSchema } from '../validations/taskValidation.js';
import InMemoryTaskRepository from '../repositories/inMemoryTaskRepository.js';
import TaskService from './taskService.js';
import logger from '../config/logger.js';

// Instantiate the repository and service (singletons for app lifecycle)
const taskRepository = new InMemoryTaskRepository();
export const taskService = new TaskService(taskRepository);

class TaskController {
  async createTask(req, res, next) {
    try {
      const result = createTaskSchema.safeParse(req.body);
      if (!result.success) {
        const message = result.error.errors.map(e => e.message).join(', ');
        const err = new Error(message);
        err.statusCode = 400;
        return next(err);
      }
      const value = result.data;

      logger.info(`Creating task: ${JSON.stringify(value)}`);
      const task = await taskService.createTask(value);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  }

  async getTasks(req, res, next) {
    try {
      const { page, limit, status, search } = req.query;
      
      const filters = {};
      if (status) filters.status = status;
      if (search) filters.search = search;

      const pagination = {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 10
      };

      logger.info(`Getting tasks with filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`);
      const { tasks, total } = await taskService.getTasks(filters, pagination);
      
      res.status(200).json({
        tasks,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit) || 1
      });
    } catch (err) {
      next(err);
    }
  }

  async getTaskById(req, res, next) {
    try {
      const { id } = req.params;
      logger.info(`Getting task by id: ${id}`);
      const task = await taskService.getTaskById(id);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  }

  async updateTask(req, res, next) {
    try {
      const { id } = req.params;
      const result = updateTaskSchema.safeParse(req.body);
      if (!result.success) {
        const message = result.error.errors.map(e => e.message).join(', ');
        const err = new Error(message);
        err.statusCode = 400;
        return next(err);
      }
      const value = result.data;

      logger.info(`Updating task ${id} with: ${JSON.stringify(value)}`);
      const task = await taskService.updateTask(id, value);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  }

  async deleteTask(req, res, next) {
    try {
      const { id } = req.params;
      logger.info(`Deleting task by id: ${id}`);
      await taskService.deleteTask(id);
      res.status(200).json({ message: 'Task deleted successfully' });
    } catch (err) {
      next(err);
    }
  }
}

export const taskController = new TaskController();
