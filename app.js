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

    // ---- LOCAL STORAGE SUPPORT ----
    saveTasksToStorage() {
        try {
            localStorage.setItem('taskManagerTasks', JSON.stringify(this.tasks));
        } catch (e) {
            this.showToast('Error saving tasks', 'error');
        }
    }
    loadTasksFromStorage() {
        try {
            const saved = localStorage.getItem('taskManagerTasks');
            if (saved) {
                this.tasks = JSON.parse(saved);
                return true;
            }
        } catch (e) {
            this.showToast('Error loading tasks', 'error');
        }
        return false;
    }
    saveTemplatesToStorage() {
        try {
            localStorage.setItem('taskManagerTemplates', JSON.stringify(this.templates));
        } catch (e) {
            this.showToast('Error saving templates', 'error');
        }
    }
    loadTemplatesFromStorage() {
        try {
            const saved = localStorage.getItem('taskManagerTemplates');
            if (saved) {
                this.templates = JSON.parse(saved);
            }
        } catch (e) {
            this.showToast('Error loading templates', 'error');
        }
    }

    // ---- INIT/LOAD ----
    init() {
        // Try to load from localStorage, else fall back to sample tasks
        if (!this.loadTasksFromStorage()) {
            this.loadSampleTasks();
            this.saveTasksToStorage();
        }
        this.loadTemplatesFromStorage();
        this.setupEventListeners();
        this.initializeTheme();
        this.renderDashboard();
        this.renderTasks();
        this.updateCategoryList();
        this.renderShortcuts();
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
            // (Add more sample tasks here)
        ];
        this.tasks = sampleTasks;
    }
    // ---- TASKS ----
    addTask(task) {
        this.tasks.push(task);
        this.saveTasksToStorage();
        this.renderDashboard();
        this.renderTasks();
    }
    editTask(id, updatedTask) {
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx !== -1) {
            this.tasks[idx] = updatedTask;
            this.saveTasksToStorage();
            this.renderDashboard();
            this.renderTasks();
        }
    }
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasksToStorage();
        this.renderDashboard();
        this.renderTasks();
    }
    completeTask(id) {
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx !== -1) {
            this.tasks[idx].status = 'Completed';
            this.saveTasksToStorage();
            this.renderDashboard();
            this.renderTasks();
        }
    }
    clearCompletedTasks() {
        this.tasks = this.tasks.filter(t => t.status !== 'Completed');
        this.saveTasksToStorage();
        this.renderDashboard();
        this.renderTasks();
    }
    // ... (continue: all functions that modify tasks should call saveTasksToStorage())

    // ---- EXPORT/IMPORT ----
    exportTasks() {
        const data = JSON.stringify(this.tasks, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tasks-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Tasks exported!', 'success');
    }
    importTasks(imported) {
        if (Array.isArray(imported)) {
            this.tasks = [...imported];
            this.saveTasksToStorage();
            this.renderDashboard();
            this.renderTasks();
            this.showToast('Tasks imported!', 'success');
        } else {
            this.showToast('Invalid format', 'error');
        }
    }

    // ---- ALL YOUR EXISTING UI, NAVIGATION, AND HELPER METHODS ----
    // setupEventListeners, initializeTheme, showView, renderDashboard, renderTasks etc
    // (these remain unchanged except they now benefit from persistent tasks)

    // ---- Optional: Toast for feedback ----
    showToast(msg, type='info') {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.className = 'toast ' + (type || 'info');
        toast.style.display = 'block';
        setTimeout(() => { toast.style.display = 'none'; }, 2000);
    }

    // ... rest of your UI and app logic ...
}

// Create and expose app instance
const app = new TaskManager();
