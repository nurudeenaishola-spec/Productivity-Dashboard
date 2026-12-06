// Task Manager with LocalStorage Persistence & Productivity Ring Sync
const TASKS_STORAGE_KEY = 'apex_tasks';

const defaultTasks = [
  { id: 1, title: 'Finish Web Development Assignment', priority: 'High', completed: false },
  { id: 2, title: 'Review Data Structures Lecture Notes', priority: 'Medium', completed: true },
  { id: 3, title: 'Push GitHub Portfolio Updates', priority: 'Low', completed: false }
];

let tasks = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : defaultTasks;
  } catch (e) {
    return defaultTasks;
  }
})();

const taskList = document.getElementById('task-list');
const addTaskBtn = document.getElementById('add-task-btn');
const taskModal = document.getElementById('task-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const saveTaskBtn = document.getElementById('save-task-btn');
const taskTitleInput = document.getElementById('task-title-input');
const taskPriorityInput = document.getElementById('task-priority-input');

const priorityStyles = {
  High: 'bg-red-500/20 text-red-300',
  Medium: 'bg-yellow-500/20 text-yellow-300',
  Low: 'bg-emerald-500/20 text-emerald-300'
};

function renderTasks() {
  if (!taskList) return;
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    taskList.innerHTML = '<li class="text-xs text-slate-400 italic text-center py-4">All tasks cleared! Click + Add Task to plan your next win.</li>';
    return;
  }

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'glass-input p-3 rounded-xl flex items-center justify-between transition-all ' + (task.completed ? 'opacity-55' : '');

    const left = document.createElement('div');
    left.className = 'flex items-center gap-3 min-w-0';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(task.completed);
    checkbox.className = 'w-4 h-4 rounded accent-purple-500 cursor-pointer shrink-0';
    checkbox.onchange = () => window.toggleTask(task.id);

    const span = document.createElement('span');
    span.className = 'text-sm truncate ' + (task.completed ? 'line-through text-slate-400' : '');
    span.textContent = task.title;

    left.appendChild(checkbox);
    left.appendChild(span);

    const right = document.createElement('div');
    right.className = 'flex items-center gap-3 shrink-0';

    const badge = document.createElement('span');
    badge.className = 'text-xs px-2 py-0.5 rounded font-semibold ' + (priorityStyles[task.priority] || priorityStyles.Medium);
    badge.textContent = task.priority;

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'text-slate-400 hover:text-red-400 transition-colors cursor-pointer';
    delBtn.onclick = () => window.deleteTask(task.id);
    delBtn.innerHTML = '<i data-lucide="trash-2" class="w-4 h-4"></i>';

    right.appendChild(badge);
    right.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(right);
    taskList.appendChild(li);
  });

  if (window.lucide) lucide.createIcons();
}

function saveAndRenderTasks() {
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  renderTasks();
  if (typeof window.updateSidebarProductivityScore === 'function') {
    window.updateSidebarProductivityScore();
  }
  if (typeof window.refreshNotifications === 'function') {
    window.refreshNotifications();
  }
}

window.toggleTask = function(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveAndRenderTasks();
};

window.deleteTask = function(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveAndRenderTasks();
};

if (addTaskBtn) {
  addTaskBtn.addEventListener('click', () => {
    taskModal?.classList.remove('hidden');
    taskModal?.classList.add('flex');
    taskTitleInput?.focus();
  });
}

function closeModal() {
  taskModal?.classList.add('hidden');
  taskModal?.classList.remove('flex');
  if (taskTitleInput) taskTitleInput.value = '';
}

closeModalBtn?.addEventListener('click', closeModal);

saveTaskBtn?.addEventListener('click', () => {
  const title = (taskTitleInput?.value || '').trim();
  const priority = taskPriorityInput?.value || 'Medium';

  if (!title) {
    alert('Please enter a task description.');
    return;
  }

  tasks.unshift({
    id: Date.now(),
    title,
    priority,
    completed: false
  });

  saveAndRenderTasks();
  closeModal();
});

renderTasks();