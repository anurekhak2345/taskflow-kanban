const STORAGE_KEY = 'taskflow_tasks';
const SAMPLE_TASKS_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

const STATUSES = ['todo', 'in-progress', 'done'];
const PRIORITIES = ['high', 'medium', 'low'];

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

// JSONPlaceholder returns Latin placeholder titles; map them to readable English tasks
const SAMPLE_TITLE_TRANSLATIONS = {
  'delectus aut autem': 'Set up project repository and starter files',
  'quis ut nam facilis et officia qui': 'Design responsive Kanban board columns',
  'fugiat veniam minus': 'Implement add, move, and delete task actions',
  'et porro tempora': 'Connect localStorage persistence for saved tasks',
  'laboriosam mollitia et enim quasi adipisci quia provident illum':
    'Test offline import error handling and search filter',
};

let idCounter = 0;
let searchQuery = '';
let priorityFilter = 'all';

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Single source of truth for all Kanban tasks
let tasks = loadTasks();

const board = document.getElementById('board');
const columns = document.querySelectorAll('.column');
const addTaskForm = document.getElementById('add-task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const searchInput = document.getElementById('search-input');
const priorityFilterSelect = document.getElementById('priority-filter');
const importBtn = document.getElementById('import-btn');
const clearBoardBtn = document.getElementById('clear-board-btn');
const statusMessage = document.getElementById('status-message');

function generateId() {
  idCounter = (idCounter + 1) % 1000;
  return Date.now() * 1000 + idCounter;
}

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function setStatusMessage(message = '', type = '') {
  statusMessage.textContent = message;
  statusMessage.className = type ? `status-message is-${type}` : 'status-message';
}

function createActionButton({ action, id, status, label, title, className }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.action = action;
  button.dataset.id = String(id);
  if (status) {
    button.dataset.status = status;
  }
  button.textContent = label;
  button.title = title;
  button.setAttribute('aria-label', title);
  return button;
}

function createTaskCard(task) {
  const card = document.createElement('article');
  card.className = 'task-card';
  card.dataset.id = String(task.id);

  const titleEl = document.createElement('h3');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;
  titleEl.title = 'Double-click to edit title';

  const metaEl = document.createElement('div');
  metaEl.className = 'task-meta';

  const priorityEl = document.createElement('span');
  priorityEl.className = `priority-badge priority-${task.priority}`;
  priorityEl.textContent = PRIORITY_LABELS[task.priority] || task.priority;

  const dueDateEl = document.createElement('time');
  dueDateEl.className = 'task-due-date';
  dueDateEl.textContent = `Due ${task.dueDate}`;

  metaEl.append(priorityEl, dueDateEl);

  const actionsEl = document.createElement('div');
  actionsEl.className = 'card-actions';

  const statusIndex = STATUSES.indexOf(task.status);
  [statusIndex - 1, statusIndex + 1].forEach((targetIndex) => {
    if (targetIndex < 0 || targetIndex >= STATUSES.length) return;

    const targetStatus = STATUSES[targetIndex];
    const targetLabel = STATUS_LABELS[targetStatus];
    actionsEl.appendChild(
      createActionButton({
        action: 'move',
        id: task.id,
        status: targetStatus,
        label: targetLabel,
        title: `Move task to ${targetLabel}`,
        className: 'card-btn move-btn',
      })
    );
  });

  const deleteBtn = createActionButton({
    action: 'delete',
    id: task.id,
    label: 'Delete',
    title: 'Delete task',
    className: 'card-btn delete-btn',
  });

  actionsEl.appendChild(deleteBtn);
  card.append(titleEl, metaEl, actionsEl);
  return card;
}

function matchesFilters(task) {
  const matchesSearch = task.title.toLowerCase().includes(searchQuery);
  const matchesPriority =
    priorityFilter === 'all' || task.priority === priorityFilter;
  return matchesSearch && matchesPriority;
}

function render() {
  columns.forEach((column) => {
    const status = column.dataset.status;
    const taskList = column.querySelector('.task-list');
    const countEl = column.querySelector('.task-count');

    const visibleTasks = tasks.filter(
      (task) => task.status === status && matchesFilters(task)
    );

    taskList.innerHTML = '';
    visibleTasks.forEach((task) => {
      taskList.appendChild(createTaskCard(task));
    });

    countEl.textContent = `(${visibleTasks.length})`;
  });

  clearBoardBtn.disabled = tasks.length === 0;
}

function moveTask(taskId, targetStatus) {
  if (!STATUSES.includes(targetStatus)) return;

  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  task.status = targetStatus;
  saveTasks();
  render();
}

function deleteTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  if (!confirm(`Delete "${task.title}"?`)) return;

  tasks = tasks.filter((item) => item.id !== taskId);
  saveTasks();
  render();
}

function startEditingTitle(titleEl, taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task || titleEl.querySelector('.task-edit-input')) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-edit-input';
  input.value = task.title;

  let finished = false;
  function finishEdit(saveChanges) {
    if (finished) return;
    finished = true;

    const updatedTitle = input.value.trim();
    if (saveChanges && updatedTitle) {
      task.title = updatedTitle;
      saveTasks();
    }
    render();
  }

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      finishEdit(true);
    } else if (event.key === 'Escape') {
      finishEdit(false);
    }
  });

  input.addEventListener('blur', () => finishEdit(true));

  titleEl.textContent = '';
  titleEl.appendChild(input);
  input.focus();
  input.select();
}

async function importSampleTasks() {
  importBtn.disabled = true;
  importBtn.textContent = 'Importing...';
  setStatusMessage('');

  try {
    const response = await fetch(SAMPLE_TASKS_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const items = await response.json();
    const importedTasks = items.map((item, index) => ({
      id: generateId(),
      title: SAMPLE_TITLE_TRANSLATIONS[item.title] || item.title,
      priority: PRIORITIES[index % PRIORITIES.length],
      status: item.completed ? 'done' : 'todo',
      dueDate: formatTodayLabel(),
    }));

    tasks.push(...importedTasks);
    saveTasks();
    render();
    setStatusMessage(`Imported ${importedTasks.length} sample tasks.`, 'success');
  } catch (error) {
    setStatusMessage(
      'Unable to import sample tasks. Please check your internet connection and try again.',
      'error'
    );
  } finally {
    importBtn.disabled = false;
    importBtn.textContent = 'Import sample tasks';
  }
}

addTaskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (!title) {
    taskInput.value = '';
    taskInput.focus();
    return;
  }

  tasks.push({
    id: generateId(),
    title,
    priority: prioritySelect.value,
    status: 'todo',
    dueDate: formatTodayLabel(),
  });

  saveTasks();
  setStatusMessage('');
  addTaskForm.reset();
  prioritySelect.value = 'medium';
  taskInput.focus();
  render();
});

searchInput.addEventListener('input', (event) => {
  searchQuery = event.target.value.trim().toLowerCase();
  render();
});

priorityFilterSelect.addEventListener('change', (event) => {
  priorityFilter = event.target.value;
  render();
});

importBtn.addEventListener('click', importSampleTasks);

clearBoardBtn.addEventListener('click', () => {
  if (tasks.length === 0) return;
  if (!confirm('Clear all tasks from the board?')) return;

  tasks = [];
  saveTasks();
  setStatusMessage('Board cleared.');
  render();
});

// Event delegation: one click listener on the board handles all card buttons
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const taskId = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === 'move') {
    moveTask(taskId, button.dataset.status);
  } else if (action === 'delete') {
    deleteTask(taskId);
  }
});

// Double-click a task title to edit it inline
board.addEventListener('dblclick', (event) => {
  const titleEl = event.target.closest('.task-title');
  if (!titleEl) return;

  const card = titleEl.closest('.task-card');
  if (!card) return;

  startEditingTitle(titleEl, Number(card.dataset.id));
});

render();
