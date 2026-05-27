const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const remainingEl = document.getElementById('remaining');
const clearBtn = document.getElementById('clearCompleted');
const filters = document.querySelectorAll('[data-filter]');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let filter = localStorage.getItem('filter') || 'all';

function saveTasks(){
  localStorage.setItem('tasks', JSON.stringify(tasks));
  localStorage.setItem('filter', filter);
}

function createTaskElement(task, index){
  const li = document.createElement('li');
  li.className = 'task-item';
  li.draggable = true;

  const left = document.createElement('div');
  left.className = 'task-left';

  const dragHandle = document.createElement('button');
  dragHandle.className = 'icon-btn drag-handle';
  dragHandle.textContent = '⋮';
  dragHandle.title = 'Drag to reorder';

  const check = document.createElement('button');
  check.className = 'check' + (task.completed ? ' checked' : '');
  check.innerHTML = task.completed ? '✓' : '';
  check.title = 'Toggle complete';
  check.addEventListener('click', () => toggleTask(index));

  const text = document.createElement('div');
  text.className = 'task-text' + (task.completed ? ' completed' : '');
  text.textContent = task.text;
  text.title = 'Double-click to edit';
  text.addEventListener('dblclick', () => editTask(index));

  left.appendChild(dragHandle);
  left.appendChild(check);
  left.appendChild(text);

  const actions = document.createElement('div');
  actions.className = 'item-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'icon-btn';
  editBtn.textContent = '✎';
  editBtn.title = 'Edit';
  editBtn.addEventListener('click', () => editTask(index));

  const delBtn = document.createElement('button');
  delBtn.className = 'icon-btn danger';
  delBtn.textContent = '🗑';
  delBtn.title = 'Delete';
  delBtn.addEventListener('click', () => deleteTask(index));

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  li.appendChild(left);
  li.appendChild(actions);

  // Drag-and-drop handlers
  li.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', index);
    li.classList.add('dragging');
  });
  li.addEventListener('dragend', () => li.classList.remove('dragging'));
  li.addEventListener('dragover', (e) => e.preventDefault());
  li.addEventListener('drop', (e) => {
    e.preventDefault();
    const from = Number(e.dataTransfer.getData('text/plain'));
    const to = index;
    if (isNaN(from) || from === to) return;
    const [moved] = tasks.splice(from, 1);
    tasks.splice(to, 0, moved);
    renderTasks();
  });

  return li;
}

function renderTasks(){
  taskList.innerHTML = '';

  const visible = tasks
    .map((t,i)=>({t,i}))
    .filter(({t}) => filter === 'all' || (filter === 'active' && !t.completed) || (filter === 'completed' && t.completed));

  if(visible.length === 0){
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
  }

  visible.forEach(({t,i}) => taskList.appendChild(createTaskElement(t,i)));

  const remaining = tasks.filter(t => !t.completed).length;
  remainingEl.textContent = remaining;
  filters.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));

  saveTasks();
}

function addTask(){
  const text = taskInput.value.trim();
  if(!text) return;

  tasks.push({text, completed:false});
  taskInput.value = '';
  renderTasks();
}

function toggleTask(index){
  tasks[index].completed = !tasks[index].completed;
  renderTasks();
}

function deleteTask(index){
  if(!confirm('Delete this task?')) return;
  tasks.splice(index,1);
  renderTasks();
}

function editTask(index){
  const newText = prompt('Edit task', tasks[index].text);
  if(newText === null) return;
  const trimmed = newText.trim();
  if(trimmed === '') return alert('Task cannot be empty');
  tasks[index].text = trimmed;
  renderTasks();
}

function clearCompleted(){
  tasks = tasks.filter(t => !t.completed);
  renderTasks();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => { if(e.key === 'Enter') addTask(); });
clearBtn.addEventListener('click', clearCompleted);
filters.forEach(btn => btn.addEventListener('click', ()=>{ filter = btn.dataset.filter; renderTasks(); }));

renderTasks();

// Theme toggle (persisted)
const themeToggle = document.getElementById('themeToggle');
if(themeToggle){
  const savedTheme = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const applyTheme = (t) => {
    if(t === 'dark') document.body.classList.add('dark'); else document.body.classList.remove('dark');
    themeToggle.textContent = t === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('theme', t);
  };
  themeToggle.addEventListener('click', () => applyTheme(document.body.classList.contains('dark') ? 'light' : 'dark'));
  applyTheme(savedTheme);
}