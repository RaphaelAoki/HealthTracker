export type MarkerPreset = {
  name: string;
  unit: string;
  reference_min?: number;
  reference_max?: number;
};

export const COMMON_MARKERS: MarkerPreset[] = [
  { name: 'Glicose', unit: 'mg/dL', reference_min: 70, reference_max: 99 },
  { name: 'Colesterol Total', unit: 'mg/dL', reference_max: 200 },
  { name: 'HDL', unit: 'mg/dL', reference_min: 40 },
  { name: 'LDL', unit: 'mg/dL', reference_max: 130 },
  { name: 'Triglicerídeos', unit: 'mg/dL', reference_max: 150 },
  { name: 'Hemoglobina', unit: 'g/dL', reference_min: 12, reference_max: 17 },
  { name: 'Hematócrito', unit: '%', reference_min: 36, reference_max: 50 },
  { name: 'TSH', unit: 'mUI/L', reference_min: 0.4, reference_max: 4.0 },
  { name: 'T4 Livre', unit: 'ng/dL', reference_min: 0.8, reference_max: 1.8 },
  { name: 'Creatinina', unit: 'mg/dL', reference_min: 0.6, reference_max: 1.2 },
  { name: 'Ureia', unit: 'mg/dL', reference_min: 10, reference_max: 50 },
  { name: 'TGO (AST)', unit: 'U/L', reference_max: 40 },
  { name: 'TGP (ALT)', unit: 'U/L', reference_max: 41 },
  { name: 'Ferritina', unit: 'ng/mL', reference_min: 12, reference_max: 300 },
  { name: 'Vitamina D', unit: 'ng/mL', reference_min: 30, reference_max: 100 },
  { name: 'Vitamina B12', unit: 'pg/mL', reference_min: 200, reference_max: 900 },
  { name: 'Ácido Úrico', unit: 'mg/dL', reference_min: 2.4, reference_max: 7.0 },
];
