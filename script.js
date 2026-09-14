const AddButton = document.querySelector("#add-button");
const input = document.querySelector("#my-input");
const tasklist = document.querySelector(".task-list");
const todoList = document.querySelector("#todo-list");
const clearAllButton = document.querySelector("#clear-all");
const clearCompletedButton = document.querySelector("#clear-completed");
const completeButton = document.querySelector("#complete-btn");
const pendingButton = document.querySelector("#pending-btn");
const pendingCount = document.querySelector("#pending-count");
const showAllButton = document.querySelector("#show-all");


let tasks = localStorage.getItem("tasks")
    ? JSON.parse(localStorage.getItem("tasks"))
    : [];

function save() {
    if (tasks.length) {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } else {
        localStorage.removeItem("tasks");
    }
}

function addTodo() {
    let text = input.value.trim();

    if (!text) {
        alert("Please add text");
        return;
    }

    let task = {
        completed: false,
        text: text,
        id: new Date().getTime()
    };

    tasks.push(task);
    save();
    input.value = "";
    render();
}

function edittask(id) {
    let newText = prompt("Enter new task");

    if (!newText || !newText.trim()) {
        return;
    }

    newText = newText.trim();

    let task = tasks.find((task) => task.id === id);

    if (task) {
        task.text = newText;
    }

    save();
    render();
}

function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    save();
    render();
}

function completeTask(id) {
    let task = tasks.find((task) => task.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    save();
    render();
}

function render(filteredTasks = tasks) {

    todoList.innerHTML = "";

    let pendingTasks = tasks.filter((task) => !task.completed);

    pendingCount.innerText = `Pending Tasks: ${pendingTasks.length}`;

    filteredTasks.forEach((task) => {

        let li = document.createElement("li");

        let taskText = document.createElement("span");
        taskText.innerText = task.text;

        if (task.completed) {
            taskText.style.textDecoration = "line-through";
            taskText.style.opacity = "0.6";
        }

        let deleteBtn = document.createElement("button");
        deleteBtn.innerText = "🗑️";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function () {
            deleteTask(task.id);
        });

        let editbutton = document.createElement("button");
        editbutton.innerText = "✏️";
        editbutton.className = "edit-btn";

        editbutton.addEventListener("click", function () {
            edittask(task.id);
        });

        let completeTaskButton = document.createElement("button");
        completeTaskButton.innerText = task.completed ? "↩️" : "✓";
        completeTaskButton.className = "task-complete-btn";

        completeTaskButton.addEventListener("click", () => {
            completeTask(task.id);
        });

        li.appendChild(taskText);
        li.appendChild(deleteBtn);
        li.appendChild(editbutton);
        li.appendChild(completeTaskButton);

        todoList.appendChild(li);
    });
}

clearAllButton.addEventListener("click", () => {

    if (tasks.length === 0) {
        return;
    }

    const confirmClear = confirm("Are you sure you want to delete all tasks?");

    if (confirmClear) {
        tasks = [];
        save();
        render();
    }
});

completeButton.addEventListener("click", () => {

    let completedTasks = tasks.filter((task) => task.completed);

    render(completedTasks);
});


pendingButton.addEventListener("click", () => {

    let pendingTasks = tasks.filter((task) => !task.completed);

    render(pendingTasks);
});

showAllButton.addEventListener("click", () => {
    render(tasks);
});


clearCompletedButton.addEventListener("click", () => {

    tasks = tasks.filter((task) => !task.completed);

    save();
    render();
});

AddButton.addEventListener("click", function () {
    addTodo();
});

render();