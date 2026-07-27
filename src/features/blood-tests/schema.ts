import { z } from 'zod';

export const bloodMarkerSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório').max(100),
  value: z.number({ required_error: 'Valor obrigatório' }),
  unit: z.string().min(1, 'Unidade obrigatória').max(20),
  reference_min: z.number().optional(),
  reference_max: z.number().optional(),
});

export const bloodTestSchema = z.object({
  recorded_at: z.string().datetime(),
  notes: z.string().max(500).optional(),
  markers: z.array(bloodMarkerSchema).min(1, 'Adicione ao menos um marcador'),
});

export type BloodMarkerInput = z.infer<typeof bloodMarkerSchema>;
export type BloodTestInput = z.infer<typeof bloodTestSchema>;
