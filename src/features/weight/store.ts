import { create } from 'zustand';
import db from '@/src/lib/db';
import { generateId } from '@/src/lib/uuid';
import type { WeightEntry } from './types';
import type { WeightEntryInput } from './schema';

type WeightState = {
  entries: WeightEntry[];
  isLoading: boolean;
  loadEntries: () => void;
  addEntry: (data: Omit<WeightEntryInput, 'recorded_at'> & { recorded_at?: string }) => void;
  deleteEntry: (id: string) => void;
};

export const useWeightStore = create<WeightState>((set) => ({
  entries: [],
  isLoading: false,

  loadEntries: () => {
    set({ isLoading: true });
    const rows = db.getAllSync<WeightEntry>(
      'SELECT * FROM weight_entries ORDER BY recorded_at DESC',
    );
    set({ entries: rows, isLoading: false });
  },

  addEntry: (data) => {
    const id = generateId();
    const recorded_at = data.recorded_at ?? new Date().toISOString();
    db.runSync(
      'INSERT INTO weight_entries (id, weight_kg, height_cm, notes, recorded_at) VALUES (?, ?, ?, ?, ?)',
      [id, data.weight_kg, data.height_cm ?? null, data.notes ?? null, recorded_at],
    );
    const entry: WeightEntry = { id, weight_kg: data.weight_kg, height_cm: data.height_cm, notes: data.notes, recorded_at };
    set((state) => ({ entries: [entry, ...state.entries] }));
  },

  deleteEntry: (id) => {
    db.runSync('DELETE FROM weight_entries WHERE id = ?', [id]);
    set((state) => ({ entries: state.entries.filter((e) => e.id !== id) }));
  },
}));
