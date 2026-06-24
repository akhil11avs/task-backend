import crypto from 'crypto';
import * as socketHandler from '../sockets/socketHandler.js';

export default class TaskService {
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  async createTask(data) {
    const task = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description || '',
      status: data.status || 'pending',
      createdAt: new Date().toISOString()
    };
    return await this.taskRepository.create(task);
  }

  async getTasks(filters, pagination) {
    return await this.taskRepository.findAll(filters, pagination);
  }

  async getTaskById(id) {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      throw err;
    }
    return task;
  }

  async updateTask(id, updates) {
    const oldTask = await this.getTaskById(id);
    
    const updatedTask = await this.taskRepository.update(id, updates);

    if (updates.status && updates.status !== oldTask.status) {
      socketHandler.emit('task:statusChanged', {
        taskId: id,
        status: updatedTask.status
      });
    }

    return updatedTask;
  }

  async updateTaskStatus(id, status) {
    return await this.updateTask(id, { status });
  }

  async deleteTask(id) {
    await this.getTaskById(id);
    return await this.taskRepository.delete(id);
  }
}
