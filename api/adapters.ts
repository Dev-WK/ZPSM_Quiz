import type { TestSummary } from '../data/tests.ts';
import type { Answer, Task } from '../data/tasks.ts';
import type { Result } from '../data/results.ts';

export class ShapeError extends Error {}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(obj: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  throw new ShapeError(`Missing string field: ${keys.join(' | ')}`);
}

function num(obj: Record<string, unknown>, fallback: number, ...keys: string[]): number {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
  }
  return fallback;
}

function reqNum(obj: Record<string, unknown>, ...keys: string[]): number {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
  }
  throw new ShapeError(`Missing number field: ${keys.join(' | ')}`);
}

function toDateOnly(obj: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string') {
      const match = val.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (match) {
        const [, year, first, second] = match;
        if (Number(first) > 12 && Number(second) <= 12) {
          return `${year}-${second}-${first}`;
        }
        return `${year}-${first}-${second}`;
      }
    }
  }
  return '';
}

function extractTimestamp(raw: unknown, id: string): number {
  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    return parseInt(id.slice(0, 8), 16) * 1000;
  }

  if (!isObject(raw)) return 0;
  for (const key of ['createdOn', 'date']) {
    const val = raw[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
    if (typeof val === 'string' && val.trim().length > 0) {
      const match = val.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2}))?/);
      if (match) {
        const [, year, first, second, hh = '00', mm = '00', ss = '00'] = match;
        const [month, day] =
          Number(first) > 12 && Number(second) <= 12 ? [second, first] : [first, second];
        const parsed = Date.parse(`${year}-${month}-${day}T${hh}:${mm}:${ss}`);
        if (!Number.isNaN(parsed)) return parsed;
      }
    }
  }
  return 0;
}

export function toTestSummary(raw: unknown): TestSummary {
  if (!isObject(raw)) throw new ShapeError('A test has to be an object');
  return {
    id: str(raw, 'id', '_id'),
    name: str(raw, 'name', 'title'),
    description: typeof raw.description === 'string' ? raw.description : '',
    numberOfTasks: num(raw, 0, 'numberOfTasks', 'nrOfTasks', 'total'),
  };
}

export function toTestList(raw: unknown): TestSummary[] {
  if (!Array.isArray(raw)) throw new ShapeError('A test list has to be an array');
  const out: TestSummary[] = [];
  for (const item of raw) {
    try {
      out.push(toTestSummary(item));
    } catch (err) {
      if (!(err instanceof ShapeError)) throw err;
    }
  }
  return out;
}

export function toAnswer(raw: unknown): Answer {
  if (!isObject(raw)) throw new ShapeError('An answer has to be an object');
  return {
    content: str(raw, 'content'),
    isCorrect: raw.isCorrect === true,
  };
}

export function toTask(raw: unknown): Task {
  if (!isObject(raw)) throw new ShapeError('A task has to be an object');
  if (!Array.isArray(raw.answers)) throw new ShapeError('Task answers have to be an array');

  const answers: Answer[] = [];
  for (const item of raw.answers) {
    try {
      answers.push(toAnswer(item));
    } catch (err) {
      if (!(err instanceof ShapeError)) throw err;
    }
  }

  if (answers.length === 0) throw new ShapeError('A task must have at least one valid answer');

  return {
    question: str(raw, 'question'),
    answers,
    duration: num(raw, 30, 'duration'),
  };
}

export function toTaskList(raw: unknown): Task[] {
  const list = Array.isArray(raw)
    ? raw
    : isObject(raw) && Array.isArray(raw.tasks)
      ? raw.tasks
      : null;

  if (list === null) throw new ShapeError('Tasks have to be an array');

  const out: Task[] = [];
  for (const item of list) {
    try {
      out.push(toTask(item));
    } catch (err) {
      if (!(err instanceof ShapeError)) throw err;
    }
  }
  return out;
}

export function toResult(raw: unknown): Result {
  if (!isObject(raw)) throw new ShapeError('A result has to be an object');
  return {
    id: str(raw, 'id', '_id'),
    nick: str(raw, 'nick'),
    score: reqNum(raw, 'score'),
    total: reqNum(raw, 'total'),
    type: str(raw, 'type'),
    date: toDateOnly(raw, 'date', 'createdOn'),
  };
}

export function toResultList(raw: unknown): Result[] {
  if (!Array.isArray(raw)) throw new ShapeError('Results have to be an array');
  const entries: { result: Result; ts: number }[] = [];
  for (const item of raw) {
    try {
      const result = toResult(item);
      entries.push({
        result,
        ts: extractTimestamp(item, result.id),
      });
    } catch (err) {
      if (!(err instanceof ShapeError)) throw err;
    }
  }

  entries.sort((a, b) => {
    if (b.ts !== a.ts) return b.ts - a.ts;
    return b.result.id.localeCompare(a.result.id);
  });

  return entries.map((entry) => entry.result);
}