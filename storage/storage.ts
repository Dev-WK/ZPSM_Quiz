import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Result } from '../data/results.ts';

const TERMS_KEY = 'quiz.termsAccepted';
const RESULTS_KEY = 'quiz.results';

export async function getJSON<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    await AsyncStorage.removeItem(key);
    return null;
  }
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function hasAcceptedTerms(): Promise<boolean> {
  const value = await getJSON<boolean>(TERMS_KEY);
  return value === true;
}

export async function acceptTerms(): Promise<void> {
  await setJSON(TERMS_KEY, true);
}

export async function getResults(): Promise<Result[]> {
  const data = await getJSON<Result[]>(RESULTS_KEY);
  return Array.isArray(data) ? data : [];
}

export async function addResult(result: Result): Promise<void> {
  const current = await getResults();
  await setJSON(RESULTS_KEY, [result, ...current]);
}