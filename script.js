class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.todoCount = document.getElementById('todoCount');
        this.clearCompleted = document.getElementById('clearCompleted');
        this.filterButtons = document.querySelectorAll('.filter-btn');
    }

    bindEvents() {
        // Add todo events
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // Filter events
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Clear completed
        this.clearCompleted.addEventListener('click', () => this.clearCompletedTodos());
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.todoInput.value = '';
        this.saveTodos();
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveTodos();
        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }

    clearCompletedTodos() {
        this.todos = this.todos.filter(t => !t.completed);
        this.saveTodos();
        this.render();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'pending':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    updateCount() {
        const pendingCount = this.todos.filter(t => !t.completed).length;
        const totalCount = this.todos.length;
        
        if (totalCount === 0) {
            this.todoCount.textContent = 'No tasks';
        } else if (pendingCount === 0) {
            this.todoCount.textContent = 'All tasks completed!';
        } else {
            this.todoCount.textContent = `${pendingCount} task${pendingCount !== 1 ? 's' : ''} remaining`;
        }
    }

    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                 onclick="todoApp.toggleTodo(${todo.id})"></div>
            <span class="todo-text">${this.escapeHtml(todo.text)}</span>
            <div class="todo-actions">
                <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        return li;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    renderEmptyState() {
        let message, icon;
        
        switch (this.currentFilter) {
            case 'pending':
                message = this.todos.length === 0 ? 
                    'No tasks yet. Add one above!' : 
                    'No pending tasks. Great job!';
                icon = 'fas fa-check-circle';
                break;
            case 'completed':
                message = 'No completed tasks yet.';
                icon = 'fas fa-clock';
                break;
            default:
                message = 'No tasks yet. Add your first task above!';
                icon = 'fas fa-plus-circle';
        }

        this.todoList.innerHTML = `
            <div class="empty-state">
                <i class="${icon}"></i>
                <h3>${message}</h3>
                <p>Stay organized and productive!</p>
            </div>
        `;
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.renderEmptyState();
        } else {
            this.todoList.innerHTML = '';
            filteredTodos.forEach(todo => {
                this.todoList.appendChild(this.createTodoElement(todo));
            });
        }
        
        this.updateCount();
        
        // Update clear completed button visibility
        const hasCompleted = this.todos.some(t => t.completed);
        this.clearCompleted.style.display = hasCompleted ? 'block' : 'none';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

// Add some sample todos for demonstration (only on first visit)
document.addEventListener('DOMContentLoaded', () => {
    const hasVisited = localStorage.getItem('hasVisited');
    if (!hasVisited && window.todoApp.todos.length === 0) {
        const sampleTodos = [
            { id: 1, text: 'Welcome to your Todo List! 🎉', completed: false, createdAt: new Date().toISOString() },
            { id: 2, text: 'Click the checkbox to mark tasks as complete', completed: false, createdAt: new Date().toISOString() },
            { id: 3, text: 'Use the filter buttons to organize your view', completed: false, createdAt: new Date().toISOString() },
            { id: 4, text: 'This is a completed task example', completed: true, createdAt: new Date().toISOString() }
        ];
        
        window.todoApp.todos = sampleTodos;
        window.todoApp.saveTodos();
        window.todoApp.render();
        localStorage.setItem('hasVisited', 'true');
    }
});
