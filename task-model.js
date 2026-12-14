(function (root) {
  function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }

  function normalizeTask(task) {
    if (!task || typeof task.id !== 'string' || typeof task.title !== 'string') return null;
    const title = task.title.trim().slice(0, 120);
    if (!title) return null;
    return { ...task, title, done: task.done === true, due: isValidDate(task.due) ? task.due : '' };
  }

  function filterTasks(tasks, filter) {
    return tasks.filter(task => filter === 'all' || (filter === 'active' ? !task.done : task.done));
  }

  function getCounts(tasks) {
    const completed = tasks.filter(task => task.done).length;
    return { active: tasks.length - completed, completed, percent: tasks.length ? Math.round(completed / tasks.length * 100) : 0 };
  }

  const api = { isValidDate, normalizeTask, filterTasks, getCounts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DaymarkTasks = api;
})(globalThis);
