/**
 * HR CRM System - Admin Dashboard
 * Handles admin dashboard functionality and charts
 */

let revenueChart = null;
let performanceChart = null;

/**
 * Initialize admin dashboard
 */
function initializeAdminDashboard() {
    console.log('Initializing admin dashboard...');
    
    // Initialize charts with a delay to ensure Chart.js is loaded
    setTimeout(() => {
        initializeCharts();
    }, 100);
    
    // Load dashboard data
    loadDashboardData();
    
    // Set up real-time updates
    setupDashboardRealTimeUpdates();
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
    
    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        revenueChart = new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Revenue',
                    data: [],
                    borderColor: '#4e73df',
                    backgroundColor: 'rgba(78, 115, 223, 0.1)',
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
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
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

    // Performance Chart
    const performanceCtx = document.getElementById('performanceChart');
    if (performanceCtx) {
        performanceChart = new Chart(performanceCtx, {
            type: 'doughnut',
            data: {
                labels: ['Excellent', 'Good', 'Average', 'Needs Improvement'],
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
 * Load dashboard data
 */
function loadDashboardData() {
    console.log('Loading dashboard data...');
    
    // Load KPI data
    loadKPIData();
    
    // Load chart data
    loadChartData();
    
    // Load activity feed
    loadActivityFeed();
    
    // Load recent placements
    loadRecentPlacements();
}

/**
 * Load KPI data
 */
function loadKPIData() {
    const stats = window.hrCRMData.getStatistics();
    
    // Update KPI cards
    updateKPICard('totalRevenue', `$${stats.totalRevenue.toLocaleString()}`);
    updateKPICard('activePlacements', stats.activePlacements);
    updateKPICard('activeCandidates', stats.totalCandidates);
    updateKPICard('teamPerformance', `${Math.round((stats.activePlacements / Math.max(stats.totalPlacements, 1)) * 100)}%`);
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
 * Load chart data
 */
function loadChartData() {
    // Load revenue chart data
    loadRevenueChartData();
    
    // Load performance chart data
    loadPerformanceChartData();
}

/**
 * Load revenue chart data
 */
function loadRevenueChartData() {
    if (!revenueChart) return;

    // Generate sample data for the last 12 months
    const months = [];
    const revenueData = [];
    const now = new Date();
    
    for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(date.toLocaleDateString('en-US', { month: 'short' }));
        
        // Generate realistic revenue data
        const baseRevenue = 50000;
        const variation = Math.random() * 20000 - 10000;
        const seasonalFactor = Math.sin((i / 12) * Math.PI * 2) * 10000;
        const revenue = Math.max(0, baseRevenue + variation + seasonalFactor);
        
        revenueData.push(revenue);
    }

    revenueChart.data.labels = months;
    revenueChart.data.datasets[0].data = revenueData;
    revenueChart.update();
}

/**
 * Load performance chart data
 */
function loadPerformanceChartData() {
    if (!performanceChart) return;

    const employees = window.hrCRMData.read('employees');
    const performanceData = [0, 0, 0, 0]; // Excellent, Good, Average, Needs Improvement
    
    employees.forEach(employee => {
        if (employee.performance && employee.performance.rating) {
            const rating = employee.performance.rating;
            if (rating >= 4.5) {
                performanceData[0]++; // Excellent
            } else if (rating >= 3.5) {
                performanceData[1]++; // Good
            } else if (rating >= 2.5) {
                performanceData[2]++; // Average
            } else {
                performanceData[3]++; // Needs Improvement
            }
        }
    });

    performanceChart.data.datasets[0].data = performanceData;
    performanceChart.update();
}

/**
 * Load activity feed
 */
function loadActivityFeed() {
    const activities = window.hrCRMData.read('activities').slice(0, 10);
    const activityTableBody = document.getElementById('activityTableBody');
    
    if (!activityTableBody) return;

    if (activities.length === 0) {
        activityTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No recent activity</td></tr>';
        return;
    }

    activityTableBody.innerHTML = activities.map(activity => {
        const user = getUserName(activity.userId);
        const timeAgo = formatTimeAgo(activity.timestamp);
        
        return `
            <tr>
                <td>${timeAgo}</td>
                <td>${user}</td>
                <td>${activity.type}</td>
                <td>${activity.description || 'No details'}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Load recent placements
 */
function loadRecentPlacements() {
    const placements = window.hrCRMData.read('placements').slice(0, 5);
    
    // This would be implemented if there's a recent placements section
    console.log('Recent placements:', placements);
}

/**
 * Get user name by ID
 */
function getUserName(userId) {
    const users = window.hrCRMData.read('users');
    const user = users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
}

/**
 * Set up real-time updates
 */
function setupDashboardRealTimeUpdates() {
    // Listen for data changes
    window.hrCRMData.addEventListener('dataChanged', function(data) {
        // Update KPI data
        loadKPIData();
        
        // Update charts
        loadChartData();
        
        // Update activity feed
        loadActivityFeed();
    });

    // Listen for sync events
    window.hrCRMSync.addSyncListener('dataSynced', function(data) {
        console.log('Dashboard data synced:', data);
        loadDashboardData();
    });
}

/**
 * Adjust charts on resize
 */
function adjustChartsOnResize() {
    if (revenueChart) {
        revenueChart.resize();
    }
    if (performanceChart) {
        performanceChart.resize();
    }
}

/**
 * Export dashboard data
 */
function exportDashboardData() {
    const stats = window.hrCRMData.getStatistics();
    const activities = window.hrCRMData.read('activities').slice(0, 50);
    
    const exportData = {
        statistics: stats,
        recentActivities: activities,
        exportDate: new Date().toISOString(),
        exportedBy: window.hrCRMAuth.getCurrentUser().email
    };

    // Create and download file
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `dashboard-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
}

/**
 * Refresh dashboard
 */
function refreshDashboard() {
    showLoading(document.querySelector('#dashboard-section .card-body'));
    
    setTimeout(() => {
        loadDashboardData();
        hideLoading(document.querySelector('#dashboard-section .card-body'), '');
    }, 1000);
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
 * Get dashboard statistics
 */
function getDashboardStatistics() {
    const stats = window.hrCRMData.getStatistics();
    const employees = window.hrCRMData.read('employees');
    const placements = window.hrCRMData.read('placements');
    
    // Calculate additional metrics
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(e => e.isActive).length;
    const avgPlacementsPerEmployee = totalEmployees > 0 ? placements.length / totalEmployees : 0;
    const totalRevenue = placements.reduce((sum, p) => sum + (p.commission || 0), 0);
    const avgRevenuePerPlacement = placements.length > 0 ? totalRevenue / placements.length : 0;
    
    return {
        ...stats,
        totalEmployees,
        activeEmployees,
        avgPlacementsPerEmployee: Math.round(avgPlacementsPerEmployee * 10) / 10,
        avgRevenuePerPlacement: Math.round(avgRevenuePerPlacement),
        employeeUtilization: totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0
    };
}

/**
 * Generate dashboard report
 */
function generateDashboardReport() {
    const stats = getDashboardStatistics();
    const activities = window.hrCRMData.read('activities').slice(0, 20);
    
    const report = {
        title: 'HR CRM Dashboard Report',
        generatedAt: new Date().toISOString(),
        generatedBy: window.hrCRMAuth.getCurrentUser().email,
        statistics: stats,
        recentActivities: activities,
        summary: {
            totalClients: stats.totalClients,
            totalCandidates: stats.totalCandidates,
            totalJobs: stats.totalJobs,
            totalPlacements: stats.totalPlacements,
            totalRevenue: stats.totalRevenue,
            teamPerformance: stats.employeeUtilization
        }
    };
    
    return report;
}

/**
 * Print dashboard
 */
function printDashboard() {
    const report = generateDashboardReport();
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <html>
            <head>
                <title>HR CRM Dashboard Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px; }
                    .stat-item { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
                    .stat-value { font-size: 24px; font-weight: bold; color: #4e73df; }
                    .stat-label { color: #666; margin-top: 5px; }
                    .activities { margin-top: 30px; }
                    .activity-item { border-bottom: 1px solid #eee; padding: 10px 0; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>HR CRM Dashboard Report</h1>
                    <p>Generated on ${new Date().toLocaleDateString()}</p>
                </div>
                
                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-value">${report.summary.totalClients}</div>
                        <div class="stat-label">Total Clients</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${report.summary.totalCandidates}</div>
                        <div class="stat-label">Total Candidates</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${report.summary.totalJobs}</div>
                        <div class="stat-label">Total Jobs</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${report.summary.totalPlacements}</div>
                        <div class="stat-label">Total Placements</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">$${report.summary.totalRevenue.toLocaleString()}</div>
                        <div class="stat-label">Total Revenue</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${report.summary.teamPerformance}%</div>
                        <div class="stat-label">Team Performance</div>
                    </div>
                </div>
                
                <div class="activities">
                    <h3>Recent Activities</h3>
                    ${report.recentActivities.map(activity => `
                        <div class="activity-item">
                            <strong>${activity.type}</strong> - ${activity.description || 'No details'}
                            <br><small>${formatTimeAgo(activity.timestamp)}</small>
                        </div>
                    `).join('')}
                </div>
            </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}
