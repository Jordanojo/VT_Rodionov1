const STORAGE_KEY = 'tasks';

const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDateInput = document.getElementById('task-date');
const errorMessage = document.getElementById('error-message');
const statusFilter = document.getElementById('status-filter');
const taskList = document.getElementById('task-list');
const statsBar = document.getElementById('stats-bar');

let tasks = [];

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      tasks = JSON.parse(saved);
    } catch (e) {
      tasks = [];
    }
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getTodayStr() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${day}.${month}.${year}`;
}

function isOverdue(task) {
  const today = getTodayStr();
  return task.date < today && task.status !== 'done';
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'done').length;
  const overdue = tasks.filter(t => isOverdue(t)).length;
  statsBar.textContent = `Всего: ${total} | Выполнено: ${completed} | Просрочено: ${overdue}`;
}

function renderTasks() {
  const filterValue = statusFilter.value;

  const filteredTasks = tasks.filter(task => {
    if (filterValue === 'all') return true;
    return task.status === filterValue;
  });

  // Сортировка по возрастанию даты (ближайшие сверху)
  filteredTasks.sort((a, b) => a.date.localeCompare(b.date));

  taskList.innerHTML = '';

  if (filteredTasks.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'empty-state';
    emptyItem.textContent = 'Задач нет';
    taskList.appendChild(emptyItem);
  } else {
    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item';
      if (isOverdue(task)) {
        li.classList.add('overdue');
      }

      const infoDiv = document.createElement('div');
      infoDiv.className = 'task-info';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'task-title';
      titleSpan.textContent = task.title;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'task-date';
      dateSpan.textContent = `📅 ${formatDate(task.date)}`;

      infoDiv.appendChild(titleSpan);
      infoDiv.appendChild(dateSpan);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';

      const select = document.createElement('select');
      select.className = 'status-select';

      const statuses = [
        { value: 'todo', label: 'В работе' },
        { value: 'done', label: 'Выполнено' },
        { value: 'postponed', label: 'Отложено' }
      ];

      statuses.forEach(st => {
        const option = document.createElement('option');
        option.value = st.value;
        option.textContent = st.label;
        if (task.status === st.value) {
          option.selected = true;
        }
        select.appendChild(option);
      });

      select.addEventListener('change', (e) => {
        changeTaskStatus(task.id, e.target.value);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-delete';
      deleteBtn.textContent = 'Удалить';

      deleteBtn.addEventListener('click', () => {
        deleteTask(task.id);
      });

      actionsDiv.appendChild(select);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(infoDiv);
      li.appendChild(actionsDiv);
      taskList.appendChild(li);
    });
  }

  updateStats();
}

function addTask(title, date) {
  const newTask = {
    id: Date.now(),
    title: title,
    date: date,
    status: 'todo'
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();
}

function changeTaskStatus(id, newStatus) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.status = newStatus;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const confirmed = confirm(`Удалить задачу «${task.title}»?`);
  if (confirmed) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }
}

taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  errorMessage.textContent = '';

  const title = taskTitleInput.value.trim();
  const date = taskDateInput.value;

  if (!title) {
    errorMessage.textContent = 'Ошибка: введите название задачи (от 1 до 100 символов).';
    return;
  }

  if (title.length > 100) {
    errorMessage.textContent = 'Ошибка: название задачи не должно превышать 100 символов.';
    return;
  }

  if (!date) {
    errorMessage.textContent = 'Ошибка: выберите дату выполнения.';
    return;
  }

  addTask(title, date);
  taskForm.reset();
});

statusFilter.addEventListener('change', () => {
  renderTasks();
});

// Инициализация при загрузке страницы
loadTasks();
renderTasks();
