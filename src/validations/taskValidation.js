import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title must be under 100 characters"),
  description: z.string().max(500, "Description must be under 500 characters").optional().default(''),
  status: z.enum(['pending', 'in-progress', 'completed']).optional().default('pending')
});

export const updateTaskSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title must be under 100 characters").optional(),
  description: z.string().max(500, "Description must be under 500 characters").optional(),
  status: z.enum(['pending', 'in-progress', 'completed']).optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field (title, description, or status) must be provided for updates" }
);
