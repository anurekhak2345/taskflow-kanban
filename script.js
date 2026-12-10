const STATUSES = ['todo', 'in-progress', 'done'];

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

// Single source of truth for all Kanban tasks
let tasks = [
  {
    id: 1,
    title: 'Design project wireframes for sprint review',
    priority: 'high',
    status: 'todo',
    dueDate: 'Dec 12',
  },
  {
    id: 2,
    title: 'Set up color variables and typography scale',
    priority: 'medium',
    status: 'todo',
    dueDate: 'Dec 13',
  },
  {
    id: 3,
    title: 'Draft README with setup instructions',
    priority: 'low',
    status: 'todo',
    dueDate: 'Dec 15',
  },
  {
    id: 4,
    title: 'Build dynamic board rendering with JavaScript',
    priority: 'high',
    status: 'in-progress',
    dueDate: 'Dec 11',
  },
  {
    id: 5,
    title: 'Wire up event delegation for task controls',
    priority: 'medium',
    status: 'in-progress',
    dueDate: 'Dec 12',
  },
  {
    id: 6,
    title: 'Complete Week 1 responsive CSS Grid layout',
    priority: 'low',
    status: 'done',
    dueDate: 'Dec 10',
  },
];

const board = document.getElementById('board');
const columns = document.querySelectorAll('.column');
const addTaskForm = document.getElementById('add-task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function createActionButton({ action, id, label, title, className, disabled = false }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.action = action;
  button.dataset.id = String(id);
  button.textContent = label;
  button.title = title;
  button.setAttribute('aria-label', title);
  button.disabled = disabled;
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
  const moveLeftBtn = createActionButton({
    action: 'move-left',
    id: task.id,
    label: '←',
    title: 'Move task left',
    className: 'card-btn move-btn',
    disabled: statusIndex === 0,
  });
  const moveRightBtn = createActionButton({
    action: 'move-right',
    id: task.id,
    label: '→',
    title: 'Move task right',
    className: 'card-btn move-btn',
    disabled: statusIndex === STATUSES.length - 1,
  });
  const deleteBtn = createActionButton({
    action: 'delete',
    id: task.id,
    label: 'Delete',
    title: 'Delete task',
    className: 'card-btn delete-btn',
  });

  actionsEl.append(moveLeftBtn, moveRightBtn, deleteBtn);
  card.append(titleEl, metaEl, actionsEl);
  return card;
}

function render() {
  columns.forEach((column) => {
    const status = column.dataset.status;
    const taskList = column.querySelector('.task-list');
    const countEl = column.querySelector('.task-count');

    const columnTasks = tasks.filter((task) => task.status === status);

    taskList.innerHTML = '';
    columnTasks.forEach((task) => {
      taskList.appendChild(createTaskCard(task));
    });

    countEl.textContent = `(${columnTasks.length})`;
  });
}

function moveTask(taskId, direction) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  const currentIndex = STATUSES.indexOf(task.status);
  const nextIndex = currentIndex + direction;
  if (nextIndex < 0 || nextIndex >= STATUSES.length) return;

  task.status = STATUSES[nextIndex];
  render();
}

function deleteTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  if (!confirm(`Delete "${task.title}"?`)) return;

  tasks = tasks.filter((item) => item.id !== taskId);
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

addTaskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (!title) {
    taskInput.value = '';
    taskInput.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    title,
    priority: prioritySelect.value,
    status: 'todo',
    dueDate: formatTodayLabel(),
  });

  addTaskForm.reset();
  prioritySelect.value = 'medium';
  taskInput.focus();
  render();
});

// Event delegation: one click listener on the board handles all card buttons
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const taskId = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === 'move-left') {
    moveTask(taskId, -1);
  } else if (action === 'move-right') {
    moveTask(taskId, 1);
  } else if (action === 'delete') {
    deleteTask(taskId);
  }
});

// Stretch goal: double-click a task title to edit it inline
board.addEventListener('dblclick', (event) => {
  const titleEl = event.target.closest('.task-title');
  if (!titleEl) return;

  const card = titleEl.closest('.task-card');
  if (!card) return;

  startEditingTitle(titleEl, Number(card.dataset.id));
});

render();
