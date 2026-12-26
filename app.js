document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    const dailyGoalInput = document.getElementById('daily-goal');
    const setGoalButton = document.getElementById('set-goal');
    const goalStatus = document.getElementById('goal-status');
    const levelDisplay = document.getElementById('level');
    const xpDisplay = document.getElementById('xp');
    const xpBar = document.getElementById('xp-bar');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let level = parseInt(localStorage.getItem('level')) || 1;
    let xp = parseInt(localStorage.getItem('xp')) || 0;
    let dailyGoal = parseInt(localStorage.getItem('dailyGoal')) || 0;
    let completedTasksToday = tasks.filter(task => task.completed && new Date(task.completed).toDateString() === new Date().toDateString()).length;

    updateUI();

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const taskName = document.getElementById('task-name').value;
        const taskPriority = document.getElementById('task-priority').value;
        if (taskName && taskPriority) {
            tasks.push({ name: taskName, priority: taskPriority, completed: null });
            saveData();
            renderTasks();
            taskForm.reset();
        }
    });

    taskList.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            const index = e.target.dataset.index;
            if (e.target.classList.contains('complete')) {
                tasks[index].completed = new Date();
                completedTasksToday++;
                gainXP();
            } else if (e.target.classList.contains('edit')) {
                const newName = prompt('Edit task name:', tasks[index].name);
                if (newName) {
                    tasks[index].name = newName;
                }
            } else if (e.target.classList.contains('delete')) {
                tasks.splice(index, 1);
            }
            saveData();
            renderTasks();
        }
    });

    setGoalButton.addEventListener('click', () => {
        const newGoal = parseInt(dailyGoalInput.value);
        if (!isNaN(newGoal) && newGoal > 0) {
            dailyGoal = newGoal;
            localStorage.setItem('dailyGoal', dailyGoal);
            goalStatus.textContent = `Daily Goal Set: ${dailyGoal} tasks`;
            dailyGoalInput.value = '';
        }
    });

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = task.completed ? 'completed' : '';
            li.innerHTML = `
                <span>${task.name} - ${task.priority}</span>
                <div>
                    <button class="complete" data-index="${index}" ${task.completed ? 'disabled' : ''}>Complete</button>
                    <button class="edit" data-index="${index}">Edit</button>
                    <button class="delete" data-index="${index}">Delete</button>
                </div>
            `;
            taskList.appendChild(li);
        });
        checkDailyGoal();
    }

    function checkDailyGoal() {
        if (completedTasksToday >= dailyGoal) {
            goalStatus.textContent = 'Daily Goal Achieved!';
        } else {
            goalStatus.textContent = `Tasks Completed Today: ${completedTasksToday}/${dailyGoal}`;
        }
    }

    function gainXP() {
        const xpGained = 10; // Example XP gain per task completion
        xp += xpGained;
        if (xp >= level * 100) { // Example level up condition
            level++;
            xp -= level * 100;
        }
        localStorage.setItem('level', level);
        localStorage.setItem('xp', xp);
        updateUI();
    }

    function updateUI() {
        levelDisplay.textContent = `Level: ${level}`;
        xpDisplay.textContent = `XP: ${xp}`;
        xpBar.value = (xp / (level * 100)) * 100;
    }

    function saveData() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        localStorage.setItem('completedTasksToday', completedTasksToday);
    }
});
