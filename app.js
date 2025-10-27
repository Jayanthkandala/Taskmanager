// Task Manager Application

class TaskManager {
  constructor() {
    this.tasks = [];
    this.templates = [];
    this.currentView = 'dashboard';
    this.editingTaskId = null;
    this.filterStatus = 'all';
    this.filterPriority = 'all';
    this.filterDate = 'all';
    this.sortBy = 'dueDate-asc';
    this.searchQuery = '';
    this.currentTheme = 'light';
    this.currentMonth = new Date();
    this.activeTimers = {};
    this.focusModeTaskId = null;
    this.batchSelectMode = false;
    this.selectedTasks = new Set();
    this.currentLabels = [];
    this.currentSubtasks = [];
    this.labelColors = {
      urgent: '#dc2626',
      'client-facing': '#7c3aed',
      meeting: '#2563eb',
      personal: '#059669',
      learning: '#d97706',
      default: '#33808d'
    };
    
    this.init();
  }

  init() {
    // Load sample tasks
    this.loadSampleTasks();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Initialize theme
    this.initializeTheme();
    
    // Render initial view
    this.renderDashboard();
    this.renderTasks();
    this.updateCategoryList();
    this.renderShortcuts();
    
    // Setup label input
    this.setupLabelInput();
  }

  loadSampleTasks() {
    const sampleTasks = [
      {
        id: '1',
        title: 'Complete project proposal',
        description: 'Finish the Q4 project proposal document',
        priority: 'High',
        status: 'In Progress',
        dueDate: '2025-10-28',
        dueTime: '17:00',
        category: 'Work',
        createdDate: '2025-10-25T09:00:00',
        completedDate: null,
        labels: ['urgent', 'client-facing'],
        subtasks: [
          { id: 's1', title: 'Research market trends', completed: true },
          { id: 's2', title: 'Draft executive summary', completed: true },
          { id: 's3', title: 'Create financial projections', completed: false }
        ],
        recurring: { enabled: false },
        dependencies: [],
        attachments: [{ name: 'proposal-template.docx', type: 'document', size: '245KB' }],
        reminders: [{ time: '2025-10-28T09:00:00', sent: false }],
        timeTracked: 120,
        assignedTo: 'John Doe',
        comments: [{ user: 'Jane Smith', text: 'Please include Q3 comparison', timestamp: '2025-10-26T10:30:00' }]
      },
      {
        id: '2',
        title: 'Team meeting preparation',
        description: 'Prepare slides and agenda for Monday team meeting',
        priority: 'High',
        status: 'To Do',
        dueDate: '2025-10-27',
        dueTime: '10:00',
        category: 'Work',
        createdDate: '2025-10-26T14:30:00',
        completedDate: null,
        labels: ['meeting', 'urgent'],
        subtasks: [
          { id: 's4', title: 'Create presentation slides', completed: false },
          { id: 's5', title: 'Send calendar invite', completed: false }
        ],
        recurring: { enabled: true, frequency: 'Weekly', endDate: null },
        dependencies: [],
        attachments: [],
        reminders: [{ time: '2025-10-27T09:00:00', sent: false }],
        timeTracked: 30,
        assignedTo: 'You',
        comments: []
      },
      {
        id: '3',
        title: 'Grocery shopping',
        description: 'Buy vegetables, fruits, and household items',
        priority: 'Medium',
        status: 'To Do',
        dueDate: '2025-10-27',
        dueTime: '18:00',
        category: 'Personal',
        createdDate: '2025-10-27T07:00:00',
        completedDate: null,
        labels: ['personal'],
        subtasks: [],
        recurring: { enabled: false },
        dependencies: [],
        attachments: [],
        reminders: [],
        timeTracked: 0,
        assignedTo: 'You',
        comments: []
      },
      {
        id: '4',
        title: 'Update documentation',
        description: 'Review and update the DevOps documentation',
        priority: 'Low',
        status: 'Completed',
        dueDate: '2025-10-26',
        dueTime: '12:00',
        category: 'Work',
        createdDate: '2025-10-24T08:00:00',
        completedDate: '2025-10-26T11:45:00',
        labels: [],
        subtasks: [],
        recurring: { enabled: false },
        dependencies: [],
        attachments: [],
        reminders: [],
        timeTracked: 45,
        assignedTo: 'You',
        comments: []
      }
    ];
    
    this.tasks = sampleTasks;
  }

  setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.getAttribute('data-view');
        this.showView(view);
      });
    });

    // Mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navbarMenu = document.getElementById('navbarMenu');
    mobileMenuToggle.addEventListener('click', () => {
      navbarMenu.classList.toggle('active');
    });

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', () => {
      this.toggleTheme();
    });

    // Task form
    const taskForm = document.getElementById('taskForm');
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveTask();
    });

    // Search
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.renderTasks();
    });

    // Filters
    document.getElementById('statusFilter').addEventListener('change', (e) => {
      this.filterStatus = e.target.value;
      this.renderTasks();
    });

    document.getElementById('priorityFilter').addEventListener('change', (e) => {
      this.filterPriority = e.target.value;
      this.renderTasks();
    });

    document.getElementById('dateFilter').addEventListener('change', (e) => {
      this.filterDate = e.target.value;
      this.renderTasks();
    });

    document.getElementById('sortBy').addEventListener('change', (e) => {
      this.sortBy = e.target.value;
      this.renderTasks();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.hideAllModals();
        if (this.currentView === 'focus') {
          this.exitFocusMode();
        }
      }
      if (this.isInputFocused()) return;
      
      switch(e.key.toLowerCase()) {
        case 'n':
          e.preventDefault();
          this.showView('add-task');
          break;
        case 's':
          e.preventDefault();
          if (document.getElementById('searchInput')) {
            document.getElementById('searchInput').focus();
          }
          break;
        case 'k':
          e.preventDefault();
          this.showView('kanban');
          break;
        case 'l':
          e.preventDefault();
          this.showView('tasks');
          break;
        case 'c':
          e.preventDefault();
          this.showView('calendar');
          break;
        case 'f':
          e.preventDefault();
          this.toggleFilters();
          break;
      }
    });
  }

  isInputFocused() {
    const activeElement = document.activeElement;
    return activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA' || activeElement.tagName === 'SELECT';
  }

  initializeTheme() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.currentTheme = prefersDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-color-scheme', this.currentTheme);
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-color-scheme', this.currentTheme);
    this.showToast(`Switched to ${this.currentTheme} mode`);
  }

  showView(viewName) {
    // Hide mobile menu
    document.getElementById('navbarMenu').classList.remove('active');

    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('data-view') === viewName) {
        link.classList.add('active');
      }
    });

    // Update views
    document.querySelectorAll('.view').forEach(view => {
      view.classList.remove('active');
    });

    const viewMap = {
      'dashboard': 'dashboardView',
      'tasks': 'tasksView',
      'add-task': 'addTaskView',
      'kanban': 'kanbanView',
      'calendar': 'calendarView',
      'matrix': 'matrixView',
      'analytics': 'analyticsView',
      'templates': 'templatesView',
      'settings': 'settingsView',
      'focus': 'focusView'
    };

    const targetView = document.getElementById(viewMap[viewName]);
    if (targetView) {
      targetView.classList.add('active');
      this.currentView = viewName;

      // Refresh data based on view
      if (viewName === 'dashboard') {
        this.renderDashboard();
      } else if (viewName === 'tasks') {
        this.renderTasks();
      } else if (viewName === 'add-task') {
        if (!this.editingTaskId) {
          this.resetTaskForm();
        }
      } else if (viewName === 'kanban') {
        this.renderKanban();
      } else if (viewName === 'calendar') {
        this.renderCalendar();
      } else if (viewName === 'matrix') {
        this.renderMatrix();
      } else if (viewName === 'analytics') {
        this.renderAnalytics();
      } else if (viewName === 'templates') {
        this.renderTemplates();
      } else if (viewName === 'settings') {
        this.renderSettings();
      }
    }
  }

  renderDashboard() {
    const totalTasks = this.tasks.length;
    const completedTasks = this.tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = totalTasks - completedTasks;
    const todayTasks = this.getTodayTasks().length;
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Update stats
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
    document.getElementById('pendingTasks').textContent = pendingTasks;
    document.getElementById('todayTasks').textContent = todayTasks;

    // Update progress
    document.getElementById('progressText').textContent = `${progressPercentage}% Complete`;
    document.getElementById('progressCount').textContent = `${completedTasks} of ${totalTasks} tasks`;
    document.getElementById('progressFill').style.width = `${progressPercentage}%`;

    // Render today's tasks
    this.renderTodayTasks();

    // Render overdue tasks
    this.renderOverdueTasks();
  }

  getTodayTasks() {
    const today = new Date().toISOString().split('T')[0];
    return this.tasks.filter(task => task.dueDate === today && task.status !== 'Completed');
  }

  getOverdueTasks() {
    const today = new Date().toISOString().split('T')[0];
    return this.tasks.filter(task => {
      return task.dueDate < today && task.status !== 'Completed';
    });
  }

  renderTodayTasks() {
    const todayTasks = this.getTodayTasks();
    const container = document.getElementById('todayTasksList');

    if (todayTasks.length === 0) {
      container.innerHTML = '<div class="empty-state">No tasks due today</div>';
      return;
    }

    container.innerHTML = todayTasks.map(task => this.createCompactTaskHTML(task)).join('');
  }

  renderOverdueTasks() {
    const overdueTasks = this.getOverdueTasks();
    const section = document.getElementById('overdueSection');
    const container = document.getElementById('overdueTasksList');

    if (overdueTasks.length === 0) {
      section.style.display = 'none';
      return;
    }

    section.style.display = 'block';
    container.innerHTML = overdueTasks.map(task => this.createCompactTaskHTML(task, true)).join('');
  }

  createCompactTaskHTML(task, isOverdue = false) {
    const completedClass = task.status === 'Completed' ? 'completed' : '';
    const overdueClass = isOverdue ? 'overdue' : '';
    const priorityClass = task.priority.toLowerCase();

    return `
      <div class="task-compact ${completedClass} ${overdueClass}">
        <input type="checkbox" class="task-compact-checkbox" 
          ${task.status === 'Completed' ? 'checked' : ''}
          onchange="app.toggleTaskStatus('${task.id}')" />
        <div class="task-compact-content">
          <div class="task-compact-title">${this.escapeHtml(task.title)}</div>
          <div class="task-compact-meta">
            <span class="task-priority-badge ${priorityClass}">
              ${task.priority}
            </span>
            <span>${this.formatDateTime(task.dueDate, task.dueTime)}</span>
            ${task.category ? `<span>${this.escapeHtml(task.category)}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  renderTasks() {
    const container = document.getElementById('tasksList');
    let filteredTasks = this.getFilteredTasks();
    filteredTasks = this.sortTasks(filteredTasks);

    if (filteredTasks.length === 0) {
      container.innerHTML = '<div class="empty-state">No tasks found. Create your first task!</div>';
      return;
    }

    container.innerHTML = filteredTasks.map(task => this.createTaskCardHTML(task)).join('');
  }

  getFilteredTasks() {
    return this.tasks.filter(task => {
      // Status filter
      if (this.filterStatus !== 'all' && task.status !== this.filterStatus) {
        return false;
      }

      // Priority filter
      if (this.filterPriority !== 'all' && task.priority !== this.filterPriority) {
        return false;
      }

      // Date filter
      if (this.filterDate !== 'all') {
        const taskDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (this.filterDate === 'today') {
          const todayStr = today.toISOString().split('T')[0];
          if (task.dueDate !== todayStr) return false;
        } else if (this.filterDate === 'week') {
          const weekFromNow = new Date(today);
          weekFromNow.setDate(today.getDate() + 7);
          if (taskDate < today || taskDate > weekFromNow) return false;
        } else if (this.filterDate === 'month') {
          const monthFromNow = new Date(today);
          monthFromNow.setMonth(today.getMonth() + 1);
          if (taskDate < today || taskDate > monthFromNow) return false;
        }
      }

      // Search filter
      if (this.searchQuery) {
        const searchLower = this.searchQuery.toLowerCase();
        return task.title.toLowerCase().includes(searchLower) ||
               (task.description && task.description.toLowerCase().includes(searchLower)) ||
               (task.category && task.category.toLowerCase().includes(searchLower));
      }

      return true;
    });
  }

  sortTasks(tasks) {
    const [field, order] = this.sortBy.split('-');
    
    return tasks.sort((a, b) => {
      let compareValue = 0;

      if (field === 'dueDate') {
        const dateA = new Date(a.dueDate + 'T' + a.dueTime);
        const dateB = new Date(b.dueDate + 'T' + b.dueTime);
        compareValue = dateA - dateB;
      } else if (field === 'priority') {
        const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
        compareValue = priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (field === 'title') {
        compareValue = a.title.localeCompare(b.title);
      } else if (field === 'created') {
        const dateA = new Date(a.createdDate);
        const dateB = new Date(b.createdDate);
        compareValue = dateA - dateB;
      }

      return order === 'asc' ? compareValue : -compareValue;
    });
  }

  createTaskCardHTML(task) {
    const isOverdue = this.isTaskOverdue(task);
    const completedClass = task.status === 'Completed' ? 'completed' : '';
    const overdueClass = isOverdue ? 'overdue' : '';
    const priorityClass = task.priority.toLowerCase();

    return `
      <div class="task-card ${completedClass} ${overdueClass}">
        <input type="checkbox" class="task-card-checkbox" 
          ${task.status === 'Completed' ? 'checked' : ''}
          onchange="app.toggleTaskStatus('${task.id}')" />
        <div class="task-card-content">
          <div class="task-card-header">
            <div>
              <div class="task-card-title">${this.escapeHtml(task.title)}</div>
              ${task.description ? `<div class="task-card-description">${this.escapeHtml(task.description)}</div>` : ''}
            </div>
            <div class="task-card-actions">
              <button class="task-action-btn" onclick="app.editTask('${task.id}')" title="Edit task">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="task-action-btn" onclick="app.duplicateTask('${task.id}')" title="Duplicate task">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"></path>
                </svg>
              </button>
              <button class="task-action-btn delete" onclick="app.deleteTask('${task.id}')" title="Delete task">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                </svg>
              </button>
            </div>
          </div>
          <div class="task-card-meta">
            <div class="task-card-meta-item">
              <span class="task-priority-badge ${priorityClass}">
                ${task.priority} Priority
              </span>
            </div>
            <div class="task-card-meta-item">
              <span class="task-status-badge">${task.status}</span>
            </div>
            <div class="task-card-meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              ${this.formatDateTime(task.dueDate, task.dueTime)}
            </div>
            ${task.category ? `
            <div class="task-card-meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"></path>
                <line x1="7" y1="7" x2="7.01" y2="7"></line>
              </svg>
              ${this.escapeHtml(task.category)}
            </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  isTaskOverdue(task) {
    if (task.status === 'Completed') return false;
    const today = new Date().toISOString().split('T')[0];
    return task.dueDate < today;
  }

  toggleTaskStatus(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    if (task.status === 'Completed') {
      task.status = 'To Do';
      task.completedDate = null;
      this.showToast('Task marked as incomplete');
    } else {
      task.status = 'Completed';
      task.completedDate = new Date().toISOString();
      this.showToast('Task completed! 🎉', 'success');
    }

    this.refreshAllViews();
  }

  editTask(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    this.editingTaskId = taskId;
    document.getElementById('formTitle').textContent = 'Edit Task';
    document.getElementById('saveTaskBtn').textContent = 'Update Task';

    // Fill form
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskDueDate').value = task.dueDate;
    document.getElementById('taskDueTime').value = task.dueTime;
    document.getElementById('taskCategory').value = task.category || '';
    document.getElementById('assignedTo').value = task.assignedTo || 'You';
    
    // Load labels
    this.currentLabels = task.labels || [];
    this.renderSelectedLabels();
    
    // Load subtasks
    this.currentSubtasks = task.subtasks ? [...task.subtasks] : [];
    this.renderSubtasks();
    
    // Load recurring
    if (task.recurring?.enabled) {
      document.getElementById('recurringEnabled').checked = true;
      document.getElementById('recurringOptions').style.display = 'block';
      document.getElementById('recurringFrequency').value = task.recurring.frequency;
    }

    this.showView('add-task');
  }

  duplicateTask(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    const newTask = {
      ...task,
      id: Date.now().toString(),
      title: task.title + ' (Copy)',
      status: 'To Do',
      createdDate: new Date().toISOString(),
      completedDate: null
    };

    this.tasks.unshift(newTask);
    this.showToast('Task duplicated successfully', 'success');
    this.refreshAllViews();
  }

  deleteTask(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    this.showConfirmDialog(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      () => {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.showToast('Task deleted', 'error');
        this.refreshAllViews();
      }
    );
  }

  saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const dueTime = document.getElementById('taskDueTime').value;
    const category = document.getElementById('taskCategory').value.trim();
    const assignedTo = document.getElementById('assignedTo').value;
    const recurringEnabled = document.getElementById('recurringEnabled').checked;
    const recurringFrequency = document.getElementById('recurringFrequency').value;

    if (!title || !dueDate || !dueTime) {
      this.showToast('Please fill in all required fields', 'error');
      return;
    }
    
    // Filter out empty subtasks
    const subtasks = this.currentSubtasks.filter(st => st.title.trim());

    if (this.editingTaskId) {
      // Update existing task
      const task = this.tasks.find(t => t.id === this.editingTaskId);
      if (task) {
        task.title = title;
        task.description = description;
        task.priority = priority;
        task.status = status;
        task.dueDate = dueDate;
        task.dueTime = dueTime;
        task.category = category;
        task.assignedTo = assignedTo;
        task.labels = [...this.currentLabels];
        task.subtasks = subtasks;
        task.recurring = { enabled: recurringEnabled, frequency: recurringFrequency };
        
        if (status === 'Completed' && !task.completedDate) {
          task.completedDate = new Date().toISOString();
        } else if (status !== 'Completed') {
          task.completedDate = null;
        }

        this.showToast('Task updated successfully', 'success');
      }
    } else {
      // Create new task
      const newTask = {
        id: Date.now().toString(),
        title,
        description,
        priority,
        status,
        dueDate,
        dueTime,
        category,
        assignedTo,
        labels: [...this.currentLabels],
        subtasks,
        recurring: { enabled: recurringEnabled, frequency: recurringFrequency },
        dependencies: [],
        attachments: [],
        reminders: [],
        timeTracked: 0,
        comments: [],
        createdDate: new Date().toISOString(),
        completedDate: status === 'Completed' ? new Date().toISOString() : null
      };

      this.tasks.unshift(newTask);
      this.showToast('Task created successfully', 'success');
    }

    this.editingTaskId = null;
    this.resetTaskForm();
    this.showView('tasks');
    this.refreshAllViews();
  }

  cancelTaskForm() {
    this.editingTaskId = null;
    this.resetTaskForm();
    this.showView('tasks');
  }

  resetTaskForm() {
    document.getElementById('formTitle').textContent = 'Add New Task';
    document.getElementById('saveTaskBtn').textContent = 'Save Task';
    document.getElementById('taskForm').reset();
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('taskDueDate').value = today;
    document.getElementById('taskDueTime').value = '12:00';
    
    // Reset advanced fields
    this.currentLabels = [];
    this.currentSubtasks = [];
    this.renderSelectedLabels();
    this.renderSubtasks();
    document.getElementById('recurringEnabled').checked = false;
    document.getElementById('recurringOptions').style.display = 'none';
  }

  clearCompletedTasks() {
    const completedCount = this.tasks.filter(t => t.status === 'Completed').length;
    
    if (completedCount === 0) {
      this.showToast('No completed tasks to clear');
      return;
    }

    this.showConfirmDialog(
      'Clear Completed Tasks',
      `Are you sure you want to delete all ${completedCount} completed tasks?`,
      () => {
        this.tasks = this.tasks.filter(t => t.status !== 'Completed');
        this.showToast(`${completedCount} completed tasks cleared`, 'success');
        this.refreshAllViews();
      }
    );
  }

  renderCategories() {
    const container = document.getElementById('categoriesContainer');
    const categories = this.getCategories();

    if (categories.length === 0) {
      container.innerHTML = '<div class="empty-state">No categories yet. Add a category when creating a task.</div>';
      return;
    }

    container.innerHTML = categories.map(cat => `
      <div class="category-card" onclick="app.filterByCategory('${this.escapeHtml(cat.name)}')">
        <div class="category-name">${this.escapeHtml(cat.name)}</div>
        <div class="category-count">${cat.count} ${cat.count === 1 ? 'task' : 'tasks'}</div>
      </div>
    `).join('');
  }

  getCategories() {
    const categoryMap = {};
    
    this.tasks.forEach(task => {
      if (task.category) {
        categoryMap[task.category] = (categoryMap[task.category] || 0) + 1;
      }
    });

    return Object.entries(categoryMap).map(([name, count]) => ({ name, count }));
  }

  updateCategoryList() {
    const datalist = document.getElementById('categoryList');
    const categories = this.getCategories();
    datalist.innerHTML = categories.map(cat => `<option value="${this.escapeHtml(cat.name)}">`).join('');
  }

  filterByCategory(category) {
    this.showView('tasks');
    document.getElementById('searchInput').value = category;
    this.searchQuery = category.toLowerCase();
    this.renderTasks();
  }

  refreshAllViews() {
    this.renderDashboard();
    this.renderTasks();
    this.renderCategories();
    this.updateCategoryList();
  }

  showConfirmDialog(title, message, onConfirm) {
    const dialog = document.getElementById('confirmDialog');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    
    const confirmBtn = document.getElementById('confirmButton');
    confirmBtn.onclick = () => {
      onConfirm();
      this.hideConfirmDialog();
    };

    dialog.classList.add('active');
  }

  hideConfirmDialog() {
    document.getElementById('confirmDialog').classList.remove('active');
  }

  showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Hide after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  formatDateTime(date, time) {
    const dateObj = new Date(date + 'T' + time);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dateStr = date === today.toISOString().split('T')[0] ? 'Today' :
                    date === tomorrow.toISOString().split('T')[0] ? 'Tomorrow' :
                    dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const timeStr = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    return `${dateStr} at ${timeStr}`;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ========== NEW ADVANCED FEATURES ==========

  // KANBAN BOARD
  renderKanban() {
    const container = document.getElementById('kanbanBoard');
    const columns = [
      { status: 'To Do', tasks: this.tasks.filter(t => t.status === 'To Do') },
      { status: 'In Progress', tasks: this.tasks.filter(t => t.status === 'In Progress') },
      { status: 'Completed', tasks: this.tasks.filter(t => t.status === 'Completed') }
    ];

    container.innerHTML = columns.map(col => `
      <div class="kanban-column">
        <div class="kanban-column-header">
          <div class="kanban-column-title">${col.status}</div>
          <div class="kanban-column-count">${col.tasks.length}</div>
        </div>
        <div class="kanban-tasks" data-status="${col.status}">
          ${col.tasks.map(task => this.createKanbanTaskHTML(task)).join('')}
        </div>
      </div>
    `).join('');

    this.setupKanbanDragDrop();
  }

  createKanbanTaskHTML(task) {
    const priorityClass = task.priority.toLowerCase();
    const subtaskProgress = this.calculateSubtaskProgress(task);
    
    return `
      <div class="kanban-task" draggable="true" data-task-id="${task.id}" onclick="app.showTaskDetail('${task.id}')">
        <div class="task-card-title" style="font-size: var(--font-size-base); margin-bottom: var(--space-8);">${this.escapeHtml(task.title)}</div>
        <div class="task-card-meta">
          <span class="task-priority-badge ${priorityClass}">${task.priority}</span>
          ${task.labels && task.labels.length > 0 ? task.labels.slice(0, 2).map(label => 
            `<span class="label-badge" style="background-color: ${this.getLabelColor(label)}; font-size: var(--font-size-xs); padding: 2px 8px;">${label}</span>`
          ).join('') : ''}
        </div>
        ${subtaskProgress.total > 0 ? `
          <div class="subtask-progress">
            <div style="font-size: var(--font-size-xs); color: var(--color-text-secondary); margin-bottom: 4px;">
              ${subtaskProgress.completed}/${subtaskProgress.total} subtasks
            </div>
            <div class="subtask-progress-bar">
              <div class="subtask-progress-fill" style="width: ${subtaskProgress.percentage}%"></div>
            </div>
          </div>
        ` : ''}
        <div class="task-icons" style="margin-top: var(--space-8);">
          ${task.recurring?.enabled ? '<svg class="task-icon recurring-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0118.8-4.3M22 12.5a10 10 0 01-18.8 4.2"/></svg>' : ''}
          ${task.attachments && task.attachments.length > 0 ? `<svg class="task-icon attachment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg><span style="font-size: var(--font-size-xs);">${task.attachments.length}</span>` : ''}
          ${task.comments && task.comments.length > 0 ? `<svg class="task-icon comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg><span style="font-size: var(--font-size-xs);">${task.comments.length}</span>` : ''}
        </div>
      </div>
    `;
  }

  setupKanbanDragDrop() {
    const tasks = document.querySelectorAll('.kanban-task');
    const columns = document.querySelectorAll('.kanban-tasks');

    tasks.forEach(task => {
      task.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        task.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', task.innerHTML);
      });

      task.addEventListener('dragend', () => {
        task.classList.remove('dragging');
      });
    });

    columns.forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });

      column.addEventListener('drop', (e) => {
        e.preventDefault();
        const dragging = document.querySelector('.dragging');
        if (dragging) {
          const taskId = dragging.getAttribute('data-task-id');
          const newStatus = column.getAttribute('data-status');
          this.updateTaskStatus(taskId, newStatus);
        }
      });
    });
  }

  updateTaskStatus(taskId, newStatus) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = newStatus;
    if (newStatus === 'Completed') {
      task.completedDate = new Date().toISOString();
      
      // Handle recurring tasks
      if (task.recurring?.enabled) {
        this.createRecurringInstance(task);
      }
    } else {
      task.completedDate = null;
    }

    this.showToast(`Task moved to ${newStatus}`, 'success');
    this.renderKanban();
    this.refreshAllViews();
  }

  createRecurringInstance(task) {
    const newTask = { ...task };
    newTask.id = Date.now().toString();
    newTask.status = 'To Do';
    newTask.completedDate = null;
    newTask.createdDate = new Date().toISOString();
    
    // Calculate next due date
    const currentDue = new Date(task.dueDate);
    let nextDue = new Date(currentDue);
    
    if (task.recurring.frequency === 'Daily') {
      nextDue.setDate(nextDue.getDate() + 1);
    } else if (task.recurring.frequency === 'Weekly') {
      nextDue.setDate(nextDue.getDate() + 7);
    } else if (task.recurring.frequency === 'Monthly') {
      nextDue.setMonth(nextDue.getMonth() + 1);
    }
    
    newTask.dueDate = nextDue.toISOString().split('T')[0];
    newTask.subtasks = task.subtasks ? task.subtasks.map(st => ({ ...st, completed: false })) : [];
    
    this.tasks.unshift(newTask);
    this.showToast(`Recurring task created for ${this.formatDate(nextDue)}`, 'success');
  }

  // CALENDAR VIEW
  renderCalendar() {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    document.getElementById('calendarMonth').textContent = 
      this.currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    const startingDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const calendar = document.getElementById('calendar');
    let html = '';

    // Day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(day => {
      html += `<div class="calendar-day-header">${day}</div>`;
    });

    // Previous month days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const day = prevLastDay.getDate() - i;
      html += `<div class="calendar-day other-month"><div class="calendar-day-number">${day}</div></div>`;
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      const dayTasks = this.tasks.filter(t => t.dueDate === dateStr);
      
      html += `
        <div class="calendar-day ${isToday ? 'today' : ''}" onclick="app.showDayTasks('${dateStr}')">
          <div class="calendar-day-number">${day}</div>
          ${dayTasks.slice(0, 3).map(task => `
            <div class="calendar-task-dot" style="background-color: ${this.getPriorityColor(task.priority)};"></div>
          `).join('')}
        </div>
      `;
    }

    // Next month days
    const remainingDays = 42 - (startingDayOfWeek + daysInMonth);
    for (let day = 1; day <= remainingDays; day++) {
      html += `<div class="calendar-day other-month"><div class="calendar-day-number">${day}</div></div>`;
    }

    calendar.innerHTML = html;
  }

  previousMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.renderCalendar();
  }

  nextMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.renderCalendar();
  }

  showDayTasks(dateStr) {
    const tasks = this.tasks.filter(t => t.dueDate === dateStr);
    if (tasks.length === 0) {
      this.showToast('No tasks on this date');
      return;
    }
    
    const date = new Date(dateStr);
    const content = `
      <h3>Tasks for ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</h3>
      <div style="margin-top: var(--space-20);">
        ${tasks.map(task => `
          <div class="task-compact" onclick="app.showTaskDetail('${task.id}')" style="cursor: pointer; margin-bottom: var(--space-12);">
            <div class="task-compact-title">${this.escapeHtml(task.title)}</div>
            <div class="task-compact-meta">
              <span class="task-priority-badge ${task.priority.toLowerCase()}">${task.priority}</span>
              <span>${task.status}</span>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="modal-actions" style="margin-top: var(--space-24);">
        <button class="btn btn--outline" onclick="app.hideTaskDetail()">Close</button>
      </div>
    `;
    
    document.getElementById('taskDetailContent').innerHTML = content;
    document.getElementById('taskDetailModal').classList.add('active');
  }

  // PRIORITY MATRIX
  renderMatrix() {
    const container = document.getElementById('priorityMatrix');
    
    const quadrants = [
      { title: 'Urgent & Important', subtitle: 'Do First', tasks: this.tasks.filter(t => t.priority === 'High' && t.status !== 'Completed' && this.isUrgent(t)) },
      { title: 'Not Urgent & Important', subtitle: 'Schedule', tasks: this.tasks.filter(t => t.priority === 'High' && t.status !== 'Completed' && !this.isUrgent(t)) },
      { title: 'Urgent & Not Important', subtitle: 'Delegate', tasks: this.tasks.filter(t => t.priority === 'Medium' && t.status !== 'Completed' && this.isUrgent(t)) },
      { title: 'Not Urgent & Not Important', subtitle: 'Eliminate', tasks: this.tasks.filter(t => t.priority === 'Low' && t.status !== 'Completed') }
    ];

    container.innerHTML = quadrants.map(quad => `
      <div class="matrix-quadrant">
        <div class="matrix-quadrant-header">
          <div class="matrix-quadrant-title">${quad.title}</div>
          <div class="matrix-quadrant-subtitle">${quad.subtitle}</div>
        </div>
        <div class="matrix-tasks">
          ${quad.tasks.length === 0 ? '<div class="empty-state">No tasks</div>' : 
            quad.tasks.map(task => this.createCompactTaskHTML(task)).join('')}
        </div>
      </div>
    `).join('');
  }

  isUrgent(task) {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
    return diffDays <= 2;
  }

  // ANALYTICS
  renderAnalytics() {
    const container = document.getElementById('analyticsContent');
    
    const totalTasks = this.tasks.length;
    const completed = this.tasks.filter(t => t.status === 'Completed').length;
    const completionRate = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
    
    const thisWeek = this.tasks.filter(t => this.isThisWeek(new Date(t.createdDate)));
    const completedThisWeek = thisWeek.filter(t => t.status === 'Completed').length;
    
    const categoryStats = this.getCategoryStats();
    const priorityStats = this.getPriorityStats();
    
    container.innerHTML = `
      <div class="analytics-stats">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-label">Completion Rate</div>
            <div class="stat-value">${completionRate}%</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-label">Completed This Week</div>
            <div class="stat-value">${completedThisWeek}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-label">Total Time Tracked</div>
            <div class="stat-value">${this.getTotalTimeTracked()}h</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-label">Average Per Task</div>
            <div class="stat-value">${this.getAverageTime()}m</div>
          </div>
        </div>
      </div>
      
      <div class="analytics-chart">
        <h3>Tasks by Priority</h3>
        ${this.renderBarChart(priorityStats)}
      </div>
      
      <div class="analytics-chart">
        <h3>Tasks by Category</h3>
        ${this.renderBarChart(categoryStats)}
      </div>
    `;
  }

  isThisWeek(date) {
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    weekStart.setHours(0, 0, 0, 0);
    return date >= weekStart;
  }

  getCategoryStats() {
    const stats = {};
    this.tasks.forEach(task => {
      const cat = task.category || 'Uncategorized';
      stats[cat] = (stats[cat] || 0) + 1;
    });
    return Object.entries(stats).map(([name, count]) => ({ label: name, value: count }));
  }

  getPriorityStats() {
    const high = this.tasks.filter(t => t.priority === 'High').length;
    const medium = this.tasks.filter(t => t.priority === 'Medium').length;
    const low = this.tasks.filter(t => t.priority === 'Low').length;
    return [
      { label: 'High', value: high },
      { label: 'Medium', value: medium },
      { label: 'Low', value: low }
    ];
  }

  getTotalTimeTracked() {
    const total = this.tasks.reduce((sum, task) => sum + (task.timeTracked || 0), 0);
    return Math.round(total / 60);
  }

  getAverageTime() {
    const completed = this.tasks.filter(t => t.status === 'Completed' && t.timeTracked);
    if (completed.length === 0) return 0;
    const avg = completed.reduce((sum, task) => sum + task.timeTracked, 0) / completed.length;
    return Math.round(avg);
  }

  renderBarChart(data) {
    const max = Math.max(...data.map(d => d.value), 1);
    return data.map(item => `
      <div class="chart-bar">
        <div class="chart-label">${item.label}</div>
        <div class="chart-bar-fill" style="width: ${(item.value / max) * 100}%; min-width: 60px;">
          <span class="chart-value">${item.value}</span>
        </div>
      </div>
    `).join('');
  }

  // TEMPLATES
  renderTemplates() {
    const container = document.getElementById('templatesContainer');
    
    if (this.templates.length === 0) {
      container.innerHTML = '<div class="empty-state">No templates yet. Save a task as a template to get started!</div>';
      return;
    }
    
    container.innerHTML = this.templates.map(template => `
      <div class="template-card">
        <div class="template-card-header">
          <div class="template-card-title">${this.escapeHtml(template.name)}</div>
          <div class="template-card-actions">
            <button class="task-action-btn" onclick="app.createFromTemplate('${template.id}')" title="Use template">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            <button class="task-action-btn delete" onclick="app.deleteTemplate('${template.id}')" title="Delete template">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
        <p style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">${this.escapeHtml(template.description || 'No description')}</p>
      </div>
    `).join('');
  }

  createTemplateFromScratch() {
    this.showView('add-task');
    this.resetTaskForm();
  }

  saveAsTemplate(task) {
    const name = prompt('Enter template name:', task.title);
    if (!name) return;
    
    const template = {
      id: Date.now().toString(),
      name,
      ...task,
      status: 'To Do',
      completedDate: null,
      createdDate: new Date().toISOString()
    };
    
    delete template.id;
    this.templates.push({ ...template, id: Date.now().toString() });
    this.showToast('Template saved!', 'success');
  }

  createFromTemplate(templateId) {
    const template = this.templates.find(t => t.id === templateId);
    if (!template) return;
    
    const newTask = {
      ...template,
      id: Date.now().toString(),
      status: 'To Do',
      completedDate: null,
      createdDate: new Date().toISOString(),
      dueDate: new Date().toISOString().split('T')[0],
      subtasks: template.subtasks ? template.subtasks.map(st => ({ ...st, completed: false })) : []
    };
    
    this.tasks.unshift(newTask);
    this.showToast('Task created from template!', 'success');
    this.showView('tasks');
    this.refreshAllViews();
  }

  deleteTemplate(templateId) {
    this.templates = this.templates.filter(t => t.id !== templateId);
    this.showToast('Template deleted');
    this.renderTemplates();
  }

  // FOCUS MODE
  enterFocusMode(taskId) {
    this.focusModeTaskId = taskId;
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const content = document.getElementById('focusModeContent');
    content.innerHTML = `
      <div class="focus-task-card">
        <button class="btn btn--outline" onclick="app.exitFocusMode()" style="margin-bottom: var(--space-20);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Exit Focus Mode
        </button>
        <h2 style="margin-bottom: var(--space-16);">${this.escapeHtml(task.title)}</h2>
        ${task.description ? `<p style="color: var(--color-text-secondary); margin-bottom: var(--space-24);">${this.escapeHtml(task.description)}</p>` : ''}
        
        <div class="focus-timer">
          <div class="focus-timer-display" id="focusTimerDisplay">25:00</div>
          <div class="focus-timer-controls">
            <button class="btn btn--primary" onclick="app.startFocusTimer()">Start Pomodoro</button>
            <button class="btn btn--outline" onclick="app.pauseFocusTimer()">Pause</button>
            <button class="btn btn--outline" onclick="app.resetFocusTimer()">Reset</button>
          </div>
        </div>
        
        ${task.subtasks && task.subtasks.length > 0 ? `
          <div style="margin-top: var(--space-24);">
            <h3 style="margin-bottom: var(--space-16);">Subtasks</h3>
            ${task.subtasks.map(st => `
              <div class="task-compact" style="margin-bottom: var(--space-8);">
                <input type="checkbox" ${st.completed ? 'checked' : ''} onchange="app.toggleSubtaskInFocus('${st.id}')" />
                <span style="${st.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${this.escapeHtml(st.title)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        
        <button class="btn btn--primary" onclick="app.completeTaskInFocus()" style="margin-top: var(--space-32); width: 100%;">
          Complete Task
        </button>
      </div>
    `;
    
    this.showView('focus');
  }

  exitFocusMode() {
    if (this.focusTimer) {
      clearInterval(this.focusTimer);
      this.focusTimer = null;
    }
    this.focusModeTaskId = null;
    this.showView('dashboard');
  }

  startFocusTimer() {
    if (this.focusTimer) return;
    
    let seconds = 25 * 60;
    const display = document.getElementById('focusTimerDisplay');
    
    this.focusTimer = setInterval(() => {
      seconds--;
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      display.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
      
      if (seconds <= 0) {
        clearInterval(this.focusTimer);
        this.focusTimer = null;
        this.showToast('Pomodoro complete! Take a break 🎉', 'success');
        display.textContent = '25:00';
      }
    }, 1000);
  }

  pauseFocusTimer() {
    if (this.focusTimer) {
      clearInterval(this.focusTimer);
      this.focusTimer = null;
    }
  }

  resetFocusTimer() {
    this.pauseFocusTimer();
    document.getElementById('focusTimerDisplay').textContent = '25:00';
  }

  toggleSubtaskInFocus(subtaskId) {
    const task = this.tasks.find(t => t.id === this.focusModeTaskId);
    if (!task) return;
    
    const subtask = task.subtasks.find(st => st.id === subtaskId);
    if (subtask) {
      subtask.completed = !subtask.completed;
      this.refreshAllViews();
    }
  }

  completeTaskInFocus() {
    this.toggleTaskStatus(this.focusModeTaskId);
    this.exitFocusMode();
  }

  // TASK DETAIL MODAL
  showTaskDetail(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const subtaskProgress = this.calculateSubtaskProgress(task);
    
    const content = `
      <h3>${this.escapeHtml(task.title)}</h3>
      ${task.description ? `<p style="color: var(--color-text-secondary); margin: var(--space-16) 0;">${this.escapeHtml(task.description)}</p>` : ''}
      
      <div style="display: grid; gap: var(--space-12); margin: var(--space-20) 0;">
        <div><strong>Status:</strong> ${task.status}</div>
        <div><strong>Priority:</strong> <span class="task-priority-badge ${task.priority.toLowerCase()}">${task.priority}</span></div>
        <div><strong>Due:</strong> ${this.formatDateTime(task.dueDate, task.dueTime)}</div>
        ${task.category ? `<div><strong>Category:</strong> ${this.escapeHtml(task.category)}</div>` : ''}
        ${task.assignedTo ? `<div><strong>Assigned to:</strong> ${this.escapeHtml(task.assignedTo)}</div>` : ''}
        ${task.timeTracked ? `<div><strong>Time tracked:</strong> ${task.timeTracked} minutes</div>` : ''}
        
        ${task.labels && task.labels.length > 0 ? `
          <div><strong>Labels:</strong> ${task.labels.map(label => 
            `<span class="label-badge" style="background-color: ${this.getLabelColor(label)}; margin-left: 4px;">${label}</span>`
          ).join('')}</div>
        ` : ''}
        
        ${task.recurring?.enabled ? `<div><strong>Recurring:</strong> ${task.recurring.frequency}</div>` : ''}
        
        ${task.attachments && task.attachments.length > 0 ? `
          <div><strong>Attachments:</strong> ${task.attachments.map(att => 
            `<div style="margin-top: 4px; font-size: var(--font-size-sm); color: var(--color-text-secondary);">📎 ${this.escapeHtml(att.name)} (${att.size})</div>`
          ).join('')}</div>
        ` : ''}
      </div>
      
      ${subtaskProgress.total > 0 ? `
        <div style="margin: var(--space-20) 0;">
          <strong>Subtasks (${subtaskProgress.completed}/${subtaskProgress.total})</strong>
          <div style="margin-top: var(--space-12);">
            ${task.subtasks.map(st => `
              <div style="padding: var(--space-8); background: var(--color-bg-1); border-radius: var(--radius-sm); margin-bottom: var(--space-8);">
                <input type="checkbox" ${st.completed ? 'checked' : ''} disabled />
                <span style="${st.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${this.escapeHtml(st.title)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      
      ${task.comments && task.comments.length > 0 ? `
        <div style="margin: var(--space-20) 0;">
          <strong>Comments</strong>
          ${task.comments.map(comment => `
            <div style="padding: var(--space-12); background: var(--color-bg-1); border-radius: var(--radius-md); margin-top: var(--space-12);">
              <div style="font-weight: var(--font-weight-semibold); margin-bottom: var(--space-4);">${this.escapeHtml(comment.user)}</div>
              <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">${this.escapeHtml(comment.text)}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      <div class="modal-actions" style="margin-top: var(--space-24);">
        <button class="btn btn--outline" onclick="app.hideTaskDetail()">Close</button>
        <button class="btn btn--secondary" onclick="app.enterFocusMode('${task.id}')">Focus Mode</button>
        <button class="btn btn--secondary" onclick="app.hideTaskDetail(); app.editTask('${task.id}');">Edit</button>
        <button class="btn btn--primary" onclick="app.toggleTaskStatus('${task.id}'); app.hideTaskDetail();">
          ${task.status === 'Completed' ? 'Mark Incomplete' : 'Complete'}
        </button>
      </div>
    `;
    
    document.getElementById('taskDetailContent').innerHTML = content;
    document.getElementById('taskDetailModal').classList.add('active');
  }

  hideTaskDetail() {
    document.getElementById('taskDetailModal').classList.remove('active');
  }

  // LABELS
  setupLabelInput() {
    const input = document.getElementById('labelInput');
    if (!input) return;
    
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const label = input.value.trim().toLowerCase();
        if (label && !this.currentLabels.includes(label)) {
          this.currentLabels.push(label);
          this.renderSelectedLabels();
          input.value = '';
        }
      }
    });
  }

  renderSelectedLabels() {
    const container = document.getElementById('selectedLabels');
    if (!container) return;
    
    container.innerHTML = this.currentLabels.map(label => `
      <span class="label-badge" style="background-color: ${this.getLabelColor(label)};">
        ${label}
        <span class="remove-label" onclick="app.removeLabel('${label}')">&times;</span>
      </span>
    `).join('');
  }

  removeLabel(label) {
    this.currentLabels = this.currentLabels.filter(l => l !== label);
    this.renderSelectedLabels();
  }

  getLabelColor(label) {
    return this.labelColors[label] || this.labelColors.default;
  }

  // SUBTASKS
  addSubtask() {
    const id = 's' + Date.now();
    this.currentSubtasks.push({ id, title: '', completed: false });
    this.renderSubtasks();
  }

  renderSubtasks() {
    const container = document.getElementById('subtasksList');
    if (!container) return;
    
    container.innerHTML = this.currentSubtasks.map(subtask => `
      <div class="subtask-item">
        <input type="checkbox" ${subtask.completed ? 'checked' : ''} onchange="app.toggleSubtaskEdit('${subtask.id}')" />
        <input type="text" value="${this.escapeHtml(subtask.title)}" placeholder="Subtask title" 
          onchange="app.updateSubtaskTitle('${subtask.id}', this.value)" />
        <button type="button" class="subtask-remove" onclick="app.removeSubtask('${subtask.id}')">&times;</button>
      </div>
    `).join('');
  }

  toggleSubtaskEdit(id) {
    const subtask = this.currentSubtasks.find(st => st.id === id);
    if (subtask) subtask.completed = !subtask.completed;
    this.renderSubtasks();
  }

  updateSubtaskTitle(id, title) {
    const subtask = this.currentSubtasks.find(st => st.id === id);
    if (subtask) subtask.title = title;
  }

  removeSubtask(id) {
    this.currentSubtasks = this.currentSubtasks.filter(st => st.id !== id);
    this.renderSubtasks();
  }

  calculateSubtaskProgress(task) {
    if (!task.subtasks || task.subtasks.length === 0) {
      return { completed: 0, total: 0, percentage: 0 };
    }
    const completed = task.subtasks.filter(st => st.completed).length;
    const total = task.subtasks.length;
    const percentage = Math.round((completed / total) * 100);
    return { completed, total, percentage };
  }

  // RECURRING TASKS
  toggleRecurring() {
    const enabled = document.getElementById('recurringEnabled').checked;
    document.getElementById('recurringOptions').style.display = enabled ? 'block' : 'none';
  }

  // EXPORT/IMPORT
  exportTasks() {
    const data = JSON.stringify(this.tasks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks-export-' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('Tasks exported!', 'success');
  }

  importTasks() {
    document.getElementById('importFileInput').click();
  }

  handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (Array.isArray(imported)) {
          this.tasks = [...imported, ...this.tasks];
          this.showToast(`Imported ${imported.length} tasks!`, 'success');
          this.refreshAllViews();
        } else {
          this.showToast('Invalid file format', 'error');
        }
      } catch (err) {
        this.showToast('Error parsing file', 'error');
      }
    };
    reader.readAsText(file);
  }

  showImportDialog() {
    document.getElementById('importDialog').classList.add('active');
  }

  hideImportDialog() {
    document.getElementById('importDialog').classList.remove('active');
  }

  processImport() {
    const data = document.getElementById('importData').value;
    try {
      const imported = JSON.parse(data);
      if (Array.isArray(imported)) {
        this.tasks = [...imported, ...this.tasks];
        this.showToast(`Imported ${imported.length} tasks!`, 'success');
        this.hideImportDialog();
        this.refreshAllViews();
      } else {
        this.showToast('Invalid JSON format', 'error');
      }
    } catch (err) {
      this.showToast('Error parsing JSON', 'error');
    }
  }

  clearAllData() {
    this.showConfirmDialog(
      'Clear All Data',
      'This will delete all tasks and templates. This action cannot be undone!',
      () => {
        this.tasks = [];
        this.templates = [];
        this.showToast('All data cleared', 'success');
        this.refreshAllViews();
      }
    );
  }

  // SETTINGS
  renderSettings() {
    this.renderShortcuts();
  }

  renderShortcuts() {
    const container = document.getElementById('shortcutsList');
    if (!container) return;
    
    const shortcuts = [
      { key: 'N', action: 'New task' },
      { key: 'S', action: 'Focus search' },
      { key: 'K', action: 'Kanban view' },
      { key: 'L', action: 'List view' },
      { key: 'C', action: 'Calendar view' },
      { key: 'F', action: 'Toggle filters' },
      { key: 'ESC', action: 'Close modal / Exit focus mode' }
    ];
    
    container.innerHTML = shortcuts.map(sc => `
      <div class="shortcut-item">
        <span>${sc.action}</span>
        <span class="shortcut-key">${sc.key}</span>
      </div>
    `).join('');
  }

  // UTILITIES
  hideAllModals() {
    document.getElementById('confirmDialog').classList.remove('active');
    document.getElementById('taskDetailModal').classList.remove('active');
    document.getElementById('importDialog').classList.remove('active');
  }

  toggleFilters() {
    // Toggle filter visibility or reset filters
    this.filterStatus = 'all';
    this.filterPriority = 'all';
    this.filterDate = 'all';
    if (document.getElementById('statusFilter')) {
      document.getElementById('statusFilter').value = 'all';
      document.getElementById('priorityFilter').value = 'all';
      document.getElementById('dateFilter').value = 'all';
    }
    this.renderTasks();
    this.showToast('Filters reset');
  }

  getPriorityColor(priority) {
    const colors = {
      'High': '#ef4444',
      'Medium': '#f59e0b',
      'Low': '#10b981'
    };
    return colors[priority] || colors.Medium;
  }

  formatDate(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

// Initialize app
const app = new TaskManager();