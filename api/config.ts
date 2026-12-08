const BASE_URL = 'https://tgryl.pl/quiz';

export const API_URLS = {
  tests: `${BASE_URL}/tests`,
  test: (id: string) => `${BASE_URL}/test/${encodeURIComponent(id)}`,
  results: `${BASE_URL}/results?last=20`,
  postResult: `${BASE_URL}/result`,
} as const;

export const TIMEOUT_MS = 10_000;