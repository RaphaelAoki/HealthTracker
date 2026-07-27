import { create } from 'zustand';

// Store raiz — slices de features são importados e combinados aqui conforme necessário.
// Cada feature exporta seu próprio store via create() independente (padrão recomendado pelo Zustand v5).

export { useWeightStore } from '@/src/features/weight/store';
export { useBloodTestStore } from '@/src/features/blood-tests/store';

// Store global para estado transversal (ex: loading global, notificações)
type AppState = {
  initialized: boolean;
  setInitialized: (value: boolean) => void;
};

export const useAppStore = create<AppState>((set) => ({
  initialized: false,
  setInitialized: (value) => set({ initialized: value }),
}));
