/**
 * HR CRM System - Admin Employees Module
 * Handles employee management functionality
 */

let employeesTable = null;

/**
 * Initialize admin employees module
 */
function initializeAdminEmployees() {
    console.log('Initializing admin employees module...');
    
    // Set up event listeners
    setupEmployeeEventListeners();
    
    // Initialize employees table
    initializeEmployeesTable();
}

/**
 * Set up event listeners
 */
function setupEmployeeEventListeners() {
    // Add employee button
    const addEmployeeBtn = document.querySelector('[data-action="add-employee"]');
    if (addEmployeeBtn) {
        addEmployeeBtn.addEventListener('click', showAddEmployeeModal);
    }

    // Save employee button
    const saveEmployeeBtn = document.getElementById('saveEmployeeBtn');
    if (saveEmployeeBtn) {
        saveEmployeeBtn.addEventListener('click', saveEmployee);
    }

    // Employee form
    const addEmployeeForm = document.getElementById('addEmployeeForm');
    if (addEmployeeForm) {
        addEmployeeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveEmployee();
        });
    }
}

/**
 * Load employees data
 */
function loadEmployeesData() {
    console.log('Loading employees data...');
    
    const employees = window.hrCRMData.read('employees');
    const users = window.hrCRMData.read('users');
    
    // Merge employee and user data
    const employeeData = employees.map(employee => {
        const user = users.find(u => u.id === employee.userId);
        return {
            ...employee,
            user: user,
            fullName: `${employee.firstName} ${employee.lastName}`,
            email: employee.email,
            isActive: user ? user.isActive : false,
            lastLogin: user ? user.lastLogin : null
        };
    });

    // Update employees table
    updateEmployeesTable(employeeData);
    
    // Update employee statistics
    updateEmployeeStatistics(employeeData);
}

/**
 * Initialize employees table
 */
function initializeEmployeesTable() {
    // This would initialize a data table if using a library like DataTables
    console.log('Employees table initialized');
}

/**
 * Update employees table
 */
function updateEmployeesTable(employees) {
    const tableBody = document.querySelector('#employees-section tbody');
    if (!tableBody) return;

    if (employees.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted">
                    <i class="fas fa-users fa-3x mb-3 d-block"></i>
                    No employees found. <a href="#" data-action="add-employee">Add your first employee</a>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = employees.map(employee => {
        const statusClass = employee.isActive ? 'status-active' : 'status-inactive';
        const statusText = employee.isActive ? 'Active' : 'Inactive';
        const lastLogin = employee.lastLogin ? formatTimeAgo(employee.lastLogin) : 'Never';
        const performance = employee.performance ? employee.performance.rating : 0;
        const performanceClass = performance >= 4 ? 'text-success' : performance >= 3 ? 'text-warning' : 'text-danger';

        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar me-3">
                            <i class="fas fa-user-circle fa-2x text-muted"></i>
                        </div>
                        <div>
                            <div class="fw-bold">${employee.fullName}</div>
                            <small class="text-muted">${employee.employeeId}</small>
                        </div>
                    </div>
                </td>
                <td>${employee.email}</td>
                <td>
                    <span class="badge bg-primary">${employee.role}</span>
                </td>
                <td>
                    <span class="badge bg-secondary">${employee.department}</span>
                </td>
                <td>
                    <span class="${performanceClass}">
                        <i class="fas fa-star"></i> ${performance.toFixed(1)}
                    </span>
                </td>
                <td>
                    <span class="badge ${statusClass}">${statusText}</span>
                </td>
                <td>${lastLogin}</td>
                <td>
                    <div class="btn-group" role="group">
                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="viewEmployee('${employee.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="editEmployee('${employee.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="deleteEmployee('${employee.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Update employee statistics
 */
function updateEmployeeStatistics(employees) {
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(e => e.isActive).length;
    const avgPerformance = employees.reduce((sum, e) => sum + (e.performance?.rating || 0), 0) / totalEmployees;
    const departments = [...new Set(employees.map(e => e.department))];

    // Update statistics cards if they exist
    updateStatCard('totalEmployees', totalEmployees);
    updateStatCard('activeEmployees', activeEmployees);
    updateStatCard('avgPerformance', avgPerformance.toFixed(1));
    updateStatCard('totalDepartments', departments.length);
}

/**
 * Update stat card
 */
function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

/**
 * Show add employee modal
 */
function showAddEmployeeModal() {
    const modal = document.getElementById('addEmployeeModal');
    if (modal) {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }
}

/**
 * Save employee
 */
async function saveEmployee() {
    const form = document.getElementById('addEmployeeForm');
    if (!form) return;

    const formData = new FormData(form);
    const employeeData = {
        firstName: formData.get('empFirstName') || document.getElementById('empFirstName').value,
        lastName: formData.get('empLastName') || document.getElementById('empLastName').value,
        email: formData.get('empEmail') || document.getElementById('empEmail').value,
        role: formData.get('empRole') || document.getElementById('empRole').value,
        department: formData.get('empDepartment') || document.getElementById('empDepartment').value,
        phone: '+1-555-0000', // Default phone
        isActive: true,
        hireDate: new Date().toISOString().split('T')[0],
        salary: 50000, // Default salary
        commission: 0.05, // Default commission
        performance: {
            rating: 3.0,
            goals: []
        }
    };

    // Validate required fields
    if (!employeeData.firstName || !employeeData.lastName || !employeeData.email || !employeeData.role || !employeeData.department) {
        showError('Please fill in all required fields.');
        return;
    }

    // Check if email already exists
    const existingUsers = window.hrCRMData.read('users');
    if (existingUsers.find(u => u.email.toLowerCase() === employeeData.email.toLowerCase())) {
        showError('An employee with this email already exists.');
        return;
    }

    try {
        // Create user account
        const userData = {
            email: employeeData.email,
            password: 'temp123', // Default password
            role: 'employee',
            firstName: employeeData.firstName,
            lastName: employeeData.lastName,
            isActive: true,
            createdAt: new Date().toISOString(),
            lastLogin: null
        };

        const user = window.hrCRMData.create('users', userData);
        
        // Create employee record
        const employee = window.hrCRMData.create('employees', {
            ...employeeData,
            userId: user.id,
            employeeId: generateEmployeeId(),
            assignedClients: [],
            assignedCandidates: [],
            assignedJobs: []
        });

        // Close modal and refresh data
        const modal = bootstrap.Modal.getInstance(document.getElementById('addEmployeeModal'));
        if (modal) {
            modal.hide();
        }

        // Reset form
        form.reset();

        // Refresh employees data
        loadEmployeesData();

        // Show success message
        showSuccess('Employee added successfully!');

        // Send notification
        window.hrCRMSync.sendNotification({
            type: 'success',
            title: 'New Employee Added',
            message: `${employeeData.firstName} ${employeeData.lastName} has been added to the system.`,
            icon: 'user-plus'
        });

    } catch (error) {
        console.error('Error saving employee:', error);
        showError('Failed to save employee. Please try again.');
    }
}

/**
 * Generate employee ID
 */
function generateEmployeeId() {
    const employees = window.hrCRMData.read('employees');
    const nextNumber = employees.length + 1;
    return `EMP${nextNumber.toString().padStart(3, '0')}`;
}

/**
 * View employee details
 */
function viewEmployee(employeeId) {
    const employee = window.hrCRMData.read('employees', employeeId);
    if (!employee) {
        showError('Employee not found.');
        return;
    }

    const user = window.hrCRMData.read('users', employee.userId);
    
    // Create view modal
    const modal = createEmployeeViewModal(employee, user);
    document.body.appendChild(modal);
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    // Clean up modal when hidden
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

/**
 * Create employee view modal
 */
function createEmployeeViewModal(employee, user) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Employee Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-4">
                            <div class="text-center mb-4">
                                <i class="fas fa-user-circle fa-5x text-muted"></i>
                                <h4 class="mt-3">${employee.firstName} ${employee.lastName}</h4>
                                <p class="text-muted">${employee.employeeId}</p>
                            </div>
                        </div>
                        <div class="col-md-8">
                            <div class="row">
                                <div class="col-sm-6">
                                    <h6>Contact Information</h6>
                                    <p><strong>Email:</strong> ${employee.email}</p>
                                    <p><strong>Phone:</strong> ${employee.phone}</p>
                                </div>
                                <div class="col-sm-6">
                                    <h6>Employment Details</h6>
                                    <p><strong>Role:</strong> ${employee.role}</p>
                                    <p><strong>Department:</strong> ${employee.department}</p>
                                    <p><strong>Hire Date:</strong> ${new Date(employee.hireDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-sm-6">
                                    <h6>Performance</h6>
                                    <p><strong>Rating:</strong> ${employee.performance?.rating || 0}/5.0</p>
                                    <p><strong>Goals:</strong> ${employee.performance?.goals?.length || 0} active</p>
                                </div>
                                <div class="col-sm-6">
                                    <h6>Account Status</h6>
                                    <p><strong>Status:</strong> <span class="badge ${user?.isActive ? 'bg-success' : 'bg-danger'}">${user?.isActive ? 'Active' : 'Inactive'}</span></p>
                                    <p><strong>Last Login:</strong> ${user?.lastLogin ? formatTimeAgo(user.lastLogin) : 'Never'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" onclick="editEmployee('${employee.id}')">Edit Employee</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

/**
 * Edit employee
 */
function editEmployee(employeeId) {
    const employee = window.hrCRMData.read('employees', employeeId);
    if (!employee) {
        showError('Employee not found.');
        return;
    }

    // Pre-fill form with employee data
    document.getElementById('empFirstName').value = employee.firstName;
    document.getElementById('empLastName').value = employee.lastName;
    document.getElementById('empEmail').value = employee.email;
    document.getElementById('empRole').value = employee.role;
    document.getElementById('empDepartment').value = employee.department;

    // Show modal
    showAddEmployeeModal();

    // Update modal title and button
    const modal = document.getElementById('addEmployeeModal');
    const modalTitle = modal.querySelector('.modal-title');
    const saveBtn = document.getElementById('saveEmployeeBtn');
    
    modalTitle.textContent = 'Edit Employee';
    saveBtn.textContent = 'Update Employee';
    saveBtn.onclick = () => updateEmployee(employeeId);
}

/**
 * Update employee
 */
async function updateEmployee(employeeId) {
    const form = document.getElementById('addEmployeeForm');
    if (!form) return;

    const formData = new FormData(form);
    const updateData = {
        firstName: formData.get('empFirstName') || document.getElementById('empFirstName').value,
        lastName: formData.get('empLastName') || document.getElementById('empLastName').value,
        email: formData.get('empEmail') || document.getElementById('empEmail').value,
        role: formData.get('empRole') || document.getElementById('empRole').value,
        department: formData.get('empDepartment') || document.getElementById('empDepartment').value
    };

    // Validate required fields
    if (!updateData.firstName || !updateData.lastName || !updateData.email || !updateData.role || !updateData.department) {
        showError('Please fill in all required fields.');
        return;
    }

    try {
        // Update employee
        const updatedEmployee = window.hrCRMData.update('employees', employeeId, updateData);
        
        // Update user if email changed
        const employee = window.hrCRMData.read('employees', employeeId);
        if (employee && employee.userId) {
            window.hrCRMData.update('users', employee.userId, {
                email: updateData.email,
                firstName: updateData.firstName,
                lastName: updateData.lastName
            });
        }

        // Close modal and refresh data
        const modal = bootstrap.Modal.getInstance(document.getElementById('addEmployeeModal'));
        if (modal) {
            modal.hide();
        }

        // Reset form
        form.reset();

        // Refresh employees data
        loadEmployeesData();

        // Show success message
        showSuccess('Employee updated successfully!');

    } catch (error) {
        console.error('Error updating employee:', error);
        showError('Failed to update employee. Please try again.');
    }
}

/**
 * Delete employee
 */
async function deleteEmployee(employeeId) {
    const employee = window.hrCRMData.read('employees', employeeId);
    if (!employee) {
        showError('Employee not found.');
        return;
    }

    // Confirm deletion
    if (!confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}? This action cannot be undone.`)) {
        return;
    }

    try {
        // Delete employee
        window.hrCRMData.delete('employees', employeeId);
        
        // Deactivate user account
        if (employee.userId) {
            window.hrCRMData.update('users', employee.userId, { isActive: false });
        }

        // Refresh employees data
        loadEmployeesData();

        // Show success message
        showSuccess('Employee deleted successfully!');

    } catch (error) {
        console.error('Error deleting employee:', error);
        showError('Failed to delete employee. Please try again.');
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

