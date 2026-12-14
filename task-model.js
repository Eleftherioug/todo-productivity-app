(function (root) {
  function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }

  function isOverdue(dueDate, currentDate = new Date()) {
    if (!isValidDate(dueDate)) return false;
    const localToday = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    return dueDate < localToday;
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

  function sortTasks(tasks, order) {
    if (order !== 'due-asc' && order !== 'due-desc') return tasks.slice();
    return tasks.map((task, index) => ({ task, index })).sort((a, b) => {
      const dateA = isValidDate(a.task.due) ? a.task.due : '';
      const dateB = isValidDate(b.task.due) ? b.task.due : '';
      if (!dateA || !dateB) {
        if (!dateA && !dateB) return a.index - b.index;
        return dateA ? -1 : 1;
      }
      if (dateA === dateB) return a.index - b.index;
      const comparison = dateA < dateB ? -1 : 1;
      return order === 'due-asc' ? comparison : -comparison;
    }).map(entry => entry.task);
  }

  function getCounts(tasks) {
    const completed = tasks.filter(task => task.done).length;
    return { active: tasks.length - completed, completed, percent: tasks.length ? Math.round(completed / tasks.length * 100) : 0 };
  }

  const api = { isValidDate, isOverdue, normalizeTask, filterTasks, sortTasks, getCounts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DaymarkTasks = api;
})(globalThis);
