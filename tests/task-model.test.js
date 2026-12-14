const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isValidDate, isOverdue, normalizeTask, filterTasks, sortTasks, getCounts } = require('../task-model.js');

test('validates real ISO calendar dates', () => {
  assert.equal(isValidDate('2027-02-28'), true);
  assert.equal(isValidDate('2027-02-30'), false);
  assert.equal(isValidDate('tomorrow'), false);
  assert.equal(isValidDate(''), false);
});

test('overdue status uses the local calendar date boundaries', () => {
  const localToday = new Date(2027, 5, 15, 0, 30);
  assert.equal(isOverdue('2027-06-15', localToday), false);
  assert.equal(isOverdue('2027-06-14', localToday), true);
  assert.equal(isOverdue('2027-06-16', localToday), false);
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

test('default sorting preserves the original order without changing the source array', () => {
  const tasks = [
    normalizeTask({ id: 'later', title: 'Later', due: '2027-06-02' }),
    normalizeTask({ id: 'none', title: 'No date' }),
    normalizeTask({ id: 'earlier', title: 'Earlier', due: '2027-06-01' }),
  ];
  const originalTasks = tasks.slice();
  assert.deepEqual(sortTasks(tasks, 'default'), originalTasks);
  assert.deepEqual(tasks, originalTasks);
});

test('earliest due date sorting puts undated tasks last and preserves ties', () => {
  const tasks = [
    normalizeTask({ id: 'late', title: 'Late', due: '2027-06-03' }),
    normalizeTask({ id: 'tie-a', title: 'Tie A', due: '2027-06-01' }),
    normalizeTask({ id: 'none-a', title: 'No date A' }),
    normalizeTask({ id: 'tie-b', title: 'Tie B', due: '2027-06-01' }),
    normalizeTask({ id: 'early', title: 'Early', due: '2027-05-30' }),
    normalizeTask({ id: 'none-b', title: 'No date B' }),
  ];
  const originalIds = tasks.map(task => task.id);
  const sorted = sortTasks(tasks, 'due-asc');
  assert.deepEqual(sorted.map(task => task.id), ['early', 'tie-a', 'tie-b', 'late', 'none-a', 'none-b']);
  assert.deepEqual(tasks.map(task => task.id), originalIds);
});

test('latest due date sorting puts undated tasks last and preserves ties', () => {
  const tasks = [
    normalizeTask({ id: 'early', title: 'Early', due: '2027-06-01' }),
    normalizeTask({ id: 'none-a', title: 'No date A' }),
    normalizeTask({ id: 'tie-a', title: 'Tie A', due: '2027-06-03' }),
    normalizeTask({ id: 'late', title: 'Late', due: '2027-06-05' }),
    normalizeTask({ id: 'tie-b', title: 'Tie B', due: '2027-06-03' }),
    normalizeTask({ id: 'none-b', title: 'No date B' }),
  ];
  const originalIds = tasks.map(task => task.id);
  const sorted = sortTasks(tasks, 'due-desc');
  assert.deepEqual(sorted.map(task => task.id), ['late', 'tie-a', 'tie-b', 'early', 'none-a', 'none-b']);
  assert.deepEqual(tasks.map(task => task.id), originalIds);
});
