import { create } from 'zustand';
import db from '@/src/lib/db';
import { generateId } from '@/src/lib/uuid';
import type { BloodTest, BloodMarker } from './types';
import type { BloodTestInput } from './schema';

type BloodTestState = {
  tests: BloodTest[];
  isLoading: boolean;
  loadTests: () => void;
  addTest: (data: Omit<BloodTestInput, 'recorded_at'> & { recorded_at?: string }) => void;
  deleteTest: (id: string) => void;
};

export const useBloodTestStore = create<BloodTestState>((set) => ({
  tests: [],
  isLoading: false,

  loadTests: () => {
    set({ isLoading: true });
    const testRows = db.getAllSync<Omit<BloodTest, 'markers'>>(
      'SELECT * FROM blood_tests ORDER BY recorded_at DESC',
    );
    const tests: BloodTest[] = testRows.map((test) => {
      const markers = db.getAllSync<BloodMarker>(
        'SELECT * FROM blood_markers WHERE blood_test_id = ?',
        [test.id],
      );
      return { ...test, markers };
    });
    set({ tests, isLoading: false });
  },

  addTest: (data) => {
    const testId = generateId();
    const recorded_at = data.recorded_at ?? new Date().toISOString();

    db.runSync('INSERT INTO blood_tests (id, recorded_at, notes) VALUES (?, ?, ?)', [
      testId,
      recorded_at,
      data.notes ?? null,
    ]);

    const markers: BloodMarker[] = data.markers.map((m) => {
      const markerId = generateId();
      db.runSync(
        'INSERT INTO blood_markers (id, blood_test_id, name, value, unit, reference_min, reference_max) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [markerId, testId, m.name, m.value, m.unit, m.reference_min ?? null, m.reference_max ?? null],
      );
      return { id: markerId, blood_test_id: testId, ...m };
    });

    const newTest: BloodTest = { id: testId, recorded_at, notes: data.notes, markers };
    set((state) => ({ tests: [newTest, ...state.tests] }));
  },

  deleteTest: (id) => {
    db.runSync('DELETE FROM blood_tests WHERE id = ?', [id]);
    set((state) => ({ tests: state.tests.filter((t) => t.id !== id) }));
  },
}));
