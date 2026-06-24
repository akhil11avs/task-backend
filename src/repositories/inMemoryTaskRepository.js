import ITaskRepository from './taskRepository.interface.js';

export default class InMemoryTaskRepository extends ITaskRepository {
  constructor() {
    super();
    this.tasks = [];
  }

  async create(task) {
    this.tasks.push(task);
    return task;
  }

  async findAll(filters = {}, pagination = {}) {
    const { search, status } = filters;
    const page = parseInt(pagination.page, 10) || 1;
    const limit = parseInt(pagination.limit, 10) || 10;

    let filteredTasks = [...this.tasks];

    if (status) {
      filteredTasks = filteredTasks.filter(t => t.status === status);
    }

    if (search) {
      const query = search.toLowerCase();
      filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(query));
    }

    filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = filteredTasks.length;
    const startIndex = (page - 1) * limit;
    const paginatedTasks = filteredTasks.slice(startIndex, startIndex + limit);

    return {
      tasks: paginatedTasks,
      total
    };
  }

  async findById(id) {
    const task = this.tasks.find(t => t.id === id);
    return task ? { ...task } : null;
  }

  async update(id, updates) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;

    this.tasks[index] = {
      ...this.tasks[index],
      ...updates
    };

    return { ...this.tasks[index] };
  }

  async delete(id) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) return false;

    this.tasks.splice(index, 1);
    return true;
  }
}
