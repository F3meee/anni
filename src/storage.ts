import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import type { PostItColor } from './theme';

/** Una foto: salviamo solo il nome del file, il percorso completo cambia tra installazioni. */
export type Photo = { id: string; file: string; addedAt: number };
export type Goal = { id: string; text: string; color: PostItColor; done: boolean; createdAt: number };
export type YearEntry = { photos: Photo[]; goals: Goal[]; coverId?: string };

export type AppData = {
  version: 1;
  birthYear: number | null;
  name: string;
  futureYears: number;
  years: Record<string, YearEntry>;
};

const KEY = 'crescita:data:v1';

export const emptyData: AppData = {
  version: 1,
  birthYear: null,
  name: '',
  futureYears: 10,
  years: {},
};

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyData;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return { ...emptyData, ...parsed, years: parsed.years ?? {} };
  } catch {
    return emptyData;
  }
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function photosDir(): Directory {
  const dir = new Directory(Paths.document, 'photos');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

/** Copia la foto scelta dal rullino dentro l'app, così resta anche se la cancelli dalla galleria. */
export async function importPhoto(sourceUri: string): Promise<Photo> {
  const id = newId();
  const src = new File(sourceUri);
  const ext = (src.extension || '.jpg').replace('.', '') || 'jpg';
  const name = `${id}.${ext}`;
  const dest = new File(photosDir(), name);
  await src.copy(dest);
  return { id, file: name, addedAt: Date.now() };
}

export function photoUri(photo: Photo): string {
  return new File(photosDir(), photo.file).uri;
}

export function deletePhotoFile(photo: Photo): void {
  try {
    const f = new File(photosDir(), photo.file);
    if (f.exists) f.delete();
  } catch {
    // il file non c'è più: niente da fare
  }
}
