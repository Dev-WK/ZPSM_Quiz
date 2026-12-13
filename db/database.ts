import * as SQLite from 'expo-sqlite';
import type { TestSummary } from '../data/tests.ts';
import type { Task } from '../data/tasks.ts';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function openAndInit(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('quiz.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      numberOfTasks INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tasks (
      testId TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
  return db;
}

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openAndInit().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

export async function initDatabase(): Promise<void> {
  await getDb();
}

export async function saveTests(tests: TestSummary[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM tests;');
    for (const test of tests) {
      await db.runAsync(
        'INSERT INTO tests (id, name, description, numberOfTasks) VALUES (?, ?, ?, ?)',
        test.id,
        test.name,
        test.description,
        test.numberOfTasks
      );
    }
  });
}

export async function loadTests(): Promise<TestSummary[]> {
  const db = await getDb();
  return db.getAllAsync<TestSummary>(
    'SELECT id, name, description, numberOfTasks FROM tests'
  );
}

export async function saveTasks(testId: string, tasks: Task[]): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO tasks (testId, payload) VALUES (?, ?)',
    testId,
    JSON.stringify(tasks)
  );
}

export async function loadTasks(testId: string): Promise<Task[] | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ payload: string }>(
    'SELECT payload FROM tasks WHERE testId = ?',
    testId
  );
  if (!row) return null;
  try {
    const parsed: unknown = JSON.parse(row.payload);
    return Array.isArray(parsed) ? (parsed as Task[]) : null;
  } catch {
    return null;
  }
}

export async function readMeta(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    key
  );
  return row ? row.value : null;
}

export async function writeMeta(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
    key,
    value
  );
}