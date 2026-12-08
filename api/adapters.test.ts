import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ShapeError,
  toAnswer,
  toResult,
  toResultList,
  toTaskList,
  toTestList,
  toTestSummary,
} from './adapters.ts';

test('_id is accepted where id is expected', () => {
  const summary = toTestSummary({ _id: 'xyz', name: 'Historia', nrOfTasks: 10 });
  assert.equal(summary.id, 'xyz');
  assert.equal(summary.numberOfTasks, 10);
  assert.equal(summary.description, '');
});

test('missing required field throws ShapeError', () => {
  assert.throws(() => toTestSummary({ id: 'abc' }), ShapeError);
});

test('wrong field type throws ShapeError', () => {
  assert.throws(() => toTestSummary({ id: 123, name: 'Test' }), ShapeError);
});

test('one broken entry does not take the whole list down', () => {
  const list = toTestList([
    { id: 'a', name: 'First' },
    { id: 'b' },
    { id: 'c', name: 'Third' },
  ]);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, 'a');
  assert.equal(list[1].id, 'c');
});

test('non-array list throws ShapeError', () => {
  assert.throws(() => toTestList({ id: 'a' }), ShapeError);
});

test('isCorrect holding truthy string "yes" becomes false', () => {
  const answer = toAnswer({ content: 'Rzym', isCorrect: 'yes' });
  assert.equal(answer.isCorrect, false);
});

test('toTaskList reads tasks from test object and handles empty array', () => {
  assert.deepEqual(toTaskList({ id: '1', tasks: [] }), []);

  const tasks = toTaskList({
    tasks: [
      {
        question: '2 + 2?',
        duration: 15,
        answers: [
          { content: '4', isCorrect: true },
          { content: '5', isCorrect: false },
        ],
      },
      { question: 'Broken task without answers' },
    ],
  });
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].answers[0].isCorrect, true);
});

test('result trims timestamp to YYYY-MM-DD and uses _id as id', () => {
  const result = toResult({
    _id: 'res-42',
    nick: 'Tomek',
    score: 8,
    total: 10,
    type: 'Historia',
    createdOn: '2026-09-22 14:35:10',
  });
  assert.equal(result.id, 'res-42');
  assert.equal(result.date, '2026-09-22');
});

test('result list skips entries with invalid score type', () => {
  const list = toResultList([
    { _id: '1', nick: 'Ola', score: 5, total: 10, type: 'Geografia', createdOn: '2026-09-20' },
    { _id: '2', nick: 'Jan', score: '5', total: 10, type: 'Geografia', createdOn: '2026-09-20' },
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].nick, 'Ola');
});