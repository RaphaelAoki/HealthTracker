// Web stub: expo-sqlite requires SharedArrayBuffer (COOP/COEP headers)
// which the Expo dev server doesn't provide. On web the app runs without
// data persistence — all store operations return empty results silently.
const db = {
  getAllSync: <T>(_sql: string, _params?: unknown[]): T[] => [],
  runSync: (_sql: string, _params?: unknown[]): void => {},
  execSync: (_sql: string): void => {},
};

export function initDatabase(): void {}

export default db;
