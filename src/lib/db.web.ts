// Web in-memory database with seed data.
// Metro auto-selects this file on web builds instead of db.ts.
// Data persists for the session but resets on page reload.

type Row = Record<string, unknown>;

const d = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

const store: Record<string, Row[]> = {
  weight_entries: [
    { id: 'w1', weight_kg: 84.2, height_cm: 178, notes: 'Manhã em jejum', recorded_at: d(0) },
    { id: 'w2', weight_kg: 85.0, height_cm: 178, notes: null, recorded_at: d(7) },
    { id: 'w3', weight_kg: 85.8, height_cm: 178, notes: 'Após viagem', recorded_at: d(21) },
    { id: 'w4', weight_kg: 86.5, height_cm: 178, notes: null, recorded_at: d(35) },
    { id: 'w5', weight_kg: 87.1, height_cm: 178, notes: 'Início do acompanhamento', recorded_at: d(60) },
  ],
  blood_tests: [
    { id: 'bt1', recorded_at: d(5), notes: 'Hemograma completo + perfil lipídico' },
    { id: 'bt2', recorded_at: d(90), notes: 'Check-up anual' },
  ],
  blood_markers: [
    // bt1 — exame recente (alguns fora do ref)
    { id: 'bm1',  blood_test_id: 'bt1', name: 'Glicose',          value: 102, unit: 'mg/dL', reference_min: 70,  reference_max: 99  },
    { id: 'bm2',  blood_test_id: 'bt1', name: 'Colesterol Total', value: 198, unit: 'mg/dL', reference_min: null, reference_max: 200 },
    { id: 'bm3',  blood_test_id: 'bt1', name: 'HDL',              value: 38,  unit: 'mg/dL', reference_min: 40,  reference_max: null },
    { id: 'bm4',  blood_test_id: 'bt1', name: 'LDL',              value: 128, unit: 'mg/dL', reference_min: null, reference_max: 130 },
    { id: 'bm5',  blood_test_id: 'bt1', name: 'Triglicerídeos',   value: 162, unit: 'mg/dL', reference_min: null, reference_max: 150 },
    { id: 'bm6',  blood_test_id: 'bt1', name: 'Hemoglobina',      value: 14.5, unit: 'g/dL', reference_min: 12,  reference_max: 17  },
    { id: 'bm7',  blood_test_id: 'bt1', name: 'TSH',              value: 2.1, unit: 'mUI/L', reference_min: 0.4, reference_max: 4.0 },
    // bt2 — exame antigo (todos normais)
    { id: 'bm8',  blood_test_id: 'bt2', name: 'Glicose',          value: 94,  unit: 'mg/dL', reference_min: 70,  reference_max: 99  },
    { id: 'bm9',  blood_test_id: 'bt2', name: 'Colesterol Total', value: 185, unit: 'mg/dL', reference_min: null, reference_max: 200 },
    { id: 'bm10', blood_test_id: 'bt2', name: 'HDL',              value: 45,  unit: 'mg/dL', reference_min: 40,  reference_max: null },
    { id: 'bm11', blood_test_id: 'bt2', name: 'LDL',              value: 115, unit: 'mg/dL', reference_min: null, reference_max: 130 },
    { id: 'bm12', blood_test_id: 'bt2', name: 'Triglicerídeos',   value: 138, unit: 'mg/dL', reference_min: null, reference_max: 150 },
    { id: 'bm13', blood_test_id: 'bt2', name: 'Hemoglobina',      value: 15.1, unit: 'g/dL', reference_min: 12,  reference_max: 17  },
  ],
};

function getTableName(sql: string): string {
  return sql.match(/(?:FROM|INTO|UPDATE)\s+(\w+)/i)?.[1] ?? '';
}

const db = {
  getAllSync<T>(sql: string, params: unknown[] = []): T[] {
    const table = getTableName(sql);
    let rows = [...(store[table] ?? [])];

    const whereMatch = sql.match(/WHERE\s+(\w+)\s*=\s*\?/i);
    if (whereMatch && params.length > 0) {
      const col = whereMatch[1];
      rows = rows.filter((r) => r[col] === params[0]);
    }

    if (/ORDER BY recorded_at DESC/i.test(sql)) {
      rows.sort((a, b) => String(b.recorded_at).localeCompare(String(a.recorded_at)));
    }

    return rows as T[];
  },

  runSync(sql: string, params: unknown[] = []): void {
    const table = getTableName(sql);

    if (/^\s*INSERT/i.test(sql)) {
      const colMatch = sql.match(/\(([^)]+)\)\s*VALUES/i);
      if (!colMatch) return;
      const cols = colMatch[1].split(',').map((c) => c.trim());
      const row: Row = {};
      cols.forEach((col, i) => {
        row[col] = params[i];
      });
      store[table] = [...(store[table] ?? []), row];
    } else if (/^\s*DELETE/i.test(sql)) {
      const whereMatch = sql.match(/WHERE\s+(\w+)\s*=\s*\?/i);
      if (whereMatch && params.length > 0) {
        const col = whereMatch[1];
        store[table] = (store[table] ?? []).filter((r) => r[col] !== params[0]);
      }
    }
  },

  execSync(_sql: string): void {},
};

export function initDatabase(): void {}

export default db;
