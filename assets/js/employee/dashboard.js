/**
 * HR CRM System - Employee Dashboard
 * Handles employee dashboard functionality and charts
 */

let performanceChart = null;
let taskStatusChart = null;

/**
 * Initialize employee dashboard
 */
function initializeEmployeeDashboard() {
    console.log('Initializing employee dashboard...');
    
    // Initialize charts with a delay to ensure Chart.js is loaded
    setTimeout(() => {
        initializeCharts();
    }, 100);
    
    // Load dashboard data
    loadEmployeeDashboardData();
    
    // Set up real-time updates
    setupEmployeeDashboardRealTimeUpdates();
}

/**
 * Initialize charts
 */
function initializeCharts() {
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        console.error('Chart.js not loaded');
        return;
    }
    
    // Performance Chart
    const performanceCtx = document.getElementById('performanceChart');
    if (performanceCtx) {
        performanceChart = new Chart(performanceCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Placements',
                    data: [],
                    borderColor: '#1cc88a',
                    backgroundColor: 'rgba(28, 200, 138, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }

    // Task Status Chart
    const taskStatusCtx = document.getElementById('taskStatusChart');
    if (taskStatusCtx) {
        taskStatusChart = new Chart(taskStatusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'In Progress', 'Pending', 'Overdue'],
                datasets: [{
                    data: [0, 0, 0, 0],
                    backgroundColor: [
                        '#1cc88a',
                        '#36b9cc',
                        '#f6c23e',
                        '#e74a3b'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }
}

/**
 * Load employee dashboard data
 */
function loadEmployeeDashboardData() {
    console.log('Loading employee dashboard data...');
    
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) {
        console.error('No current employee found');
        return;
    }
    
    // Load KPI data
    loadEmployeeKPIData(currentEmployee.id);
    
    // Load chart data
    loadEmployeeChartData(currentEmployee.id);
    
    // Load tasks
    loadEmployeeTasks(currentEmployee.id);
    
    // Load activities
    loadEmployeeActivities(currentEmployee.id);
}

/**
 * Load employee KPI data
 */
function loadEmployeeKPIData(employeeId) {
    const stats = getEmployeeStatistics(employeeId);
    
    // Update KPI cards
    updateKPICard('myPlacements', stats.myPlacements);
    updateKPICard('myCandidates', stats.myCandidates);
    updateKPICard('pendingTasks', stats.pendingTasks);
    updateKPICard('myCommission', `$${stats.myCommission.toLocaleString()}`);
}

/**
 * Load employee chart data
 */
function loadEmployeeChartData(employeeId) {
    // Load performance chart data
    loadEmployeePerformanceChartData(employeeId);
    
    // Load task status chart data
    loadEmployeeTaskStatusChartData(employeeId);
}

/**
 * Load employee performance chart data
 */
function loadEmployeePerformanceChartData(employeeId) {
    if (!performanceChart) return;

    // Generate sample data for the last 12 months
    const months = [];
    const placementData = [];
    const now = new Date();
    
    for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(date.toLocaleDateString('en-US', { month: 'short' }));
        
        // Generate realistic placement data
        const basePlacements = 2;
        const variation = Math.floor(Math.random() * 3);
        const seasonalFactor = Math.floor(Math.sin((i / 12) * Math.PI * 2) * 1);
        const placements = Math.max(0, basePlacements + variation + seasonalFactor);
        
        placementData.push(placements);
    }

    performanceChart.data.labels = months;
    performanceChart.data.datasets[0].data = placementData;
    performanceChart.update();
}

/**
 * Load employee task status chart data
 */
function loadEmployeeTaskStatusChartData(employeeId) {
    if (!taskStatusChart) return;

    const tasks = window.hrCRMData.read('tasks').filter(t => t.assignedTo === employeeId);
    const statusData = [0, 0, 0, 0]; // Completed, In Progress, Pending, Overdue
    
    const now = new Date();
    
    tasks.forEach(task => {
        const dueDate = new Date(task.dueDate);
        const isOverdue = dueDate < now && task.status !== 'completed';
        
        switch (task.status) {
            case 'completed':
                statusData[0]++;
                break;
            case 'in-progress':
                statusData[1]++;
                break;
            case 'pending':
                if (isOverdue) {
                    statusData[3]++; // Overdue
                } else {
                    statusData[2]++; // Pending
                }
                break;
        }
    });

    taskStatusChart.data.datasets[0].data = statusData;
    taskStatusChart.update();
}

/**
 * Load employee tasks
 */
function loadEmployeeTasks(employeeId) {
    const tasks = window.hrCRMData.read('tasks')
        .filter(t => t.assignedTo === employeeId)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);
    
    const tasksTableBody = document.getElementById('tasksTableBody');
    if (!tasksTableBody) return;

    if (tasks.length === 0) {
        tasksTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No tasks assigned</td></tr>';
        return;
    }

    tasksTableBody.innerHTML = tasks.map(task => {
        const dueDate = new Date(task.dueDate);
        const now = new Date();
        const isOverdue = dueDate < now && task.status !== 'completed';
        const priorityClass = getPriorityClass(task.priority);
        const statusClass = getStatusClass(task.status);
        
        return `
            <tr>
                <td>${task.title}</td>
                <td>${dueDate.toLocaleDateString()}</td>
                <td><span class="badge ${statusClass}">${task.status}</span></td>
                <td>
                    <button type="button" class="btn btn-sm btn-outline-primary" onclick="viewTask('${task.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Load employee activities
 */
function loadEmployeeActivities(employeeId) {
    const activities = window.hrCRMData.read('activities')
        .filter(a => a.userId === employeeId)
        .slice(0, 10);
    
    const activityTableBody = document.getElementById('activityTableBody');
    if (!activityTableBody) return;

    if (activities.length === 0) {
        activityTableBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No recent activity</td></tr>';
        return;
    }

    activityTableBody.innerHTML = activities.map(activity => {
        const timeAgo = formatTimeAgo(activity.timestamp);
        
        return `
            <tr>
                <td>${timeAgo}</td>
                <td>${activity.type}</td>
                <td>${activity.description || 'No details'}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Get priority class
 */
function getPriorityClass(priority) {
    switch (priority) {
        case 'urgent':
            return 'bg-danger';
        case 'high':
            return 'bg-warning';
        case 'medium':
            return 'bg-info';
        case 'low':
            return 'bg-secondary';
        default:
            return 'bg-secondary';
    }
}

/**
 * Get status class
 */
function getStatusClass(status) {
    switch (status) {
        case 'completed':
            return 'bg-success';
        case 'in-progress':
            return 'bg-primary';
        case 'pending':
            return 'bg-warning';
        case 'cancelled':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

/**
 * Set up real-time updates
 */
function setupEmployeeDashboardRealTimeUpdates() {
    // Listen for data changes
    window.hrCRMData.addEventListener('dataChanged', function(data) {
        const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
        if (currentEmployee) {
            // Update KPI data
            loadEmployeeKPIData(currentEmployee.id);
            
            // Update charts
            loadEmployeeChartData(currentEmployee.id);
            
            // Update tasks
            loadEmployeeTasks(currentEmployee.id);
            
            // Update activities
            loadEmployeeActivities(currentEmployee.id);
        }
    });

    // Listen for sync events
    window.hrCRMSync.addSyncListener('dataSynced', function(data) {
        console.log('Employee dashboard data synced:', data);
        loadEmployeeDashboardData();
    });
}

/**
 * Adjust charts on resize
 */
function adjustChartsOnResize() {
    if (performanceChart) {
        performanceChart.resize();
    }
    if (taskStatusChart) {
        taskStatusChart.resize();
    }
}

/**
 * View task details
 */
function viewTask(taskId) {
    const task = window.hrCRMData.read('tasks', taskId);
    if (!task) {
        showError('Task not found.');
        return;
    }

    // Create view modal
    const modal = createTaskViewModal(task);
    document.body.appendChild(modal);
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    // Clean up modal when hidden
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

/**
 * Create task view modal
 */
function createTaskViewModal(task) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Task Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <h6>Title</h6>
                        <p>${task.title}</p>
                    </div>
                    <div class="mb-3">
                        <h6>Description</h6>
                        <p>${task.description || 'No description provided'}</p>
                    </div>
                    <div class="row">
                        <div class="col-sm-6">
                            <h6>Priority</h6>
                            <p><span class="badge ${getPriorityClass(task.priority)}">${task.priority}</span></p>
                        </div>
                        <div class="col-sm-6">
                            <h6>Status</h6>
                            <p><span class="badge ${getStatusClass(task.status)}">${task.status}</span></p>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-sm-6">
                            <h6>Due Date</h6>
                            <p>${new Date(task.dueDate).toLocaleDateString()}</p>
                        </div>
                        <div class="col-sm-6">
                            <h6>Type</h6>
                            <p>${task.type}</p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-success" onclick="completeTask('${task.id}')">Mark Complete</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

/**
 * Complete task
 */
function completeTask(taskId) {
    try {
        window.hrCRMData.update('tasks', taskId, { 
            status: 'completed',
            completedAt: new Date().toISOString()
        });

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.querySelector('.modal.show'));
        if (modal) {
            modal.hide();
        }

        // Refresh tasks
        const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
        if (currentEmployee) {
            loadEmployeeTasks(currentEmployee.id);
            loadEmployeeTaskStatusChartData(currentEmployee.id);
        }

        // Show success message
        showSuccess('Task marked as complete!');

        // Send notification to admin
        window.hrCRMSync.sendNotification({
            type: 'success',
            title: 'Task Completed',
            message: `A task has been completed by ${window.hrCRMAuth.getCurrentUser().firstName} ${window.hrCRMAuth.getCurrentUser().lastName}`,
            icon: 'check-circle'
        });

    } catch (error) {
        console.error('Error completing task:', error);
        showError('Failed to complete task. Please try again.');
    }
}

/**
 * Get employee statistics
 */
function getEmployeeStatistics(employeeId) {
    const clients = window.hrCRMData.read('clients').filter(c => c.assignedEmployee === employeeId);
    const candidates = window.hrCRMData.read('candidates').filter(c => c.assignedEmployee === employeeId);
    const jobs = window.hrCRMData.read('jobs').filter(j => j.assignedEmployee === employeeId);
    const tasks = window.hrCRMData.read('tasks').filter(t => t.assignedTo === employeeId);
    const placements = window.hrCRMData.read('placements').filter(p => p.employeeId === employeeId);
    
    const myCommission = placements.reduce((sum, p) => sum + (p.commission || 0), 0);
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;

    return {
        myPlacements: placements.length,
        myCandidates: candidates.length,
        pendingTasks: pendingTasks,
        myCommission: myCommission,
        myClients: clients.length,
        myJobs: jobs.length
    };
}

/**
 * Update KPI card
 */
function updateKPICard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

/**
 * Format time ago
 */
function formatTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return time.toLocaleDateString();
}

/**
 * Show error message
 */
function showError(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-exclamation-circle me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
        }
    }, 5000);
}

/**
 * Show success message
 */
function showSuccess(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-success alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
        }
    }, 3000);
}
