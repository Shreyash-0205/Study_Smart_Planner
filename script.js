let tasks = [];

function loadTasks() {
    const storedTasks = localStorage.getItem('studyTasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    renderTasks('all');
}

function saveTasks() {
    localStorage.setItem('studyTasks', JSON.stringify(tasks));
}

function addTask() {
    const nameInput = document.getElementById('taskName');
    const dateInput = document.getElementById('dueDate');
    const priorityInput = document.getElementById('priority');

    const taskName = nameInput.value.trim();
    const dueDate = dateInput.value;
    const priority = priorityInput.value;

    if (taskName === "" || dueDate === "") {
        alert("Please enter a task name and due date.");
        return;
    }

    const newTask = {
        id: Date.now(),
        name: taskName,
        date: dueDate,
        priority: priority,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks('all');

    nameInput.value = '';
    dateInput.value = '';
    priorityInput.value = 'Medium';
}

function toggleComplete(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex > -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        const currentFilter = document.querySelector('.filters button.active-filter').textContent.toLowerCase().trim();
        renderTasks(currentFilter);
    }
}

function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    const currentFilter = document.querySelector('.filters button.active-filter').textContent.toLowerCase().trim();
    renderTasks(currentFilter);
}

function setActiveFilter(filter) {
    document.querySelectorAll('.filters button').forEach(button => {
        button.classList.remove('active-filter');
    });

    const buttons = document.querySelectorAll('.filters button');
    buttons.forEach(button => {
        const buttonText = button.textContent.toLowerCase().trim();
        if (buttonText === filter) {
            button.classList.add('active-filter');
        } else if (filter === 'all' && buttonText === 'all') {
            button.classList.add('active-filter');
        }
    });
}

function renderTasks(filter) {
    setActiveFilter(filter);
    
    const taskListElement = document.getElementById('taskList');
    taskListElement.innerHTML = ''; 

    let tasksToRender = tasks;

    if (filter === 'active') {
        tasksToRender = tasks.filter(task => !task.completed);
    } else if (filter === 'completed') {
        tasksToRender = tasks.filter(task => task.completed);
    }
    
    if (tasksToRender.length === 0) {
        const p = document.createElement('p');
        p.className = 'placeholder-text';
        let message = 'No tasks yet. Add one above!';
        if (filter === 'active') message = 'All active goals are complete! 🎉';
        if (filter === 'completed') message = 'No completed tasks found.';
        
        p.textContent = message;
        taskListElement.appendChild(p);
        return;
    }

    if (filter === 'all' || filter === 'active') {
         tasksToRender.sort((a, b) => {
            return new Date(a.date) - new Date(b.date);
        });
    }

    tasksToRender.forEach(task => {
        const listItem = document.createElement('li');
        listItem.className = `${task.completed ? 'completed' : ''} priority-${task.priority}`;

        const today = new Date();
        const dueDate = new Date(task.date);
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        const dateText = task.completed 
            ? `Completed! | Due: ${task.date}`
            : diffDays >= 0 
                ? `Due: ${task.date} (${diffDays} days left)`
                : `**OVERDUE** | Was due: ${task.date}`;

        listItem.innerHTML = `
            <div class="task-info">
                <strong>${task.name}</strong>
                <p>${dateText} | Priority: ${task.priority}</p>
            </div>
            <div class="task-actions">
                <button class="complete-btn" onclick="toggleComplete(${task.id})">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        taskListElement.appendChild(listItem);
    });
}

function applyTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    document.getElementById('darkModeToggle').innerHTML = isDark ? '🌞 Toggle Light Mode' : '🌙 Toggle Dark Mode';
    localStorage.setItem('darkMode', isDark);
}

document.getElementById('addTaskBtn').addEventListener('click', addTask);

document.getElementById('darkModeToggle').addEventListener('click', () => {
    const isDark = document.body.classList.contains('dark-mode');
    applyTheme(!isDark);
});

window.onload = () => {
    loadTasks();
    const savedTheme = localStorage.getItem('darkMode') === 'true';
    applyTheme(savedTheme);
};
