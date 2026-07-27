import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('healthtracker_v2.db');

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS weight_entries (
      id TEXT PRIMARY KEY,
      weight_kg REAL NOT NULL,
      height_cm REAL,
      notes TEXT,
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blood_tests (
      id TEXT PRIMARY KEY,
      recorded_at TEXT NOT NULL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS blood_markers (
      id TEXT PRIMARY KEY,
      blood_test_id TEXT NOT NULL REFERENCES blood_tests(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      reference_min REAL,
      reference_max REAL
    );
  `);

  const hasData = db.getAllSync<{ c: number }>('SELECT COUNT(*) as c FROM weight_entries')[0]?.c > 0;
  if (hasData) return;

  // Seed weight entries
  const weightSeed = [
    ['w1', 84.2, 178, 'Manhã em jejum',              daysAgo(0)],
    ['w2', 85.0, 178, null,                           daysAgo(7)],
    ['w3', 85.8, 178, 'Após viagem',                  daysAgo(21)],
    ['w4', 86.5, 178, null,                           daysAgo(35)],
    ['w5', 87.1, 178, 'Início do acompanhamento',     daysAgo(60)],
  ];
  for (const [id, kg, cm, notes, at] of weightSeed) {
    db.runSync(
      'INSERT INTO weight_entries (id, weight_kg, height_cm, notes, recorded_at) VALUES (?, ?, ?, ?, ?)',
      [id, kg, cm, notes, at],
    );
  }

  // Seed blood tests
  db.runSync('INSERT INTO blood_tests (id, recorded_at, notes) VALUES (?, ?, ?)', [
    'bt1', daysAgo(5), 'Hemograma completo + perfil lipídico',
  ]);
  db.runSync('INSERT INTO blood_tests (id, recorded_at, notes) VALUES (?, ?, ?)', [
    'bt2', daysAgo(90), 'Check-up anual',
  ]);

  // Seed blood markers — bt1 (alguns fora do ref)
  const bt1Markers = [
    ['bm1',  'Glicose',          102,  'mg/dL', 70,   99  ],
    ['bm2',  'Colesterol Total', 198,  'mg/dL', null, 200 ],
    ['bm3',  'HDL',              38,   'mg/dL', 40,   null],
    ['bm4',  'LDL',              128,  'mg/dL', null, 130 ],
    ['bm5',  'Triglicerídeos',   162,  'mg/dL', null, 150 ],
    ['bm6',  'Hemoglobina',      14.5, 'g/dL',  12,   17  ],
    ['bm7',  'TSH',              2.1,  'mUI/L', 0.4,  4.0 ],
  ];
  // Seed blood markers — bt2 (todos normais)
  const bt2Markers = [
    ['bm8',  'Glicose',          94,   'mg/dL', 70,   99  ],
    ['bm9',  'Colesterol Total', 185,  'mg/dL', null, 200 ],
    ['bm10', 'HDL',              45,   'mg/dL', 40,   null],
    ['bm11', 'LDL',              115,  'mg/dL', null, 130 ],
    ['bm12', 'Triglicerídeos',   138,  'mg/dL', null, 150 ],
    ['bm13', 'Hemoglobina',      15.1, 'g/dL',  12,   17  ],
  ];
  for (const [id, name, value, unit, rMin, rMax] of bt1Markers) {
    db.runSync(
      'INSERT INTO blood_markers (id, blood_test_id, name, value, unit, reference_min, reference_max) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, 'bt1', name, value, unit, rMin, rMax],
    );
  }
  for (const [id, name, value, unit, rMin, rMax] of bt2Markers) {
    db.runSync(
      'INSERT INTO blood_markers (id, blood_test_id, name, value, unit, reference_min, reference_max) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, 'bt2', name, value, unit, rMin, rMax],
    );
  }
}

// Auto-init so tables exist before any component's useEffect runs
initDatabase();

export default db;
