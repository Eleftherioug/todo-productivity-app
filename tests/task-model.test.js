const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isValidDate, normalizeTask, filterTasks, getCounts } = require('../task-model.js');

test('validates real ISO calendar dates', () => {
  assert.equal(isValidDate('2027-02-28'), true);
  assert.equal(isValidDate('2027-02-30'), false);
  assert.equal(isValidDate('tomorrow'), false);
  assert.equal(isValidDate(''), false);
});

test('normalizes saved tasks and rejects malformed or blank records', () => {
  assert.deepEqual(normalizeTask({ id: 'a', title: '  Plan week  ', done: 1, due: '2027-02-30' }), {
    id: 'a', title: 'Plan week', done: false, due: ''
  });
  assert.equal(normalizeTask({ id: 'b', title: '  ' }), null);
  assert.equal(normalizeTask({ title: 'Missing id' }), null);
});

test('creates, edits, completes, and deletes task records', () => {
  let tasks = [normalizeTask({ id: '1', title: 'Draft', done: false })];
  tasks = tasks.map(task => task.id === '1' ? { ...task, title: 'Final draft' } : task);
  tasks = tasks.map(task => task.id === '1' ? { ...task, done: true } : task);
  assert.equal(tasks[0].title, 'Final draft');
  assert.equal(tasks[0].done, true);
  tasks = tasks.filter(task => task.id !== '1');
  assert.deepEqual(tasks, []);
});

test('filters active and completed tasks and calculates progress counts', () => {
  const tasks = [
    normalizeTask({ id: '1', title: 'Active', done: false }),
    normalizeTask({ id: '2', title: 'Done', done: true }),
  ];
  assert.equal(filterTasks(tasks, 'all').length, 2);
  assert.equal(filterTasks(tasks, 'active')[0].title, 'Active');
  assert.equal(filterTasks(tasks, 'completed')[0].title, 'Done');
  assert.deepEqual(getCounts(tasks), { active: 1, completed: 1, percent: 50 });
  assert.deepEqual(getCounts([]), { active: 0, completed: 0, percent: 0 });
});

test('limits normalized titles to the UI maximum', () => {
  const task = normalizeTask({ id: 'long', title: 'x'.repeat(130) });
  assert.equal(task.title.length, 120);
});
