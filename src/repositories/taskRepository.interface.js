export default class ITaskRepository {
  async create(task) {
    throw new Error('Method create() not implemented');
  }

  async findAll(filters, pagination) {
    throw new Error('Method findAll() not implemented');
  }

  async findById(id) {
    throw new Error('Method findById() not implemented');
  }

  async update(id, updates) {
    throw new Error('Method update() not implemented');
  }

  async delete(id) {
    throw new Error('Method delete() not implemented');
  }
}
