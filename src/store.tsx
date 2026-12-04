import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  deletePhotoFile,
  emptyData,
  importPhoto,
  loadData,
  newId,
  saveData,
  type AppData,
  type Goal,
  type Photo,
  type YearEntry,
} from './storage';
import type { PostItColor } from './theme';

export type YearItem = {
  year: number;
  age: number;
  kind: 'past' | 'now' | 'future';
  entry: YearEntry;
};

type Store = {
  ready: boolean;
  data: AppData;
  years: YearItem[];
  currentYear: number;
  setProfile: (birthYear: number, name: string) => void;
  setFutureYears: (n: number) => void;
  addPhotos: (year: number, uris: string[]) => Promise<void>;
  removePhoto: (year: number, photoId: string) => void;
  setCover: (year: number, photoId: string) => void;
  addGoal: (year: number, text: string, color: PostItColor) => void;
  updateGoal: (year: number, goalId: string, patch: Partial<Omit<Goal, 'id'>>) => void;
  removeGoal: (year: number, goalId: string) => void;
  resetAll: () => void;
};

const Ctx = createContext<Store | null>(null);
const emptyEntry: YearEntry = { photos: [], goals: [] };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      loaded.current = true;
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (loaded.current) saveData(data);
  }, [data]);

  const currentYear = new Date().getFullYear();

  const editYear = useCallback((year: number, fn: (e: YearEntry) => YearEntry) => {
    setData((d) => {
      const key = String(year);
      const prev = d.years[key] ?? emptyEntry;
      return { ...d, years: { ...d.years, [key]: fn(prev) } };
    });
  }, []);

  const years = useMemo<YearItem[]>(() => {
    if (data.birthYear == null) return [];
    const out: YearItem[] = [];
    for (let y = data.birthYear; y <= currentYear + data.futureYears; y++) {
      out.push({
        year: y,
        age: y - data.birthYear,
        kind: y < currentYear ? 'past' : y === currentYear ? 'now' : 'future',
        entry: data.years[String(y)] ?? emptyEntry,
      });
    }
    return out;
  }, [data, currentYear]);

  const store: Store = {
    ready,
    data,
    years,
    currentYear,
    setProfile: (birthYear, name) => setData((d) => ({ ...d, birthYear, name })),
    setFutureYears: (n) => setData((d) => ({ ...d, futureYears: Math.max(1, Math.min(50, n)) })),
    addPhotos: async (year, uris) => {
      const photos: Photo[] = [];
      for (const uri of uris) photos.push(await importPhoto(uri));
      editYear(year, (e) => ({ ...e, photos: [...e.photos, ...photos], coverId: e.coverId ?? photos[0]?.id }));
    },
    removePhoto: (year, photoId) =>
      editYear(year, (e) => {
        const p = e.photos.find((x) => x.id === photoId);
        if (p) deletePhotoFile(p);
        const photos = e.photos.filter((x) => x.id !== photoId);
        return { ...e, photos, coverId: e.coverId === photoId ? photos[0]?.id : e.coverId };
      }),
    setCover: (year, photoId) => editYear(year, (e) => ({ ...e, coverId: photoId })),
    addGoal: (year, text, color) =>
      editYear(year, (e) => ({
        ...e,
        goals: [...e.goals, { id: newId(), text, color, done: false, createdAt: Date.now() }],
      })),
    updateGoal: (year, goalId, patch) =>
      editYear(year, (e) => ({ ...e, goals: e.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)) })),
    removeGoal: (year, goalId) => editYear(year, (e) => ({ ...e, goals: e.goals.filter((g) => g.id !== goalId) })),
    resetAll: () =>
      setData((d) => {
        Object.values(d.years).forEach((e) => e.photos.forEach(deletePhotoFile));
        return emptyData;
      }),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuori da StoreProvider');
  return s;
}

export function coverOf(entry: YearEntry): Photo | undefined {
  return entry.photos.find((p) => p.id === entry.coverId) ?? entry.photos[0];
}
