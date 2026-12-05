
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
const sortSelect = document.querySelector("#sort-select");

const totalCount = document.querySelector("#total-count");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");

const progress = document.querySelector("#progress");
const progressText = document.querySelector("#progress-text");

const emptyState = document.querySelector("#empty-state");
const themeToggle = document.querySelector("#theme-toggle");

const filterButtons = document.querySelectorAll(".filter-btn");


const dateDisplay = document.querySelector("#date-display");

dateDisplay.addEventListener("click", () => {
    if (typeof dueDateInput.showPicker === "function") {
        dueDateInput.showPicker();
    } else {
        dueDateInput.click();
    }
});

dueDateInput.addEventListener("change", () => {
    if (dueDateInput.value) {
        const selectedDate = new Date(
            dueDateInput.value + "T00:00:00"
        );

        dateDisplay.value = selectedDate.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    } else {
        dateDisplay.value = "";
    }
});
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


// =====================================
// 3. TASK VALIDATION
// =====================================

function validateTask(text) {

    const validTaskPattern = /^[\p{L}\p{N}\s.,!?'-]+$/u;

    if (!text) {
        alert("Please enter a task!");
        input.focus();
        return false;
    }

    if (!validTaskPattern.test(text)) {
        alert("Special characters like @, #, $ are not allowed!");
        input.focus();
        return false;
    }

    return true;
}


// =====================================
// 4. SAVE TASKS
// =====================================

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}


// =====================================
// 5. ADD TASK
// =====================================

function addTodo() {

    const text = input.value.trim();

    if (!validateTask(text)) {
        return;
    }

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
    dueDateInput.value = "";

    render();

    input.focus();

}


// =====================================
// 6. EDIT TASK
// =====================================

function editTask(id) {

    const task = tasks.find(
        task => task.id === id
    );

    if (!task) return;

    const newText = prompt(
        "Edit your task:",
        task.text
    );

    if (newText === null) return;

    const updatedText = newText.trim();

    if (!validateTask(updatedText)) {
        return;
    }

    task.text = updatedText;

    saveTasks();

    render();

}


// =====================================
// 7. DELETE TASK + UNDO
// =====================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    // Find task and its original position
    const taskIndex = tasks.findIndex(
        task => task.id === id
    );

    if (taskIndex === -1) return;

    // Store deleted task for Undo
    deletedTask = {

        task: tasks[taskIndex],

        index: taskIndex

    };

    // Remove task
    tasks.splice(taskIndex, 1);

    saveTasks();

    // Refresh UI
    render();

}


// =====================================
// 8. UNDO DELETE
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

}


// =====================================
// 9. COMPLETE / PENDING TASK
// =====================================

function toggleComplete(id) {

    const task = tasks.find(
        task => task.id === id
    );

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();

    render();

}


// =====================================
// 10. UPDATE STATISTICS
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
// 11. SEARCH TASKS
// =====================================

function searchTasks(taskArray) {

    return taskArray.filter(task =>

        task.text
            .toLowerCase()
            .includes(searchText.toLowerCase())

    );

}


// =====================================
// 12. FILTER TASKS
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

    filteredTasks = searchTasks(filteredTasks);

    return filteredTasks;

}


// =====================================
// 13. SORT TASKS
// =====================================

function sortTasks(taskArray) {

    const sortedTasks = [...taskArray];

    switch (sortSelect.value) {

        case "newest":

            sortedTasks.sort(
                (a, b) =>
                    new Date(b.createdAt) -
                    new Date(a.createdAt)
            );

            break;

        case "oldest":

            sortedTasks.sort(
                (a, b) =>
                    new Date(a.createdAt) -
                    new Date(b.createdAt)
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
                    priorityOrder[a.priority] -
                    priorityOrder[b.priority]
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
// 14. CREATE TASK ELEMENT
// =====================================

function createTaskElement(task) {

    const li = document.createElement("li");

    li.className = "task-item";

    if (task.completed) {
        li.classList.add("completed");
    }

    // Task Content

    const content = document.createElement("div");

    content.className = "task-content";

    const taskText = document.createElement("p");

    taskText.className = "task-text";

    taskText.innerText = task.text;

    const meta = document.createElement("div");

    meta.className = "task-meta";


    // Priority Badge

    const priorityBadge = document.createElement("span");

    priorityBadge.className =
        `priority ${task.priority}`;

    priorityBadge.innerText =
        task.priority + " priority";


    // Category

    const categoryBadge = document.createElement("span");

    categoryBadge.innerText =
        "📁 " + task.category;

    meta.appendChild(priorityBadge);

    meta.appendChild(categoryBadge);


    // Due Date

    if (task.dueDate) {

        const dueDate = document.createElement("span");

        dueDate.innerText =
            "📅 " + task.dueDate;

        const today = new Date()
            .toLocaleDateString("en-CA");

        if (
            !task.completed &&
            task.dueDate < today
        ) {

            dueDate.style.color = "#d63031";

            dueDate.innerText += " (Overdue)";

        }

        meta.appendChild(dueDate);

    }


    content.appendChild(taskText);

    content.appendChild(meta);


    // Action Buttons

    const actions = document.createElement("div");

    actions.className = "task-actions";


    // Complete Button

    const completeBtn = document.createElement("button");

    completeBtn.innerText = task.completed ? "↩️" : "✓";

    completeBtn.title = task.completed
        ? "Mark Pending"
        : "Mark Completed";

    completeBtn.addEventListener("click", () => {

        toggleComplete(task.id);

    });


    // Edit Button

    const editBtn = document.createElement("button");

    editBtn.innerText = "✏️";

    editBtn.title = "Edit Task";

    editBtn.addEventListener("click", () => {

        editTask(task.id);

    });


    // Delete Button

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
// 15. RENDER TASKS
// =====================================

function render() {

    todoList.innerHTML = "";

    updateStatistics();

    let filteredTasks = filterTasks();

    filteredTasks = sortTasks(filteredTasks);

    filteredTasks.forEach(task => {

        const taskElement = createTaskElement(task);

        todoList.appendChild(taskElement);

    });

    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    undoButton.disabled = !deletedTask;

}


// =====================================
// 16. CLEAR ALL TASKS
// =====================================

clearAllButton.addEventListener("click", () => {

    if (tasks.length === 0) return;

    const confirmClear = confirm(
        "Are you sure you want to delete all tasks?"
    );

    if (!confirmClear) return;

    tasks = [];

    deletedTask = null;

    saveTasks();

    render();

});


// =====================================
// 17. CLEAR COMPLETED TASKS
// =====================================

clearCompletedButton.addEventListener("click", () => {

    const completedTasks = tasks.filter(
        task => task.completed
    );

    if (completedTasks.length === 0) {

        alert("No completed tasks found!");

        return;

    }

    const confirmClear = confirm(
        "Delete all completed tasks?"
    );

    if (!confirmClear) return;

    tasks = tasks.filter(
        task => !task.completed
    );

    deletedTask = null;

    saveTasks();

    render();

});


// =====================================
// 18. UNDO BUTTON
// =====================================

undoButton.addEventListener("click", undoDelete);


// =====================================
// 19. ADD BUTTON
// =====================================

addButton.addEventListener("click", addTodo);


// Add task using Enter key

input.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        addTodo();

    }

});


// =====================================
// 20. SEARCH EVENT
// =====================================

searchInput.addEventListener("input", (e) => {

    searchText = e.target.value.trim();

    render();

});


// =====================================
// 21. FILTER BUTTONS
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
// 22. SORT EVENT
// =====================================

sortSelect.addEventListener("change", render);


// =====================================
// 23. DARK / LIGHT MODE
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

    const isDark =
        document.body.classList.contains("dark");

    setTheme(isDark ? "light" : "dark");

});


// =====================================
// 24. INITIALIZE APP
// =====================================

const savedTheme = localStorage.getItem("theme") || "light";

setTheme(savedTheme);

render();
