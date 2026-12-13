import type { TestSummary } from '../data/tests.ts';
import type { Task } from '../data/tasks.ts';
import { fetchTasks, fetchTests } from '../api/client.ts';
import {
  loadTasks,
  loadTests,
  readMeta,
  saveTasks,
  saveTests,
  writeMeta,
} from './database.ts';
import { isStale, parseLastSync } from './freshness.ts';

const LAST_SYNC = 'tests.lastSync';

export type DataSource = 'network' | 'cache' | null;

let lastTestsSource: DataSource = null;
let inFlightTests: Promise<TestSummary[]> | null = null;

export function getLastTestsSource(): DataSource {
  return lastTestsSource;
}

async function loadOrFetchTests(force: boolean): Promise<TestSummary[]> {
  const stored = await loadTests();
  const lastSync = parseLastSync(await readMeta(LAST_SYNC));

  if (!force && !isStale(lastSync, new Date()) && stored.length > 0) {
    if (lastTestsSource === null) lastTestsSource = 'cache';
    return stored;
  }

  try {
    const fresh = await fetchTests();
    await saveTests(fresh);
    await writeMeta(LAST_SYNC, new Date().toISOString());
    lastTestsSource = 'network';
    return fresh;
  } catch (caught) {
    if (stored.length > 0) {
      lastTestsSource = 'cache';
      return stored;
    }
    throw caught;
  }
}

export function getTests(force = false): Promise<TestSummary[]> {
  if (inFlightTests) return inFlightTests;

  inFlightTests = loadOrFetchTests(force).finally(() => {
    inFlightTests = null;
  });
  return inFlightTests;
}

export async function getTasks(testId: string, force = false): Promise<Task[]> {
  const stored = await loadTasks(testId);

  if (!force && stored !== null && stored.length > 0) {
    return stored;
  }

  try {
    const fresh = await fetchTasks(testId);
    await saveTasks(testId, fresh);
    return fresh;
  } catch (caught) {
    if (stored !== null && stored.length > 0) return stored;
    throw caught;
  }
}

const testListeners = new Set<() => void>();

export function subscribeTests(listener: () => void): () => void {
  testListeners.add(listener);
  return () => {
    testListeners.delete(listener);
  };
}

export async function refreshTests(): Promise<TestSummary[]> {
  const tests = await getTests(true);
  for (const listener of testListeners) {
    listener();
  }
  return tests;
}