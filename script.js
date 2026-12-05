
// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const addButton = document.querySelector("#add-button");
const input = document.querySelector("#my-input");
const todoList = document.querySelector("#todo-list");

const clearAllButton = document.querySelector("#clear-all");
const clearCompletedButton = document.querySelector("#clear-completed");
const undoButton = document.querySelector("#undo-button");

const searchInput = document.querySelector("#search-input");
const priorityInput = document.querySelector("#priority");
const categoryInput = document.querySelector("#category");
const dueDateInput = document.querySelector("#due-date");
const dateDisplay = document.querySelector("#date-display");
const sortSelect = document.querySelector("#sort-select");

const totalCount = document.querySelector("#total-count");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");

const progress = document.querySelector("#progress");
const progressText = document.querySelector("#progress-text");

const emptyState = document.querySelector("#empty-state");
const themeToggle = document.querySelector("#theme-toggle");
const filterButtons = document.querySelectorAll(".filter-btn");

// Modal elements
const modal = document.querySelector("#custom-modal");
const modalIcon = document.querySelector("#modal-icon");
const modalTitle = document.querySelector("#modal-title");
const modalMessage = document.querySelector("#modal-message");
const modalInput = document.querySelector("#modal-input");
const modalCancel = document.querySelector("#modal-cancel");
const modalConfirm = document.querySelector("#modal-confirm");

// Toast
const toast = document.querySelector("#toast");


// =====================================
// 2. APPLICATION STATE
// =====================================

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    console.error("Error loading tasks:", error);
    tasks = [];
}

let currentFilter = "all";
let searchText = "";
let deletedTask = null;
let modalResolver = null;
let toastTimer = null;


// =====================================
// 3. CUSTOM TOAST
// =====================================

function showToast(message) {
    toast.innerText = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// =====================================
// 4. CUSTOM MODAL
// =====================================

function openModal({
    icon = "✨",
    title = "Are you sure?",
    message = "Do you want to continue?",
    confirmText = "Confirm",
    showInput = false,
    inputValue = ""
}) {
    return new Promise((resolve) => {
        modalResolver = resolve;

        modalIcon.innerText = icon;
        modalTitle.innerText = title;
        modalMessage.innerText = message;
        modalConfirm.innerText = confirmText;

        modalInput.style.display = showInput ? "block" : "none";
        modalInput.value = inputValue;

        modal.classList.add("show");

        if (showInput) {
            setTimeout(() => {
                modalInput.focus();
                modalInput.select();
            }, 100);
        }
    });
}

function closeModal(result) {
    if (!modalResolver) return;

    const resolve = modalResolver;
    modalResolver = null;

    modal.classList.remove("show");
    modalInput.style.display = "none";

    resolve(result);
}

modalCancel.addEventListener("click", () => {
    closeModal(null);
});

modalConfirm.addEventListener("click", () => {
    if (modalInput.style.display === "block") {
        closeModal(modalInput.value);
    } else {
        closeModal(true);
    }
});

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeModal(null);
    }
});

document.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("show")) return;

    if (event.key === "Escape") {
        closeModal(null);
    }

    if (
        event.key === "Enter" &&
        modalInput.style.display === "block"
    ) {
        closeModal(modalInput.value);
    }
});


// =====================================
// 5. DATE PICKER
// =====================================

function formatDate(dateValue) {
    if (!dateValue) return "";

    const date = new Date(dateValue + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

dateDisplay.addEventListener("click", () => {
    try {
        if (typeof dueDateInput.showPicker === "function") {
            dueDateInput.showPicker();
        } else {
            dueDateInput.click();
        }
    } catch (error) {
        dueDateInput.click();
    }
});

dueDateInput.addEventListener("change", () => {
    dateDisplay.value = formatDate(dueDateInput.value);
});

function resetDateInput() {
    dueDateInput.value = "";
    dateDisplay.value = "";
}


// =====================================
// 6. TASK VALIDATION
// =====================================

function validateTask(text) {
    const validTaskPattern = /^[\p{L}\p{N}\s.,!?'-]+$/u;

    if (!text) {
        showToast("Please enter a task!");
        input.focus();
        return false;
    }

    if (!validTaskPattern.test(text)) {
        showToast("Special characters like @, #, $ are not allowed!");
        input.focus();
        return false;
    }

    return true;
}


// =====================================
// 7. SAVE TASKS
// =====================================

function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Error saving tasks:", error);
        showToast("Unable to save tasks!");
    }
}


// =====================================
// 8. ADD TASK
// =====================================

function addTodo() {
    const text = input.value.trim();

    if (!validateTask(text)) return;

    const task = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: priorityInput.value,
        category: categoryInput.value,
        dueDate: dueDateInput.value,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task);

    deletedTask = null;

    saveTasks();

    input.value = "";
    resetDateInput();

    render();

    showToast("Task added successfully! 🎉");

    input.focus();
}


// =====================================
// 9. EDIT TASK
// =====================================

async function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newText = await openModal({
        icon: "✏️",
        title: "Edit your task",
        message: "Make changes to your task below.",
        confirmText: "Save Changes",
        showInput: true,
        inputValue: task.text
    });

    if (newText === null) return;

    const updatedText = newText.trim();

    if (!validateTask(updatedText)) return;

    task.text = updatedText;

    saveTasks();
    render();

    showToast("Task updated successfully! ✨");
}


// =====================================
// 10. DELETE TASK + UNDO
// =====================================

async function deleteTask(id) {
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) return;

    const confirmed = await openModal({
        icon: "🗑️",
        title: "Delete this task?",
        message: "Are you sure you want to delete this task? You can undo this action.",
        confirmText: "Yes, Delete"
    });

    if (!confirmed) return;

    deletedTask = {
        task: tasks[taskIndex],
        index: taskIndex
    };

    tasks.splice(taskIndex, 1);

    saveTasks();
    render();

    showToast("Task deleted! You can undo it.");
}


// =====================================
// 11. UNDO DELETE
// =====================================

function undoDelete() {
    if (!deletedTask) return;

    tasks.splice(
        deletedTask.index,
        0,
        deletedTask.task
    );

    deletedTask = null;

    saveTasks();
    render();

    showToast("Task restored successfully! ↩️");
}


// =====================================
// 12. COMPLETE / PENDING
// =====================================

function toggleComplete(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    render();

    showToast(
        task.completed
            ? "Task completed! 🎉"
            : "Task marked as pending."
    );
}


// =====================================
// 13. UPDATE STATISTICS
// =====================================

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalCount.innerText = total;
    pendingCount.innerText = pending;
    completedCount.innerText = completed;

    progress.style.width = percentage + "%";
    progressText.innerText = percentage + "%";
}


// =====================================
// 14. SEARCH TASKS
// =====================================

function searchTasks(taskArray) {
    return taskArray.filter(task =>
        task.text.toLowerCase().includes(searchText.toLowerCase())
    );
}


// =====================================
// 15. FILTER TASKS
// =====================================

function filterTasks() {
    let filteredTasks = [...tasks];

    if (currentFilter === "pending") {
        filteredTasks = filteredTasks.filter(
            task => !task.completed
        );
    }

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(
            task => task.completed
        );
    }

    return searchTasks(filteredTasks);
}


// =====================================
// 16. SORT TASKS
// =====================================

function sortTasks(taskArray) {
    const sortedTasks = [...taskArray];

    switch (sortSelect.value) {
        case "newest":
            sortedTasks.sort(
                (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
            );
            break;

        case "oldest":
            sortedTasks.sort(
                (a, b) =>
                    new Date(a.createdAt) - new Date(b.createdAt)
            );
            break;

        case "priority":
            const priorityOrder = {
                high: 1,
                medium: 2,
                low: 3
            };

            sortedTasks.sort(
                (a, b) =>
                    (priorityOrder[a.priority] || 4) -
                    (priorityOrder[b.priority] || 4)
            );
            break;

        case "dueDate":
            sortedTasks.sort((a, b) => {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;

                return a.dueDate.localeCompare(b.dueDate);
            });
            break;
    }

    return sortedTasks;
}


// =====================================
// 17. CREATE TASK ELEMENT
// =====================================

function createTaskElement(task) {
    const li = document.createElement("li");

    li.className = "task-item";

    if (task.completed) {
        li.classList.add("completed");
    }

    const content = document.createElement("div");
    content.className = "task-content";

    const taskText = document.createElement("p");
    taskText.className = "task-text";
    taskText.innerText = task.text;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    // Priority
    const priorityBadge = document.createElement("span");
    priorityBadge.className = `priority ${task.priority}`;
    priorityBadge.innerText = task.priority + " priority";

    // Category
    const categoryBadge = document.createElement("span");
    categoryBadge.innerText = "📁 " + task.category;

    meta.appendChild(priorityBadge);
    meta.appendChild(categoryBadge);

    // Due Date
    if (task.dueDate) {
        const dueDate = document.createElement("span");

        dueDate.innerText = "📅 Due: " + formatDate(task.dueDate);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const taskDate = new Date(task.dueDate + "T00:00:00");

        if (!task.completed && taskDate < today) {
            dueDate.style.color = "#d63031";
            dueDate.innerText += " (Overdue)";
        }

        meta.appendChild(dueDate);
    }

    content.appendChild(taskText);
    content.appendChild(meta);

    // Actions
    const actions = document.createElement("div");
    actions.className = "task-actions";

    // Complete
    const completeBtn = document.createElement("button");
    completeBtn.innerText = task.completed ? "↩️" : "✓";
    completeBtn.title = task.completed ? "Mark Pending" : "Mark Completed";

    completeBtn.addEventListener("click", () => {
        toggleComplete(task.id);
    });

    // Edit
    const editBtn = document.createElement("button");
    editBtn.innerText = "✏️";
    editBtn.title = "Edit Task";

    editBtn.addEventListener("click", () => {
        editTask(task.id);
    });

    // Delete
    const deleteBtn = document.createElement("button");
    deleteBtn.innerText = "🗑️";
    deleteBtn.className = "delete-btn";
    deleteBtn.title = "Delete Task";

    deleteBtn.addEventListener("click", () => {
        deleteTask(task.id);
    });

    actions.appendChild(completeBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(content);
    li.appendChild(actions);

    return li;
}


// =====================================
// 18. RENDER TASKS
// =====================================

function render() {
    todoList.innerHTML = "";

    updateStatistics();

    let filteredTasks = filterTasks();
    filteredTasks = sortTasks(filteredTasks);

    filteredTasks.forEach(task => {
        todoList.appendChild(createTaskElement(task));
    });

    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    undoButton.disabled = !deletedTask;
}


// =====================================
// 19. CLEAR ALL TASKS
// =====================================

clearAllButton.addEventListener("click", async () => {
    if (tasks.length === 0) {
        showToast("There are no tasks to clear.");
        return;
    }

    const confirmed = await openModal({
        icon: "⚠️",
        title: "Clear all tasks?",
        message: "This will permanently remove all your tasks. Are you sure?",
        confirmText: "Yes, Clear All"
    });

    if (!confirmed) return;

    tasks = [];
    deletedTask = null;

    saveTasks();
    render();

    showToast("All tasks cleared successfully.");
});


// =====================================
// 20. CLEAR COMPLETED TASKS
// =====================================

clearCompletedButton.addEventListener("click", async () => {
    const completedTasks = tasks.filter(
        task => task.completed
    );

    if (completedTasks.length === 0) {
        showToast("No completed tasks found!");
        return;
    }

    const confirmed = await openModal({
        icon: "🧹",
        title: "Clear completed tasks?",
        message: `You have ${completedTasks.length} completed task(s). Do you want to remove them?`,
        confirmText: "Yes, Clear"
    });

    if (!confirmed) return;

    tasks = tasks.filter(task => !task.completed);
    deletedTask = null;

    saveTasks();
    render();

    showToast("Completed tasks cleared!");
});


// =====================================
// 21. UNDO BUTTON
// =====================================

undoButton.addEventListener("click", undoDelete);


// =====================================
// 22. ADD BUTTON + ENTER KEY
// =====================================

addButton.addEventListener("click", addTodo);

input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTodo();
    }
});


// =====================================
// 23. SEARCH
// =====================================

searchInput.addEventListener("input", event => {
    searchText = event.target.value.trim();
    render();
});


// =====================================
// 24. FILTER BUTTONS
// =====================================

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        render();
    });
});


// =====================================
// 25. SORT
// =====================================

sortSelect.addEventListener("change", render);


// =====================================
// 26. DARK / LIGHT MODE
// =====================================

function setTheme(theme) {
    document.body.classList.toggle(
        "dark",
        theme === "dark"
    );

    themeToggle.innerText =
        theme === "dark" ? "☀️" : "🌙";

    localStorage.setItem("theme", theme);
}

themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark");

    setTheme(isDark ? "light" : "dark");
});


// =====================================
// 27. INITIALIZE APP
// =====================================

const savedTheme = localStorage.getItem("theme") || "light";

setTheme(savedTheme);

// Restore date display if needed
dateDisplay.value = formatDate(dueDateInput.value);

render();
