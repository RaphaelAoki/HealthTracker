import type { BMICategory, BMIResult } from '../types';

export function calculateBMI(weight_kg: number, height_cm: number): BMIResult {
  const height_m = height_cm / 100;
  const value = parseFloat((weight_kg / (height_m * height_m)).toFixed(1));

  let category: BMICategory;
  if (value < 18.5) category = 'Abaixo do peso';
  else if (value < 25) category = 'Normal';
  else if (value < 30) category = 'Sobrepeso';
  else category = 'Obesidade';

  return { value, category };
}

export function useBMI(weight_kg?: number, height_cm?: number): BMIResult | null {
  if (!weight_kg || !height_cm) return null;
  return calculateBMI(weight_kg, height_cm);
}
