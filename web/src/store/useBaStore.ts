import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BaEntry } from '../modules/ba/board';

interface BaState {
  entries: BaEntry[];
  addEntry: (e: Omit<BaEntry, 'id'>) => void;
  exitEntry: (id: string) => void;
  setMayday: (id: string, mayday: boolean) => void;
  evacuateAll: () => void;
}

export const useBaStore = create<BaState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (e) =>
        set((s) => ({
          entries: [...s.entries, { ...e, id: crypto.randomUUID() }],
        })),
      exitEntry: (id) => set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
      setMayday: (id, mayday) =>
        set((s) => ({
          entries: s.entries.map((e) => (e.id === id ? { ...e, mayday } : e)),
        })),
      evacuateAll: () => set({ entries: [] }),
    }),
    { name: 'frmcc-ba' },
  ),
);
