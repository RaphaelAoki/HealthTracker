import type { ID, ISODateString } from '@/src/types/common';

export type WeightEntry = {
  id: ID;
  weight_kg: number;
  height_cm?: number;
  notes?: string;
  recorded_at: ISODateString;
};

export type BMICategory = 'Abaixo do peso' | 'Normal' | 'Sobrepeso' | 'Obesidade';

export type BMIResult = {
  value: number;
  category: BMICategory;
};
