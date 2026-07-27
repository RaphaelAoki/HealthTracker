import type { ID, ISODateString } from '@/src/types/common';

export type BloodMarker = {
  id: ID;
  blood_test_id: ID;
  name: string;
  value: number;
  unit: string;
  reference_min?: number;
  reference_max?: number;
};

export type BloodTest = {
  id: ID;
  recorded_at: ISODateString;
  notes?: string;
  markers: BloodMarker[];
};

export type MarkerStatus = 'normal' | 'low' | 'high' | 'unknown';
