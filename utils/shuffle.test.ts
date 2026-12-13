import test from 'node:test';
import assert from 'node:assert/strict';
import { pickOne, shuffle, shuffleTasks } from './shuffle.ts';

test('shuffle keeps the exact same elements and does not mutate input', () => {
  const original = [1, 2, 3, 4, 5, 6];
  const snapshot = [...original];
  const result = shuffle(original);

  assert.deepEqual(original, snapshot);
  assert.equal(result.length, original.length);
  assert.deepEqual([...result].sort((a, b) => a - b), original);
});

test('shuffle produces different first elements across 200 runs', () => {
  const items = ['a', 'b', 'c', 'd', 'e'];
  const firstElements = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    firstElements.add(shuffle(items)[0]);
  }
  assert.ok(firstElements.size > 1);
});

test('shuffleTasks keeps every answer attached to its own question', () => {
  const tasks = [
    {
      question: 'Q1',
      duration: 15,
      answers: [
        { content: 'Q1-A', isCorrect: true },
        { content: 'Q1-B', isCorrect: false },
      ],
    },
    {
      question: 'Q2',
      duration: 20,
      answers: [
        { content: 'Q2-A', isCorrect: false },
        { content: 'Q2-B', isCorrect: true },
      ],
    },
  ];

  const shuffled = shuffleTasks(tasks);
  assert.equal(shuffled.length, 2);

  for (const task of shuffled) {
    for (const answer of task.answers) {
      assert.ok(answer.content.startsWith(`${task.question}-`));
    }
  }
});

test('pickOne returns undefined for empty list and an existing item otherwise', () => {
  assert.equal(pickOne([]), undefined);

  const items = ['x', 'y', 'z'];
  const picked = pickOne(items);
  assert.ok(picked !== undefined && items.includes(picked));
});