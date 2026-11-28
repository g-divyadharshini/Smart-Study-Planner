const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskSubjectInput = document.getElementById("task-subject");
const taskPriorityInput = document.getElementById("task-priority");
const taskDateInput = document.getElementById("task-date");
const searchInput = document.getElementById("search-input");
const taskList = document.getElementById("task-list");
const emptyMsg = document.getElementById("empty-msg");

const totalCountEl = document.getElementById("total-count");
const pendingCountEl = document.getElementById("pending-count");
const completedCountEl = document.getElementById("completed-count");
const progressPercentEl = document.getElementById("progress-percent");
const progressFillEl = document.getElementById("progress-fill");

const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

let tasks = JSON.parse(localStorage.getItem("smartStudyTasks")) || [];
let currentFilter = "All";
let searchQuery = "";

// Set default date to today
taskDateInput.valueAsDate = new Date();

function saveTasks() {
  localStorage.setItem("smartStudyTasks", JSON.stringify(tasks));
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(function (t) {
    return t.completed;
  }).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalCountEl.textContent = total;
  pendingCountEl.textContent = pending;
  completedCountEl.textContent = completed;
  progressPercentEl.textContent = percent + "%";
  progressFillEl.style.width = percent + "%";
}

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(function (task) {
    const matchesFilter =
      currentFilter === "All" ||
      (currentFilter === "Pending" && !task.completed) ||
      (currentFilter === "Completed" && task.completed);

    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery) ||
      task.subject.toLowerCase().includes(searchQuery);

    return matchesFilter && matchesSearch;
  });

  if (filteredTasks.length === 0) {
    emptyMsg.style.display = "block";
  } else {
    emptyMsg.style.display = "none";
  }

  filteredTasks.forEach(function (task) {
    const originalIndex = tasks.indexOf(task);
    const li = document.createElement("li");

    const priorityClass = "priority-" + task.priority.toLowerCase();
    const badgeClass = "badge-" + task.priority.toLowerCase();

    li.className = priorityClass + (task.completed ? " completed" : "");

    li.innerHTML =
      '<div class="task-info">' +
      '<span class="task-text">' + task.title + "</span>" +
      '<div class="task-meta">' +
      '<span class="badge subject-badge">' + task.subject + "</span>" +
      '<span class="badge priority-badge ' + badgeClass + '">' + task.priority + "</span>" +
      '<span class="badge date-badge">Due: ' + task.date + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="task-actions">' +
      '<button type="button" class="done-btn" onclick="toggleTask(' + originalIndex + ')">' +
      (task.completed ? "Undo" : "Done") +
      "</button>" +
      '<button type="button" class="delete-btn" onclick="deleteTask(' + originalIndex + ')">Delete</button>' +
      "</div>";

    taskList.appendChild(li);
  });

  updateStats();
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  const subject = taskSubjectInput.value.trim();
  const priority = taskPriorityInput.value;
  const date = taskDateInput.value;

  if (!title || !subject) return;

  tasks.push({
    title: title,
    subject: subject,
    priority: priority,
    date: date,
    completed: false
  });

  saveTasks();
  renderTasks();

  taskTitleInput.value = "";
  taskSubjectInput.value = "";
  taskPriorityInput.value = "Medium";
});

searchInput.addEventListener("input", function (e) {
  searchQuery = e.target.value.toLowerCase().trim();
  renderTasks();
});

filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterButtons.forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    currentFilter = btn.getAttribute("data-filter");
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (t) {
    return !t.completed;
  });
  saveTasks();
  renderTasks();
});

renderTasks();