import type { Task } from '../data/tasks.ts';

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleTasks(tasks: readonly Task[]): Task[] {
  return shuffle(tasks).map((task) => ({
    ...task,
    answers: shuffle(task.answers),
  }));
}

export function pickOne<T>(items: readonly T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[Math.floor(Math.random() * items.length)];
}