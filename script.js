// A small local planner: tasks are saved in this browser using localStorage.
const STORAGE_KEY = 'studyday-tasks-v1';

const taskForm = document.querySelector('#task-form');
const taskInput = document.querySelector('#task-input');
const taskTimeInput = document.querySelector('#task-time');
const taskList = document.querySelector('#task-list');
const emptyState = document.querySelector('#empty-state');
const clearCompletedButton = document.querySelector('#clear-completed');
let tasks = loadTasks();

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatTime(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function renderTasks() {
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;

  tasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' is-complete' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark ${task.title} ${task.completed ? 'incomplete' : 'complete'}`);
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    item.append(checkbox, title);
    if (task.time) {
      const time = document.createElement('span');
      time.className = 'task-time';
      time.textContent = formatTime(task.time);
      item.append(time);
    }

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '×';
    deleteButton.setAttribute('aria-label', `Delete ${task.title}`);
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((savedTask) => savedTask.id !== task.id);
      saveTasks();
      renderTasks();
    });
    item.append(deleteButton);
    taskList.append(item);
  });

  updateProgress();
}

function updateProgress() {
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  document.querySelector('#task-count').textContent = total;
  document.querySelector('#task-count-label').textContent = total === 1 ? 'task planned' : 'tasks planned';
  document.querySelector('#completed-count').textContent = completed;
  document.querySelector('#progress-value').textContent = `${percent}%`;
  document.querySelector('#progress-bar').style.width = `${percent}%`;
  document.querySelector('#toolbar-count').textContent = total;
  const remaining = total - completed;
  document.querySelector('#remaining-label').textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;
  document.querySelector('#progress-message').textContent = total === 0
    ? 'Your day is full of possibility'
    : percent === 100 ? 'You did it. Be proud of yourself!' : `${remaining} ${remaining === 1 ? 'task' : 'tasks'} to go at your own pace`;
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;

  tasks.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    time: taskTimeInput.value,
    completed: false
  });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

clearCompletedButton.addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

const today = new Date();
document.querySelector('#today-date').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(today);
document.querySelector('#full-date').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(today).toUpperCase();
renderTasks();
