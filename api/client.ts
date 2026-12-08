import type { TestSummary } from '../data/tests.ts';
import type { Task } from '../data/tasks.ts';
import type { Result } from '../data/results.ts';
import { toResultList, toTaskList, toTestList } from './adapters.ts';
import { API_URLS, TIMEOUT_MS } from './config.ts';

export class NetworkError extends Error {}

export async function request(url: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      throw new NetworkError(`HTTP ${response.status} for ${url}`);
    }
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchTests(): Promise<TestSummary[]> {
  const response = await request(API_URLS.tests);
  const raw: unknown = await response.json();
  return toTestList(raw);
}

export async function fetchTasks(testId: string): Promise<Task[]> {
  const response = await request(API_URLS.test(testId));
  const raw: unknown = await response.json();
  return toTaskList(raw);
}

export async function fetchResults(): Promise<Result[]> {
  const response = await request(API_URLS.results);
  const raw: unknown = await response.json();
  return toResultList(raw);
}

export type PostResultPayload = {
  nick: string;
  score: number;
  total: number;
  type: string;
};

export async function postResult(payload: PostResultPayload): Promise<void> {
  await request(API_URLS.postResult, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}