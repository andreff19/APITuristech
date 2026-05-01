import { z } from 'zod';

export const DestinationCreateSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
  location: z.string().min(1, "Localização é obrigatória"),
  type: z.string().min(1, "Tipo é obrigatório"),
});

export const DestinationUpdateSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  type: z.string().optional(),
  isFavorite: z.boolean().optional(),
});

export const RatingSchema = z.object({
  stars: z.number().min(1).max(5),
});

export type DestinationCreate = z.infer<typeof DestinationCreateSchema>;
export type DestinationUpdate = z.infer<typeof DestinationUpdateSchema>;
export type RatingInput = z.infer<typeof RatingSchema>;
