/**
 * HR CRM System - Employee Clients Module
 * Handles employee client management functionality
 */

/**
 * Initialize employee clients module
 */
function initializeEmployeeClients() {
    console.log('Initializing employee clients module...');
    
    // Set up event listeners
    setupClientEventListeners();
    
    // Initialize clients table
    initializeClientsTable();
}

/**
 * Set up event listeners
 */
function setupClientEventListeners() {
    // Add client button
    const addClientBtn = document.querySelector('[data-action="add-client"]');
    if (addClientBtn) {
        addClientBtn.addEventListener('click', showAddClientModal);
    }

    // Save client button
    const saveClientBtn = document.getElementById('saveClientBtn');
    if (saveClientBtn) {
        saveClientBtn.addEventListener('click', saveClient);
    }

    // Client form
    const addClientForm = document.getElementById('addClientForm');
    if (addClientForm) {
        addClientForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveClient();
        });
    }
}

/**
 * Load employee clients data
 */
function loadEmployeeClientsData() {
    console.log('Loading employee clients data...');
    
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee) {
        console.error('No current employee found');
        return;
    }
    
    const clients = window.hrCRMData.read('clients')
        .filter(client => client.assignedEmployee === currentEmployee.id);
    
    // Update clients table
    updateClientsTable(clients);
    
    // Update client statistics
    updateClientStatistics(clients);
}

/**
 * Initialize clients table
 */
function initializeClientsTable() {
    // This would initialize a data table if using a library like DataTables
    console.log('Clients table initialized');
}

/**
 * Update clients table
 */
function updateClientsTable(clients) {
    const tableBody = document.querySelector('#clients-section tbody');
    if (!tableBody) return;

    if (clients.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">
                    <i class="fas fa-building fa-3x mb-3 d-block"></i>
                    No clients assigned. <a href="#" data-action="add-client">Add your first client</a>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = clients.map(client => {
        const statusClass = client.status === 'active' ? 'status-active' : 'status-inactive';
        const statusText = client.status === 'active' ? 'Active' : 'Inactive';
        const lastContact = client.lastContact ? formatTimeAgo(client.lastContact) : 'Never';
        const totalRevenue = client.totalRevenue || 0;

        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar me-3">
                            <i class="fas fa-building fa-2x text-muted"></i>
                        </div>
                        <div>
                            <div class="fw-bold">${client.name}</div>
                            <small class="text-muted">${client.industry}</small>
                        </div>
                    </div>
                </td>
                <td>${client.contactPerson}</td>
                <td>${client.email}</td>
                <td>${client.phone}</td>
                <td>
                    <span class="badge ${statusClass}">${statusText}</span>
                </td>
                <td>$${totalRevenue.toLocaleString()}</td>
                <td>${lastContact}</td>
                <td>
                    <div class="btn-group" role="group">
                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="viewClient('${client.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="editClient('${client.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-success" onclick="contactClient('${client.id}')">
                            <i class="fas fa-phone"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Update client statistics
 */
function updateClientStatistics(clients) {
    const totalClients = clients.length;
    const activeClients = clients.filter(c => c.status === 'active').length;
    const totalRevenue = clients.reduce((sum, c) => sum + (c.totalRevenue || 0), 0);
    const avgRevenuePerClient = totalClients > 0 ? totalRevenue / totalClients : 0;

    // Update statistics cards if they exist
    updateStatCard('totalClients', totalClients);
    updateStatCard('activeClients', activeClients);
    updateStatCard('totalClientRevenue', `$${totalRevenue.toLocaleString()}`);
    updateStatCard('avgClientRevenue', `$${Math.round(avgRevenuePerClient).toLocaleString()}`);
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
 * Show add client modal
 */
function showAddClientModal() {
    const modal = document.getElementById('addClientModal');
    if (modal) {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }
}

/**
 * Save client
 */
async function saveClient() {
    const form = document.getElementById('addClientForm');
    if (!form) return;

    const formData = new FormData(form);
    const clientData = {
        name: formData.get('clientName') || document.getElementById('clientName').value,
        industry: formData.get('clientIndustry') || document.getElementById('clientIndustry').value,
        contactPerson: formData.get('clientContact') || document.getElementById('clientContact').value,
        email: formData.get('clientEmail') || document.getElementById('clientEmail').value,
        phone: formData.get('clientPhone') || document.getElementById('clientPhone').value,
        status: 'active',
        assignedEmployee: window.hrCRMAuth.getCurrentEmployee().id,
        totalPlacements: 0,
        totalRevenue: 0,
        lastContact: new Date().toISOString(),
        notes: ''
    };

    // Validate required fields
    if (!clientData.name || !clientData.industry || !clientData.contactPerson || !clientData.email || !clientData.phone) {
        showError('Please fill in all required fields.');
        return;
    }

    // Check if client already exists
    const existingClients = window.hrCRMData.read('clients');
    if (existingClients.find(c => c.name.toLowerCase() === clientData.name.toLowerCase())) {
        showError('A client with this name already exists.');
        return;
    }

    try {
        // Create client
        const client = window.hrCRMData.create('clients', clientData);

        // Close modal and refresh data
        const modal = bootstrap.Modal.getInstance(document.getElementById('addClientModal'));
        if (modal) {
            modal.hide();
        }

        // Reset form
        form.reset();

        // Refresh clients data
        loadEmployeeClientsData();

        // Show success message
        showSuccess('Client added successfully!');

        // Send notification to admin
        window.hrCRMSync.sendNotification({
            type: 'info',
            title: 'New Client Added',
            message: `${clientData.name} has been added by ${window.hrCRMAuth.getCurrentUser().firstName} ${window.hrCRMAuth.getCurrentUser().lastName}`,
            icon: 'building'
        });

    } catch (error) {
        console.error('Error saving client:', error);
        showError('Failed to save client. Please try again.');
    }
}

/**
 * View client details
 */
function viewClient(clientId) {
    const client = window.hrCRMData.read('clients', clientId);
    if (!client) {
        showError('Client not found.');
        return;
    }

    // Check if employee can access this client
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee || client.assignedEmployee !== currentEmployee.id) {
        showError('You do not have permission to view this client.');
        return;
    }

    // Create view modal
    const modal = createClientViewModal(client);
    document.body.appendChild(modal);
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    // Clean up modal when hidden
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

/**
 * Create client view modal
 */
function createClientViewModal(client) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Client Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-4">
                            <div class="text-center mb-4">
                                <i class="fas fa-building fa-5x text-muted"></i>
                                <h4 class="mt-3">${client.name}</h4>
                                <p class="text-muted">${client.industry}</p>
                            </div>
                        </div>
                        <div class="col-md-8">
                            <div class="row">
                                <div class="col-sm-6">
                                    <h6>Contact Information</h6>
                                    <p><strong>Contact Person:</strong> ${client.contactPerson}</p>
                                    <p><strong>Email:</strong> ${client.email}</p>
                                    <p><strong>Phone:</strong> ${client.phone}</p>
                                </div>
                                <div class="col-sm-6">
                                    <h6>Business Details</h6>
                                    <p><strong>Industry:</strong> ${client.industry}</p>
                                    <p><strong>Status:</strong> <span class="badge ${client.status === 'active' ? 'bg-success' : 'bg-danger'}">${client.status}</span></p>
                                    <p><strong>Last Contact:</strong> ${client.lastContact ? formatTimeAgo(client.lastContact) : 'Never'}</p>
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-sm-6">
                                    <h6>Performance</h6>
                                    <p><strong>Total Placements:</strong> ${client.totalPlacements || 0}</p>
                                    <p><strong>Total Revenue:</strong> $${(client.totalRevenue || 0).toLocaleString()}</p>
                                </div>
                                <div class="col-sm-6">
                                    <h6>Notes</h6>
                                    <p>${client.notes || 'No notes available'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-success" onclick="contactClient('${client.id}')">Contact Client</button>
                    <button type="button" class="btn btn-primary" onclick="editClient('${client.id}')">Edit Client</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

/**
 * Edit client
 */
function editClient(clientId) {
    const client = window.hrCRMData.read('clients', clientId);
    if (!client) {
        showError('Client not found.');
        return;
    }

    // Check if employee can access this client
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee || client.assignedEmployee !== currentEmployee.id) {
        showError('You do not have permission to edit this client.');
        return;
    }

    // Pre-fill form with client data
    document.getElementById('clientName').value = client.name;
    document.getElementById('clientIndustry').value = client.industry;
    document.getElementById('clientContact').value = client.contactPerson;
    document.getElementById('clientEmail').value = client.email;
    document.getElementById('clientPhone').value = client.phone;

    // Show modal
    showAddClientModal();

    // Update modal title and button
    const modal = document.getElementById('addClientModal');
    const modalTitle = modal.querySelector('.modal-title');
    const saveBtn = document.getElementById('saveClientBtn');
    
    modalTitle.textContent = 'Edit Client';
    saveBtn.textContent = 'Update Client';
    saveBtn.onclick = () => updateClient(clientId);
}

/**
 * Update client
 */
async function updateClient(clientId) {
    const form = document.getElementById('addClientForm');
    if (!form) return;

    const formData = new FormData(form);
    const updateData = {
        name: formData.get('clientName') || document.getElementById('clientName').value,
        industry: formData.get('clientIndustry') || document.getElementById('clientIndustry').value,
        contactPerson: formData.get('clientContact') || document.getElementById('clientContact').value,
        email: formData.get('clientEmail') || document.getElementById('clientEmail').value,
        phone: formData.get('clientPhone') || document.getElementById('clientPhone').value
    };

    // Validate required fields
    if (!updateData.name || !updateData.industry || !updateData.contactPerson || !updateData.email || !updateData.phone) {
        showError('Please fill in all required fields.');
        return;
    }

    try {
        // Update client
        const updatedClient = window.hrCRMData.update('clients', clientId, updateData);

        // Close modal and refresh data
        const modal = bootstrap.Modal.getInstance(document.getElementById('addClientModal'));
        if (modal) {
            modal.hide();
        }

        // Reset form
        form.reset();

        // Refresh clients data
        loadEmployeeClientsData();

        // Show success message
        showSuccess('Client updated successfully!');

    } catch (error) {
        console.error('Error updating client:', error);
        showError('Failed to update client. Please try again.');
    }
}

/**
 * Contact client
 */
function contactClient(clientId) {
    const client = window.hrCRMData.read('clients', clientId);
    if (!client) {
        showError('Client not found.');
        return;
    }

    // Check if employee can access this client
    const currentEmployee = window.hrCRMAuth.getCurrentEmployee();
    if (!currentEmployee || client.assignedEmployee !== currentEmployee.id) {
        showError('You do not have permission to contact this client.');
        return;
    }

    // Create contact modal
    const modal = createClientContactModal(client);
    document.body.appendChild(modal);
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    // Clean up modal when hidden
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

/**
 * Create client contact modal
 */
function createClientContactModal(client) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Contact ${client.name}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row mb-3">
                        <div class="col-sm-6">
                            <h6>Contact Information</h6>
                            <p><strong>Contact Person:</strong> ${client.contactPerson}</p>
                            <p><strong>Email:</strong> <a href="mailto:${client.email}">${client.email}</a></p>
                            <p><strong>Phone:</strong> <a href="tel:${client.phone}">${client.phone}</a></p>
                        </div>
                        <div class="col-sm-6">
                            <h6>Quick Actions</h6>
                            <div class="d-grid gap-2">
                                <button type="button" class="btn btn-outline-primary" onclick="window.open('mailto:${client.email}')">
                                    <i class="fas fa-envelope me-2"></i>Send Email
                                </button>
                                <button type="button" class="btn btn-outline-success" onclick="window.open('tel:${client.phone}')">
                                    <i class="fas fa-phone me-2"></i>Call Client
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label for="contactNotes" class="form-label">Contact Notes</label>
                        <textarea class="form-control" id="contactNotes" rows="3" placeholder="Add notes about this contact..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" onclick="logClientContact('${client.id}')">Log Contact</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

/**
 * Log client contact
 */
function logClientContact(clientId) {
    const notes = document.getElementById('contactNotes').value;
    
    try {
        // Update client last contact
        window.hrCRMData.update('clients', clientId, {
            lastContact: new Date().toISOString()
        });

        // Log activity
        window.hrCRMData.logActivity('contact', 'client', clientId, {
            notes: notes,
            timestamp: new Date().toISOString()
        });

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.querySelector('.modal.show'));
        if (modal) {
            modal.hide();
        }

        // Refresh clients data
        loadEmployeeClientsData();

        // Show success message
        showSuccess('Client contact logged successfully!');

    } catch (error) {
        console.error('Error logging client contact:', error);
        showError('Failed to log client contact. Please try again.');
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

