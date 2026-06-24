import { jest } from '@jest/globals';

jest.unstable_mockModule('../src/sockets/socketHandler.js', () => ({
  emit: jest.fn(),
  init: jest.fn()
}));

const TaskService = (await import('../src/task/taskService.js')).default;
const socketHandler = await import('../src/sockets/socketHandler.js');

describe('TaskService.updateTaskStatus()', () => {
  let mockRepository;
  let taskService;

  beforeEach(() => {
    jest.clearAllMocks();

    mockRepository = {
      findById: jest.fn(),
      update: jest.fn()
    };

    taskService = new TaskService(mockRepository);
  });

  it('should successfully update task status and broadcast event on status change', async () => {
    const taskId = 'task-1';
    const oldTask = { id: taskId, title: 'Test Task', status: 'pending', createdAt: '2026-06-24' };
    const updatedTask = { id: taskId, title: 'Test Task', status: 'in-progress', createdAt: '2026-06-24' };

    mockRepository.findById.mockResolvedValue(oldTask);
    mockRepository.update.mockResolvedValue(updatedTask);

    const result = await taskService.updateTaskStatus(taskId, 'in-progress');

    expect(mockRepository.findById).toHaveBeenCalledWith(taskId);
    expect(mockRepository.update).toHaveBeenCalledWith(taskId, { status: 'in-progress' });
    expect(socketHandler.emit).toHaveBeenCalledWith('task:statusChanged', {
      taskId: taskId,
      status: 'in-progress'
    });
    expect(result).toEqual(updatedTask);
  });

  it('should not emit socket event if status has not changed', async () => {
    const taskId = 'task-2';
    const oldTask = { id: taskId, title: 'Test Task', status: 'pending', createdAt: '2026-06-24' };
    const updatedTask = { id: taskId, title: 'Test Task', status: 'pending', createdAt: '2026-06-24' };

    mockRepository.findById.mockResolvedValue(oldTask);
    mockRepository.update.mockResolvedValue(updatedTask);

    const result = await taskService.updateTaskStatus(taskId, 'pending');

    expect(mockRepository.findById).toHaveBeenCalledWith(taskId);
    expect(mockRepository.update).toHaveBeenCalledWith(taskId, { status: 'pending' });
    expect(socketHandler.emit).not.toHaveBeenCalled();
    expect(result).toEqual(updatedTask);
  });

  it('should throw an error if the task is not found', async () => {
    const taskId = 'non-existent';
    mockRepository.findById.mockResolvedValue(null);

    await expect(taskService.updateTaskStatus(taskId, 'in-progress')).rejects.toThrow('Task not found');
    expect(mockRepository.findById).toHaveBeenCalledWith(taskId);
    expect(mockRepository.update).not.toHaveBeenCalled();
    expect(socketHandler.emit).not.toHaveBeenCalled();
  });
});
