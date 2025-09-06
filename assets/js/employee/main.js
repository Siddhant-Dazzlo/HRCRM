/**
 * HR CRM System - Employee Portal Main
 * Handles employee portal initialization and navigation
 */

/**
 * Initialize employee portal
 */
function initializeEmployeePortal() {
    const currentUser = window.hrCRMAuth.getCurrentUser();
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    
    // Update user info in navbar
    const userNameElement = document.getElementById('employeeUserName');
    if (userNameElement && currentUser) {
        userNameElement.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    }

    // Set up logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.hrCRMAuth.logout();
        });
    }

    // Initialize dashboard
    if (typeof initializeEmployeeDashboard === 'function') {
        initializeEmployeeDashboard();
    }

    // Initialize clients module
    if (typeof initializeEmployeeClients === 'function') {
        initializeEmployeeClients();
    }

    console.log('Employee portal initialized');
}

/**
 * Set up navigation
 */
function setupNavigation() {
    const navLinks = document.querySelectorAll('[data-section]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
            updateActiveNav(this);
        });
    });

    // Handle URL hash changes
    window.addEventListener('hashchange', function() {
        const hash = window.location.hash.substring(1);
        if (hash) {
            showSection(hash);
            updateActiveNavBySection(hash);
        }
    });

    // Set initial section from URL
    const initialSection = window.location.hash.substring(1) || 'dashboard';
    showSection(initialSection);
    updateActiveNavBySection(initialSection);
}

/**
 * Show specific section
 */
function showSection(sectionName) {
    console.log('Showing section:', sectionName);
    
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.add('d-none');
        section.classList.remove('fade-in');
    });

    // Show target section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.remove('d-none');
        // Add a small delay for smooth transition
        setTimeout(() => {
            targetSection.classList.add('fade-in');
        }, 10);
        console.log('Section shown successfully');
    } else {
        console.error('Section not found:', `${sectionName}-section`);
        // If section doesn't exist, show dashboard as fallback
        const dashboardSection = document.getElementById('dashboard-section');
        if (dashboardSection) {
            dashboardSection.classList.remove('d-none');
            dashboardSection.classList.add('fade-in');
            console.log('Showing dashboard as fallback');
        }
    }

    // Update URL
    window.history.pushState(null, null, `#${sectionName}`);

    // Load section data
    loadSectionData(sectionName);
}

/**
 * Update active navigation
 */
function updateActiveNav(activeLink) {
    const navLinks = document.querySelectorAll('[data-section]');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    activeLink.classList.add('active');
}

/**
 * Update active navigation by section
 */
function updateActiveNavBySection(sectionName) {
    const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
    if (activeLink) {
        updateActiveNav(activeLink);
    }
}

/**
 * Load section data
 */
function loadSectionData(sectionName) {
    console.log('Loading section data for:', sectionName);
    
    switch (sectionName) {
        case 'dashboard':
            if (typeof loadEmployeeDashboardData === 'function') {
                loadEmployeeDashboardData();
            }
            break;
        case 'clients':
            loadEmployeeClientsData();
            break;
        case 'candidates':
            loadEmployeeCandidatesData();
            break;
        case 'jobs':
            loadEmployeeJobsData();
            break;
        case 'tasks':
            loadEmployeeTasksData();
            break;
        case 'reports':
            loadEmployeeReportsData();
            break;
    }
}

/**
 * Load employee clients data
 */
function loadEmployeeClientsData() {
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;
    
    const clients = window.hrCRMData.read('clients').filter(c => c.assignedEmployee === currentEmployee.id);
    const tableBody = document.getElementById('myClientsTableBody');
    
    if (!tableBody) return;
    
    if (clients.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No clients assigned to you</td></tr>';
        return;
    }
    
    tableBody.innerHTML = clients.map(client => `
        <tr>
            <td>${client.name}</td>
            <td>${client.contactPerson}</td>
            <td>${client.industry}</td>
            <td><span class="badge ${client.status === 'active' ? 'bg-success' : 'bg-secondary'}">${client.status}</span></td>
            <td>${client.totalPlacements || 0}</td>
            <td>
                <button class="btn btn-sm btn-outline-success" onclick="viewClient('${client.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-primary" onclick="editClient('${client.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * Load employee candidates data
 */
function loadEmployeeCandidatesData() {
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;
    
    const candidates = window.hrCRMData.read('candidates').filter(c => c.assignedEmployee === currentEmployee.id);
    const tableBody = document.getElementById('myCandidatesTableBody');
    
    if (!tableBody) return;
    
    if (candidates.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No candidates assigned to you</td></tr>';
        return;
    }
    
    tableBody.innerHTML = candidates.map(candidate => `
        <tr>
            <td>${candidate.firstName} ${candidate.lastName}</td>
            <td>${candidate.email}</td>
            <td>${candidate.skills ? candidate.skills.join(', ') : 'N/A'}</td>
            <td>${candidate.experience || 0} years</td>
            <td><span class="badge ${candidate.status === 'active' ? 'bg-success' : 'bg-secondary'}">${candidate.status}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-success" onclick="viewCandidate('${candidate.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-primary" onclick="editCandidate('${candidate.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * Load employee jobs data
 */
function loadEmployeeJobsData() {
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;
    
    const jobs = window.hrCRMData.read('jobs').filter(j => j.assignedEmployee === currentEmployee.id);
    const tableBody = document.getElementById('myJobsTableBody');
    
    if (!tableBody) return;
    
    if (jobs.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No jobs assigned to you</td></tr>';
        return;
    }
    
    tableBody.innerHTML = jobs.map(job => `
        <tr>
            <td>${job.title}</td>
            <td>${getClientName(job.company)}</td>
            <td>${job.location}</td>
            <td>${job.type}</td>
            <td><span class="badge ${job.status === 'open' ? 'bg-success' : 'bg-secondary'}">${job.status}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-success" onclick="viewJob('${job.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-primary" onclick="editJob('${job.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * Load employee tasks data
 */
function loadEmployeeTasksData() {
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;
    
    const tasks = window.hrCRMData.read('tasks').filter(t => t.assignedTo === currentEmployee.id);
    const tableBody = document.getElementById('myTasksTableBody');
    
    if (!tableBody) return;
    
    if (tasks.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No tasks assigned to you</td></tr>';
        return;
    }
    
    tableBody.innerHTML = tasks.map(task => {
        const dueDate = new Date(task.dueDate);
        const isOverdue = dueDate < new Date() && task.status !== 'completed';
        const priorityClass = getPriorityClass(task.priority);
        const statusClass = getStatusClass(task.status);
        
        return `
            <tr>
                <td>${task.title}</td>
                <td><span class="badge ${priorityClass}">${task.priority}</span></td>
                <td>${dueDate.toLocaleDateString()}</td>
                <td><span class="badge ${statusClass}">${task.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-success" onclick="viewTask('${task.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary" onclick="editTask('${task.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    
    // Update task summary
    updateTaskSummary(tasks);
}

/**
 * Load employee reports data
 */
function loadEmployeeReportsData() {
    // Initialize charts for employee reports
    setTimeout(() => {
        initializeEmployeeReportCharts();
    }, 100);
}

/**
 * Update task summary
 */
function updateTaskSummary(tasks) {
    const pendingCount = tasks.filter(t => t.status === 'pending').length;
    const inProgressCount = tasks.filter(t => t.status === 'in-progress').length;
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    
    const now = new Date();
    const overdueCount = tasks.filter(t => {
        const dueDate = new Date(t.dueDate);
        return dueDate < now && t.status !== 'completed';
    }).length;
    
    const pendingElement = document.getElementById('pendingTasksCount');
    const inProgressElement = document.getElementById('inProgressTasksCount');
    const completedElement = document.getElementById('completedTasksCount');
    const overdueElement = document.getElementById('overdueTasksCount');
    
    if (pendingElement) pendingElement.textContent = pendingCount;
    if (inProgressElement) inProgressElement.textContent = inProgressCount;
    if (completedElement) completedElement.textContent = completedCount;
    if (overdueElement) overdueElement.textContent = overdueCount;
}

/**
 * Get client name by ID
 */
function getClientName(clientId) {
    const client = window.hrCRMData.read('clients', clientId);
    return client ? client.name : 'Unknown Client';
}

/**
 * Initialize employee report charts
 */
function initializeEmployeeReportCharts() {
    if (typeof Chart === 'undefined') return;
    
    // Performance Chart
    const performanceCtx = document.getElementById('myPerformanceChart');
    if (performanceCtx) {
        new Chart(performanceCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'My Placements',
                    data: [2, 3, 1, 2, 1, 2],
                    backgroundColor: 'rgba(28, 200, 138, 0.8)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    // Commission Chart
    const commissionCtx = document.getElementById('myCommissionChart');
    if (commissionCtx) {
        new Chart(commissionCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Commission',
                    data: [2000, 3000, 1000, 2000, 1000, 2000],
                    borderColor: 'rgba(28, 200, 138, 1)',
                    backgroundColor: 'rgba(28, 200, 138, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
}

// Placeholder functions for view/edit actions
function viewClient(id) {
    console.log('View client:', id);
    showSuccess('View client functionality coming soon!');
}

function editClient(id) {
    console.log('Edit client:', id);
    showSuccess('Edit client functionality coming soon!');
}

function viewCandidate(id) {
    console.log('View candidate:', id);
    showSuccess('View candidate functionality coming soon!');
}

function editCandidate(id) {
    console.log('Edit candidate:', id);
    showSuccess('Edit candidate functionality coming soon!');
}

function viewJob(id) {
    console.log('View job:', id);
    showSuccess('View job functionality coming soon!');
}

function editJob(id) {
    console.log('Edit job:', id);
    showSuccess('Edit job functionality coming soon!');
}

function editTask(id) {
    console.log('Edit task:', id);
    showSuccess('Edit task functionality coming soon!');
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Handle window resize
    window.addEventListener('resize', function() {
        // Adjust charts and layouts
        if (typeof adjustChartsOnResize === 'function') {
            adjustChartsOnResize();
        }
    });

    // Handle keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K for search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            showSearchModal();
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal.show');
            openModals.forEach(modal => {
                const bsModal = bootstrap.Modal.getInstance(modal);
                if (bsModal) {
                    bsModal.hide();
                }
            });
        }
    });

    // Handle form submissions
    document.addEventListener('submit', function(e) {
        if (e.target.classList.contains('employee-form')) {
            e.preventDefault();
            handleEmployeeFormSubmit(e.target);
        }
    });
}

/**
 * Load initial data
 */
function loadInitialData() {
    // Load dashboard data
    if (typeof loadEmployeeDashboardData === 'function') {
        loadEmployeeDashboardData();
    }

    // Load notifications
    loadNotifications();

    // Update statistics
    updateEmployeeStatistics();
}

/**
 * Set up real-time sync
 */
function setupRealTimeSync() {
    // Listen for data changes
    window.hrCRMData.addEventListener('dataChanged', function(data) {
        updateEmployeeStatistics();
        loadNotifications();
        
        // Refresh current section
        const currentSection = window.location.hash.substring(1) || 'dashboard';
        loadSectionData(currentSection);
    });

    // Listen for sync events
    window.hrCRMSync.addSyncListener('dataSynced', function(data) {
        console.log('Data synced from admin portal:', data);
        showSyncNotification('Data updated from admin portal');
    });

    window.hrCRMSync.addSyncListener('userActivity', function(data) {
        console.log('User activity detected:', data);
        updateActivityFeed(data);
    });
}

/**
 * Load notifications
 */
function loadNotifications() {
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;

    const notifications = window.hrCRMData.read('notifications').filter(n => 
        n.userId === currentEmployee.id || n.userId === currentEmployee.userId
    );
    
    const unreadCount = notifications.filter(n => !n.isRead).length;
    
    // Update notification count
    const notificationCount = document.getElementById('notificationCount');
    if (notificationCount) {
        notificationCount.textContent = unreadCount;
        notificationCount.style.display = unreadCount > 0 ? 'inline' : 'none';
    }

    // Update notification dropdown
    const notificationDropdown = document.getElementById('notificationDropdown');
    if (notificationDropdown) {
        updateNotificationDropdown(notifications);
    }
}

/**
 * Update notification dropdown
 */
function updateNotificationDropdown(notifications) {
    const dropdown = document.getElementById('notificationDropdown');
    if (!dropdown) return;

    // Clear existing items
    const existingItems = dropdown.querySelectorAll('.notification-item');
    existingItems.forEach(item => item.remove());

    // Add notification items
    const recentNotifications = notifications.slice(0, 5);
    
    if (recentNotifications.length === 0) {
        const noNotifications = document.getElementById('noNotifications');
        if (noNotifications) {
            noNotifications.style.display = 'block';
        }
    } else {
        const noNotifications = document.getElementById('noNotifications');
        if (noNotifications) {
            noNotifications.style.display = 'none';
        }

        recentNotifications.forEach(notification => {
            const item = document.createElement('li');
            item.className = `notification-item ${!notification.isRead ? 'unread' : ''}`;
            item.innerHTML = `
                <a class="dropdown-item" href="#" data-notification-id="${notification.id}">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">${notification.title}</h6>
                        <small>${formatTimeAgo(notification.createdAt)}</small>
                    </div>
                    <p class="mb-1">${notification.message}</p>
                </a>
            `;
            
            // Add click handler
            item.querySelector('a').addEventListener('click', function(e) {
                e.preventDefault();
                markNotificationAsRead(notification.id);
            });
            
            dropdown.appendChild(item);
        });
    }
}

/**
 * Mark notification as read
 */
function markNotificationAsRead(notificationId) {
    window.hrCRMData.update('notifications', notificationId, { isRead: true });
}

/**
 * Update employee statistics
 */
function updateEmployeeStatistics() {
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;

    const stats = getEmployeeStatistics(currentEmployee.id);
    
    // Update KPI cards
    updateKPICard('myPlacements', stats.myPlacements);
    updateKPICard('myCandidates', stats.myCandidates);
    updateKPICard('pendingTasks', stats.pendingTasks);
    updateKPICard('myCommission', `$${stats.myCommission.toLocaleString()}`);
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
 * Update activity feed
 */
function updateActivityFeed(activity) {
    const activityTableBody = document.getElementById('activityTableBody');
    if (!activityTableBody) return;

    // Add new activity to the top
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${formatTimeAgo(activity.timestamp)}</td>
        <td>${activity.type}</td>
        <td>${activity.description || 'No details'}</td>
    `;
    
    activityTableBody.insertBefore(row, activityTableBody.firstChild);
    
    // Keep only last 10 activities
    const rows = activityTableBody.querySelectorAll('tr');
    if (rows.length > 10) {
        rows[rows.length - 1].remove();
    }
}

/**
 * Show sync notification
 */
function showSyncNotification(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-info alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-sync-alt me-2"></i>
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

/**
 * Show search modal
 */
function showSearchModal() {
    // Create search modal if it doesn't exist
    let searchModal = document.getElementById('searchModal');
    if (!searchModal) {
        searchModal = createSearchModal();
        document.body.appendChild(searchModal);
    }

    const bsModal = new bootstrap.Modal(searchModal);
    bsModal.show();
}

/**
 * Create search modal
 */
function createSearchModal() {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'searchModal';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Search</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <input type="text" class="form-control" id="searchInput" placeholder="Search your clients, candidates, jobs...">
                    </div>
                    <div id="searchResults">
                        <!-- Search results will appear here -->
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add search functionality
    const searchInput = modal.querySelector('#searchInput');
    searchInput.addEventListener('input', function() {
        performEmployeeSearch(this.value);
    });

    return modal;
}

/**
 * Perform employee search
 */
function performEmployeeSearch(query) {
    const resultsContainer = document.getElementById('searchResults');
    if (!resultsContainer) return;

    if (!query.trim()) {
        resultsContainer.innerHTML = '<p class="text-muted">Enter a search term to find your clients, candidates, or jobs.</p>';
        return;
    }

    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) return;

    const results = [];
    
    // Search assigned clients
    const clients = window.hrCRMData.search('clients', query, ['name', 'contactPerson', 'email'])
        .filter(client => client.assignedEmployee === currentEmployee.id);
    clients.forEach(client => {
        results.push({
            type: 'Client',
            title: client.name,
            subtitle: client.contactPerson,
            id: client.id
        });
    });

    // Search assigned candidates
    const candidates = window.hrCRMData.search('candidates', query, ['firstName', 'lastName', 'email', 'skills'])
        .filter(candidate => candidate.assignedEmployee === currentEmployee.id);
    candidates.forEach(candidate => {
        results.push({
            type: 'Candidate',
            title: `${candidate.firstName} ${candidate.lastName}`,
            subtitle: candidate.skills.join(', '),
            id: candidate.id
        });
    });

    // Search assigned jobs
    const jobs = window.hrCRMData.search('jobs', query, ['title', 'description', 'requirements'])
        .filter(job => job.assignedEmployee === currentEmployee.id);
    jobs.forEach(job => {
        results.push({
            type: 'Job',
            title: job.title,
            subtitle: job.description.substring(0, 100) + '...',
            id: job.id
        });
    });

    // Display results
    if (results.length === 0) {
        resultsContainer.innerHTML = '<p class="text-muted">No results found.</p>';
    } else {
        resultsContainer.innerHTML = results.map(result => `
            <div class="search-result-item p-3 border-bottom">
                <h6 class="mb-1">${result.title}</h6>
                <p class="mb-1 text-muted">${result.subtitle}</p>
                <small class="text-success">${result.type}</small>
            </div>
        `).join('');
    }
}

/**
 * Handle employee form submission
 */
function handleEmployeeFormSubmit(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Add form-specific handling here
    console.log('Form submitted:', data);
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
 * Show loading state
 */
function showLoading(element) {
    if (element) {
        element.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"></div></div>';
    }
}

/**
 * Hide loading state
 */
function hideLoading(element, content) {
    if (element) {
        element.innerHTML = content;
    }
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

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Employee portal DOM loaded');
    
    // Check if modules are loaded
    if (!window.hrCRMData) {
        console.error('hrCRMData not loaded');
        return;
    }
    
    if (!window.hrCRMAuth) {
        console.error('hrCRMAuth not loaded');
        return;
    }
    
    // Check authentication
    console.log('Checking authentication...');
    console.log('Current user:', window.hrCRMAuth.getCurrentUser());
    console.log('Is authenticated:', window.hrCRMAuth.isAuthenticated());
    
    // Check if user is authenticated
    if (!window.hrCRMAuth.isAuthenticated()) {
        console.log('Not authenticated, redirecting to login...');
        window.location.href = '../index.html';
        return;
    }
    
    // Check if user has employee role
    if (!window.hrCRMAuth.isEmployee()) {
        console.log('User is not employee, redirecting to admin portal...');
        window.location.href = '../admin/index.html';
        return;
    }
    
    // Initialize demo data if needed
    if (window.hrCRMData.isEmpty()) {
        console.log('Initializing demo data...');
        window.hrCRMData.initializeDemoData();
    }
    
    console.log('Authentication successful, initializing portal...');

    // Initialize employee portal
    initializeEmployeePortal();
    
    // Set up navigation
    setupNavigation();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load initial data
    loadInitialData();
    
    // Set up real-time sync
    setupRealTimeSync();
    
    console.log('Employee portal initialization complete');
});