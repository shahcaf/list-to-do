document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const themeToggle = document.getElementById('theme-toggle');
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const listFooter = document.getElementById('list-footer');
    const taskCountEl = document.getElementById('task-count');
    const selectAllBtn = document.getElementById('select-all');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const priorityBtns = document.querySelectorAll('.btn-priority');

    // Custom Calendar Elements
    const dateBtn = document.getElementById('date-btn');
    const dateDisplay = document.getElementById('date-display');
    const taskDateValue = document.getElementById('task-date-value');
    const calendarPopup = document.getElementById('calendar-popup');
    const calGrid = document.getElementById('calendar-grid');
    const calMonthYear = document.getElementById('cal-month-year');
    const calPrev = document.getElementById('cal-prev');
    const calNext = document.getElementById('cal-next');
    const calClear = document.getElementById('cal-clear');
    const calToday = document.getElementById('cal-today');

    // State
    let tasks = JSON.parse(localStorage.getItem('luxTasks')) || [];
    let currentFilter = 'all';
    let currentPriority = 'normal';

    let calCurrentDate = new Date();
    let calSelectedDate = null;

    // Setup Priority Selection
    priorityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.btn-priority.active').classList.remove('active');
            btn.classList.add('active');
            currentPriority = btn.dataset.priority;
        });
    });

    // Custom Calendar Logic
    const renderCalendar = () => {
        calGrid.innerHTML = '';
        const year = calCurrentDate.getFullYear();
        const month = calCurrentDate.getMonth();

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        calMonthYear.textContent = `${monthNames[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Blank spaces for start of month
        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'cal-day empty';
            calGrid.appendChild(emptyDiv);
        }

        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            const dayDiv = document.createElement('button');
            dayDiv.type = 'button';
            dayDiv.className = 'cal-day';
            dayDiv.textContent = i;

            const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const todayStr = new Date().toISOString().split('T')[0];

            if (cellDateStr === todayStr) {
                dayDiv.classList.add('today');
            }
            if (calSelectedDate === cellDateStr) {
                dayDiv.classList.add('selected');
            }

            dayDiv.addEventListener('click', (e) => {
                e.preventDefault();
                calSelectedDate = cellDateStr;
                taskDateValue.value = cellDateStr;
                dateDisplay.textContent = `${monthNames[month].substring(0, 3)} ${i}`;
                dateBtn.classList.add('has-date');
                calendarPopup.classList.remove('show');
                renderCalendar();
            });

            calGrid.appendChild(dayDiv);
        }
    };

    calPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        calCurrentDate.setMonth(calCurrentDate.getMonth() - 1);
        renderCalendar();
    });

    calNext.addEventListener('click', (e) => {
        e.stopPropagation();
        calCurrentDate.setMonth(calCurrentDate.getMonth() + 1);
        renderCalendar();
    });

    calClear.addEventListener('click', (e) => {
        e.stopPropagation();
        calSelectedDate = null;
        taskDateValue.value = '';
        dateDisplay.textContent = 'Date';
        dateBtn.classList.remove('has-date');
        calendarPopup.classList.remove('show');
        renderCalendar();
    });

    calToday.addEventListener('click', (e) => {
        e.stopPropagation();
        calCurrentDate = new Date();
        renderCalendar();
    });

    dateBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        calendarPopup.classList.toggle('show');
        renderCalendar();
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-date-picker')) {
            calendarPopup.classList.remove('show');
        }
    });

    // Theme Management
    const initTheme = () => {
        const savedTheme = localStorage.getItem('luxTheme');
        if (savedTheme === 'light') {
            document.body.classList.replace('dark-theme', 'light-theme');
        }
    };

    themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.contains('dark-theme');
        if (isDark) {
            document.body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('luxTheme', 'light');
        } else {
            document.body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('luxTheme', 'dark');
        }
    });

    // Save Tasks
    const saveTasks = () => {
        localStorage.setItem('luxTasks', JSON.stringify(tasks));
    };

    // Render Tasks
    const renderTasks = () => {
        taskList.innerHTML = '';

        let filteredTasks = [...tasks];

        if (currentFilter === 'active') {
            filteredTasks = filteredTasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = filteredTasks.filter(t => t.completed);
        } else if (currentFilter === 'reminders') {
            filteredTasks = filteredTasks.filter(t => t.dueDate);
        } else if (currentFilter === 'priority') {
            // Sort by priority for priority tab
            const priorityWeight = { 'urgent': 3, 'normal': 2, 'not-urgent': 1 };
            filteredTasks.sort((a, b) => priorityWeight[b.priority || 'normal'] - priorityWeight[a.priority || 'normal']);
        }

        // Update footer visibility and count
        const activeCount = tasks.filter(t => !t.completed).length;
        const completeCount = tasks.filter(t => t.completed).length;

        if (tasks.length > 0) {
            listFooter.style.display = 'flex';
            taskCountEl.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
            clearCompletedBtn.style.opacity = completeCount > 0 ? '1' : '0.4';
            clearCompletedBtn.style.pointerEvents = completeCount > 0 ? 'auto' : 'none';
            selectAllBtn.textContent = activeCount === 0 ? 'Deselect All' : 'Select All';
        } else {
            listFooter.style.display = 'none';
        }

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `<li class="empty-state">No ${currentFilter !== 'all' ? currentFilter : ''} tasks found.</li>`;
            return;
        }

        let lastPriorityGroup = null;

        filteredTasks.forEach(task => {
            // Render priority headers if in priority view
            if (currentFilter === 'priority') {
                const currentPriority = task.priority || 'normal';
                if (lastPriorityGroup !== currentPriority) {
                    const header = document.createElement('div');
                    header.className = 'priority-header';
                    const labels = { 'urgent': 'Urgent', 'normal': 'Normal', 'not-urgent': 'Not Urgent' };
                    header.textContent = labels[currentPriority];
                    taskList.appendChild(header);
                    lastPriorityGroup = currentPriority;
                }
            }

            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority || 'normal'}`;
            li.dataset.id = task.id;
            li.draggable = currentFilter === 'all';

            // Format meta tags
            let metaHtml = '';
            if (task.dueDate || task.priority) {
                const priorityLabels = { 'urgent': 'Urgent', 'normal': 'Normal', 'not-urgent': 'Not Urgent' };
                metaHtml = `<div class="task-meta">`;
                if (task.priority && task.priority !== 'normal') {
                    metaHtml += `<span class="meta-chip"><span class="dot ${task.priority === 'urgent' ? 'high' : 'low'}"></span>${priorityLabels[task.priority]}</span>`;
                }
                if (task.dueDate) {
                    metaHtml += `<span class="meta-chip"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> ${new Date(task.dueDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>`;
                }
                metaHtml += `</div>`;
            }

            li.innerHTML = `
                <div class="drag-handle" aria-label="Drag to reorder" title="Drag to reorder">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="1.5"></circle><circle cx="9" cy="5" r="1.5"></circle><circle cx="9" cy="19" r="1.5"></circle><circle cx="15" cy="12" r="1.5"></circle><circle cx="15" cy="5" r="1.5"></circle><circle cx="15" cy="19" r="1.5"></circle></svg>
                </div>
                <div class="checkbox-container" aria-label="Toggle completion">
                    <div class="checkbox-custom">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                </div>
                <div class="task-text" contenteditable="false">
                    <span class="text-content">${escapeHTML(task.text)}</span>
                    ${metaHtml}
                </div>
                <div class="task-actions">
                    <button class="btn-action change-priority" aria-label="Cycle Priority" title="Change Priority">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
                    </button>
                    <button class="btn-action edit" aria-label="Edit Task" title="Edit Task">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="btn-action delete" aria-label="Delete Task" title="Delete Task">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
            `;

            // Event Listeners for the item
            const checkbox = li.querySelector('.checkbox-container');
            const deleteBtn = li.querySelector('.delete');
            const editBtn = li.querySelector('.edit');
            const changePriorityBtn = li.querySelector('.change-priority');
            const taskTextEl = li.querySelector('.task-text');

            checkbox.addEventListener('click', () => toggleTask(task.id));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            // Cycle Priority Event
            changePriorityBtn.addEventListener('click', () => {
                const priorities = ['not-urgent', 'normal', 'urgent'];
                const currentIndex = priorities.indexOf(task.priority || 'normal');
                const nextPriority = priorities[(currentIndex + 1) % priorities.length];

                tasks = tasks.map(t =>
                    t.id === task.id ? { ...t, priority: nextPriority } : t
                );
                saveTasks();
                renderTasks();
            });

            // Allow text clicking to toggle completion for ease of use
            taskTextEl.addEventListener('click', () => {
                if (!li.classList.contains('editing')) {
                    toggleTask(task.id);
                }
            });

            // Edit Logic
            editBtn.addEventListener('click', () => {
                if (li.classList.contains('completed')) return; // Disable editing if completed
                li.classList.add('editing');
                taskTextEl.contentEditable = true;
                taskTextEl.focus();

                // Move cursor to end
                const range = document.createRange();
                const sel = window.getSelection();
                range.selectNodeContents(taskTextEl);
                range.collapse(false);
                sel.removeAllRanges();
                sel.addRange(range);
            });

            // Handle edit blur and enter key
            const saveEdit = () => {
                li.classList.remove('editing');
                taskTextEl.contentEditable = false;
                // Only take the text content, ignore the meta elements during edit
                updateTaskText(task.id, taskTextEl.querySelector('.text-content')?.innerText || taskTextEl.innerText);
            };

            taskTextEl.addEventListener('blur', saveEdit);
            taskTextEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    taskTextEl.blur();
                }
            });

            // Drag and Drop Logic
            if (currentFilter === 'all') {
                li.addEventListener('dragstart', (e) => {
                    if (li.classList.contains('editing')) {
                        e.preventDefault();
                        return;
                    }
                    setTimeout(() => li.classList.add('dragging'), 0);
                    e.dataTransfer.setData('text/plain', task.id);
                    e.dataTransfer.effectAllowed = 'move';
                });

                li.addEventListener('dragend', () => {
                    li.classList.remove('dragging');
                });
            }

            taskList.appendChild(li);
        });
    };

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (text) {
            if (taskDateValue.value) {
                requestNotificationPermission();
            }
            tasks.unshift({
                id: Date.now().toString(),
                text,
                completed: false,
                priority: currentPriority,
                dueDate: taskDateValue.value,
                notified: false
            });
            taskInput.value = '';

            // Reset Date visually
            taskDateValue.value = '';
            calSelectedDate = null;
            calCurrentDate = new Date();
            dateDisplay.textContent = 'Date';
            dateBtn.classList.remove('has-date');

            // Reset priority to normal visually
            document.querySelector('.btn-priority.active').classList.remove('active');
            document.querySelector('.btn-priority[data-priority="normal"]').classList.add('active');
            currentPriority = 'normal';

            saveTasks();
            renderTasks();
        }
    });

    // Toggle Task Completion
    const toggleTask = (id) => {
        tasks = tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    };

    // Delete Task
    const deleteTask = (id) => {
        // Find element to add fade-out animation before removing
        const li = document.querySelector(`.task-item[data-id="${id}"]`);
        if (li) {
            li.style.opacity = '0';
            li.style.transform = 'translateY(-15px)';
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }, 400); // Wait for CSS transition
        }
    };

    // Update Task Text
    const updateTaskText = (id, newText) => {
        const text = newText.trim();
        if (text) {
            tasks = tasks.map(task =>
                task.id === id ? { ...task, text } : task
            );
        } else {
            // Delete if edited text is empty
            tasks = tasks.filter(task => task.id !== id);
        }
        saveTasks();
        renderTasks();
    };

    // Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.filter-btn.active').classList.remove('active');
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Clear Completed
    clearCompletedBtn.addEventListener('click', () => {
        const completedTasks = tasks.filter(t => t.completed);
        if (completedTasks.length === 0) return;

        // Animate out
        completedTasks.forEach(task => {
            const li = document.querySelector(`.task-item[data-id="${task.id}"]`);
            if (li) {
                li.style.opacity = '0';
                li.style.transform = 'translateY(-15px)';
            }
        });

        setTimeout(() => {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks();
        }, 400);
    });

    // Select/Deselect All
    selectAllBtn.addEventListener('click', () => {
        const activeCount = tasks.filter(t => !t.completed).length;
        const allCompleted = activeCount === 0;

        tasks = tasks.map(t => ({ ...t, completed: !allCompleted }));
        saveTasks();
        renderTasks();
    });

    // Drag and Drop Container Events
    taskList.addEventListener('dragover', (e) => {
        if (currentFilter !== 'all') return;
        e.preventDefault();
        const afterElement = getDragAfterElement(taskList, e.clientY);
        const dragging = document.querySelector('.dragging');
        if (!dragging) return;
        if (afterElement == null) {
            taskList.appendChild(dragging);
        } else {
            taskList.insertBefore(dragging, afterElement);
        }
    });

    taskList.addEventListener('drop', (e) => {
        if (currentFilter !== 'all') return;
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        if (!draggedId) return;

        const draggedTaskIndex = tasks.findIndex(t => t.id === draggedId);
        if (draggedTaskIndex === -1) return;
        const draggedTask = tasks[draggedTaskIndex];

        const li = document.querySelector(`.task-item[data-id="${draggedId}"]`);
        if (!li) return;
        const nextLi = li.nextElementSibling;

        tasks.splice(draggedTaskIndex, 1);

        if (!nextLi) {
            tasks.push(draggedTask);
        } else {
            const nextId = nextLi.dataset.id;
            const insertIndex = tasks.findIndex(t => t.id === nextId);
            tasks.splice(insertIndex, 0, draggedTask);
        }

        saveTasks();
        renderTasks();
    });

    const getDragAfterElement = (container, y) => {
        const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    };

    // Utility to prevent XSS
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    };

    // Initialization
    initTheme();
    renderTasks();

    // Push Notification Logic
    const requestNotificationPermission = () => {
        if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
            Notification.requestPermission();
        }
    };

    const checkReminders = () => {
        if (!("Notification" in window)) return;

        const todayStr = new Date().toISOString().split('T')[0];
        let needsSave = false;

        tasks.forEach(task => {
            // Check if task is active, has a date that is today (or past), and hasn't notified yet.
            if (!task.completed && task.dueDate && task.dueDate <= todayStr && !task.notified) {
                if (Notification.permission === "granted") {
                    new Notification("Concierge Priority", {
                        body: task.text,
                        icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23d4af37"/></svg>'
                    });
                    task.notified = true;
                    needsSave = true;
                }
            }
        });

        if (needsSave) {
            saveTasks();
        }
    };

    // Check reminders immediately, and then every 2 minutes.
    checkReminders();
    setInterval(checkReminders, 120000);
});
