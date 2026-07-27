import { z } from 'zod';

export const weightEntrySchema = z.object({
  weight_kg: z
    .number({ required_error: 'Peso obrigatório' })
    .min(20, 'Mínimo 20 kg')
    .max(300, 'Máximo 300 kg'),
  height_cm: z.number().min(50, 'Mínimo 50 cm').max(300, 'Máximo 300 cm').optional(),
  notes: z.string().max(200, 'Máximo 200 caracteres').optional(),
  recorded_at: z.string().datetime(),
});

export type WeightEntryInput = z.infer<typeof weightEntrySchema>;
