/**
 * HR CRM System - Core Data Layer
 * Handles data storage, validation, and business logic
 */

class HRCRMData {
    constructor() {
        this.storageKey = 'hrcrm_data';
        this.version = '1.0.0';
        this.data = this.loadData();
        this.listeners = new Map();
        this.syncQueue = [];
        this.isOnline = navigator.onLine;
        
        // Initialize event listeners
        this.initializeEventListeners();
        
        // Initialize demo data if empty
        if (this.isEmpty()) {
            this.initializeDemoData();
        }
    }

    /**
     * Initialize event listeners for data synchronization
     */
    initializeEventListeners() {
        // Listen for storage changes from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey) {
                this.handleStorageChange(e);
            }
        });

        // Listen for online/offline status
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.processSyncQueue();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
        });

        // Listen for custom sync events
        window.addEventListener('hrcrm-sync', (e) => {
            this.handleSyncEvent(e.detail);
        });
    }

    /**
     * Load data from localStorage
     */
    loadData() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (error) {
            console.error('Error loading data from localStorage:', error);
        }
        return this.getDefaultData();
    }

    /**
     * Save data to localStorage
     */
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
            this.notifyListeners('dataChanged', this.data);
            this.broadcastChange();
        } catch (error) {
            console.error('Error saving data to localStorage:', error);
        }
    }

    /**
     * Get default data structure
     */
    getDefaultData() {
        return {
            version: this.version,
            users: [],
            employees: [],
            clients: [],
            candidates: [],
            jobs: [],
            placements: [],
            tasks: [],
            activities: [],
            notifications: [],
            settings: {
                companyName: 'HR CRM System',
                timezone: 'UTC',
                currency: 'USD',
                dateFormat: 'MM/DD/YYYY'
            },
            lastUpdated: new Date().toISOString(),
            syncStatus: {
                lastSync: new Date().toISOString(),
                pendingChanges: 0,
                conflicts: []
            }
        };
    }

    /**
     * Check if data is empty
     */
    isEmpty() {
        return this.data.users.length === 0 && 
               this.data.employees.length === 0 && 
               this.data.clients.length === 0;
    }

    /**
     * Initialize demo data
     */
    initializeDemoData() {
        const demoData = {
            users: [
                {
                    id: 'user_1',
                    email: 'admin@hrcrm.com',
                    password: 'admin123',
                    role: 'admin',
                    firstName: 'Admin',
                    lastName: 'User',
                    isActive: true,
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString()
                },
                {
                    id: 'user_2',
                    email: 'employee@hrcrm.com',
                    password: 'emp123',
                    role: 'employee',
                    firstName: 'John',
                    lastName: 'Doe',
                    isActive: true,
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString()
                }
            ],
            employees: [
                {
                    id: 'emp_1',
                    userId: 'user_2',
                    employeeId: 'EMP001',
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'employee@hrcrm.com',
                    phone: '+1-555-0123',
                    department: 'recruitment',
                    role: 'recruiter',
                    managerId: 'emp_1',
                    isActive: true,
                    hireDate: '2023-01-15',
                    salary: 75000,
                    commission: 0.05,
                    performance: {
                        rating: 4.5,
                        goals: [
                            { id: 'goal_1', title: 'Place 10 candidates this quarter', target: 10, current: 7, deadline: '2024-03-31' },
                            { id: 'goal_2', title: 'Generate $50K in revenue', target: 50000, current: 35000, deadline: '2024-03-31' }
                        ]
                    },
                    assignedClients: ['client_1', 'client_2'],
                    assignedCandidates: ['candidate_1', 'candidate_2', 'candidate_3'],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ],
            clients: [
                {
                    id: 'client_1',
                    name: 'TechCorp Solutions',
                    industry: 'technology',
                    contactPerson: 'Sarah Johnson',
                    email: 'sarah.johnson@techcorp.com',
                    phone: '+1-555-0100',
                    address: '123 Tech Street, San Francisco, CA 94105',
                    website: 'https://techcorp.com',
                    status: 'active',
                    assignedEmployee: 'emp_1',
                    totalPlacements: 5,
                    totalRevenue: 125000,
                    lastContact: '2024-01-15',
                    notes: 'High priority client, looking for senior developers',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'client_2',
                    name: 'FinanceFirst Inc',
                    industry: 'finance',
                    contactPerson: 'Michael Chen',
                    email: 'michael.chen@financefirst.com',
                    phone: '+1-555-0200',
                    address: '456 Finance Ave, New York, NY 10001',
                    website: 'https://financefirst.com',
                    status: 'active',
                    assignedEmployee: 'emp_1',
                    totalPlacements: 3,
                    totalRevenue: 75000,
                    lastContact: '2024-01-10',
                    notes: 'Looking for financial analysts and risk managers',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ],
            candidates: [
                {
                    id: 'candidate_1',
                    firstName: 'Alice',
                    lastName: 'Smith',
                    email: 'alice.smith@email.com',
                    phone: '+1-555-1000',
                    location: 'San Francisco, CA',
                    skills: ['JavaScript', 'React', 'Node.js', 'Python'],
                    experience: 5,
                    currentRole: 'Senior Developer',
                    currentCompany: 'TechStart Inc',
                    expectedSalary: 120000,
                    availability: 'immediate',
                    status: 'active',
                    assignedEmployee: 'emp_1',
                    lastContact: '2024-01-12',
                    notes: 'Strong technical skills, good cultural fit',
                    resumeUrl: '/resumes/alice_smith.pdf',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'candidate_2',
                    firstName: 'Bob',
                    lastName: 'Johnson',
                    email: 'bob.johnson@email.com',
                    phone: '+1-555-2000',
                    location: 'New York, NY',
                    skills: ['Java', 'Spring Boot', 'AWS', 'Docker'],
                    experience: 7,
                    currentRole: 'Lead Developer',
                    currentCompany: 'Enterprise Corp',
                    expectedSalary: 140000,
                    availability: '2 weeks notice',
                    status: 'active',
                    assignedEmployee: 'emp_1',
                    lastContact: '2024-01-08',
                    notes: 'Excellent leadership skills, open to relocation',
                    resumeUrl: '/resumes/bob_johnson.pdf',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'candidate_3',
                    firstName: 'Carol',
                    lastName: 'Williams',
                    email: 'carol.williams@email.com',
                    phone: '+1-555-3000',
                    location: 'Chicago, IL',
                    skills: ['Python', 'Data Science', 'Machine Learning', 'SQL'],
                    experience: 4,
                    currentRole: 'Data Scientist',
                    currentCompany: 'DataCorp',
                    expectedSalary: 110000,
                    availability: 'immediate',
                    status: 'active',
                    assignedEmployee: 'emp_1',
                    lastContact: '2024-01-14',
                    notes: 'Strong analytical skills, PhD in Statistics',
                    resumeUrl: '/resumes/carol_williams.pdf',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ],
            jobs: [
                {
                    id: 'job_1',
                    title: 'Senior Full Stack Developer',
                    company: 'client_1',
                    location: 'San Francisco, CA',
                    type: 'full-time',
                    salary: {
                        min: 120000,
                        max: 150000,
                        currency: 'USD'
                    },
                    description: 'We are looking for a senior full stack developer with experience in React and Node.js...',
                    requirements: ['5+ years experience', 'React', 'Node.js', 'MongoDB', 'AWS'],
                    status: 'open',
                    assignedEmployee: 'emp_1',
                    applications: ['candidate_1', 'candidate_2'],
                    interviews: [
                        {
                            candidateId: 'candidate_1',
                            date: '2024-01-20',
                            time: '10:00 AM',
                            type: 'phone',
                            status: 'scheduled'
                        }
                    ],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'job_2',
                    title: 'Financial Analyst',
                    company: 'client_2',
                    location: 'New York, NY',
                    type: 'full-time',
                    salary: {
                        min: 80000,
                        max: 100000,
                        currency: 'USD'
                    },
                    description: 'We need a financial analyst to join our growing team...',
                    requirements: ['3+ years experience', 'CFA preferred', 'Excel', 'Financial modeling'],
                    status: 'open',
                    assignedEmployee: 'emp_1',
                    applications: ['candidate_3'],
                    interviews: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ],
            placements: [
                {
                    id: 'placement_1',
                    candidateId: 'candidate_1',
                    jobId: 'job_1',
                    clientId: 'client_1',
                    employeeId: 'emp_1',
                    startDate: '2024-01-15',
                    salary: 130000,
                    commission: 6500,
                    status: 'completed',
                    notes: 'Successful placement, candidate started on time',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ],
            tasks: [
                {
                    id: 'task_1',
                    title: 'Follow up with Alice Smith',
                    description: 'Schedule interview with Alice for the Senior Developer position',
                    assignedTo: 'emp_1',
                    priority: 'high',
                    status: 'pending',
                    dueDate: '2024-01-18',
                    type: 'follow-up',
                    relatedEntity: {
                        type: 'candidate',
                        id: 'candidate_1'
                    },
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'task_2',
                    title: 'Update client requirements',
                    description: 'Get updated job requirements from TechCorp for the new position',
                    assignedTo: 'emp_1',
                    priority: 'medium',
                    status: 'pending',
                    dueDate: '2024-01-20',
                    type: 'client-contact',
                    relatedEntity: {
                        type: 'client',
                        id: 'client_1'
                    },
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ],
            activities: [
                {
                    id: 'activity_1',
                    type: 'placement',
                    description: 'Successfully placed Alice Smith at TechCorp Solutions',
                    userId: 'emp_1',
                    entityType: 'placement',
                    entityId: 'placement_1',
                    timestamp: new Date().toISOString(),
                    metadata: {
                        candidate: 'Alice Smith',
                        client: 'TechCorp Solutions',
                        salary: 130000
                    }
                },
                {
                    id: 'activity_2',
                    type: 'interview',
                    description: 'Scheduled interview with Bob Johnson for Senior Developer role',
                    userId: 'emp_1',
                    entityType: 'interview',
                    entityId: 'interview_1',
                    timestamp: new Date().toISOString(),
                    metadata: {
                        candidate: 'Bob Johnson',
                        job: 'Senior Full Stack Developer',
                        date: '2024-01-20'
                    }
                }
            ],
            notifications: [
                {
                    id: 'notif_1',
                    type: 'task_due',
                    title: 'Task Due Soon',
                    message: 'Follow up with Alice Smith is due tomorrow',
                    userId: 'emp_1',
                    isRead: false,
                    priority: 'high',
                    createdAt: new Date().toISOString()
                }
            ]
        };

        this.data = { ...this.data, ...demoData };
        this.saveData();
    }

    /**
     * Generic CRUD operations
     */
    create(entityType, data) {
        const id = this.generateId(entityType);
        const entity = {
            id,
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (!this.data[entityType]) {
            this.data[entityType] = [];
        }

        this.data[entityType].push(entity);
        this.saveData();
        this.logActivity('create', entityType, id, data);
        return entity;
    }

    read(entityType, id = null) {
        if (!this.data[entityType]) {
            return [];
        }

        if (id) {
            return this.data[entityType].find(item => item.id === id);
        }

        return this.data[entityType];
    }

    update(entityType, id, data) {
        if (!this.data[entityType]) {
            return null;
        }

        const index = this.data[entityType].findIndex(item => item.id === id);
        if (index === -1) {
            return null;
        }

        const oldData = { ...this.data[entityType][index] };
        this.data[entityType][index] = {
            ...this.data[entityType][index],
            ...data,
            updatedAt: new Date().toISOString()
        };

        this.saveData();
        this.logActivity('update', entityType, id, data, oldData);
        return this.data[entityType][index];
    }

    delete(entityType, id) {
        if (!this.data[entityType]) {
            return false;
        }

        const index = this.data[entityType].findIndex(item => item.id === id);
        if (index === -1) {
            return false;
        }

        const deletedItem = this.data[entityType][index];
        this.data[entityType].splice(index, 1);
        this.saveData();
        this.logActivity('delete', entityType, id, deletedItem);
        return true;
    }

    /**
     * Generate unique ID
     */
    generateId(entityType) {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9);
        return `${entityType}_${timestamp}_${random}`;
    }

    /**
     * Log activity
     */
    logActivity(action, entityType, entityId, newData, oldData = null) {
        const activity = {
            id: this.generateId('activity'),
            type: action,
            entityType,
            entityId,
            newData,
            oldData,
            timestamp: new Date().toISOString(),
            userId: this.getCurrentUserId()
        };

        this.data.activities.unshift(activity);
        
        // Keep only last 1000 activities
        if (this.data.activities.length > 1000) {
            this.data.activities = this.data.activities.slice(0, 1000);
        }

        this.saveData();
    }

    /**
     * Get current user ID
     */
    getCurrentUserId() {
        const currentUser = this.getCurrentUser();
        return currentUser ? currentUser.id : null;
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        const userData = localStorage.getItem('hrcrm_current_user');
        return userData ? JSON.parse(userData) : null;
    }

    /**
     * Set current user
     */
    setCurrentUser(user) {
        localStorage.setItem('hrcrm_current_user', JSON.stringify(user));
    }

    /**
     * Clear current user
     */
    clearCurrentUser() {
        localStorage.removeItem('hrcrm_current_user');
    }

    /**
     * Add event listener
     */
    addEventListener(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    /**
     * Remove event listener
     */
    removeEventListener(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    /**
     * Notify listeners
     */
    notifyListeners(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in event listener:', error);
                }
            });
        }
    }

    /**
     * Broadcast change to other tabs
     */
    broadcastChange() {
        const event = new CustomEvent('hrcrm-sync', {
            detail: {
                type: 'dataChanged',
                timestamp: new Date().toISOString(),
                data: this.data
            }
        });
        window.dispatchEvent(event);
    }

    /**
     * Handle storage change from other tabs
     */
    handleStorageChange(e) {
        try {
            const newData = JSON.parse(e.newValue);
            if (newData && newData.version === this.version) {
                this.data = newData;
                this.notifyListeners('dataChanged', this.data);
            }
        } catch (error) {
            console.error('Error handling storage change:', error);
        }
    }

    /**
     * Handle sync event
     */
    handleSyncEvent(detail) {
        if (detail.type === 'dataChanged') {
            this.data = detail.data;
            this.notifyListeners('dataChanged', this.data);
        }
    }

    /**
     * Process sync queue
     */
    processSyncQueue() {
        if (this.isOnline && this.syncQueue.length > 0) {
            // Process pending changes
            this.syncQueue.forEach(change => {
                this.processChange(change);
            });
            this.syncQueue = [];
        }
    }

    /**
     * Process individual change
     */
    processChange(change) {
        // Implement change processing logic
        console.log('Processing change:', change);
    }

    /**
     * Get filtered data based on user role
     */
    getFilteredData(entityType, userId = null) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            return [];
        }

        const data = this.read(entityType);
        
        if (currentUser.role === 'admin') {
            return data;
        }

        // Filter data for employees
        if (currentUser.role === 'employee') {
            const employee = this.data.employees.find(emp => emp.userId === currentUser.id);
            if (!employee) {
                return [];
            }

            switch (entityType) {
                case 'clients':
                    return data.filter(client => client.assignedEmployee === employee.id);
                case 'candidates':
                    return data.filter(candidate => candidate.assignedEmployee === employee.id);
                case 'jobs':
                    return data.filter(job => job.assignedEmployee === employee.id);
                case 'tasks':
                    return data.filter(task => task.assignedTo === employee.id);
                case 'activities':
                    return data.filter(activity => activity.userId === employee.id);
                default:
                    return data;
            }
        }

        return data;
    }

    /**
     * Search data
     */
    search(entityType, query, fields = []) {
        const data = this.getFilteredData(entityType);
        if (!query) {
            return data;
        }

        const searchTerm = query.toLowerCase();
        return data.filter(item => {
            if (fields.length === 0) {
                // Search all string fields
                return Object.values(item).some(value => 
                    typeof value === 'string' && value.toLowerCase().includes(searchTerm)
                );
            } else {
                // Search specific fields
                return fields.some(field => {
                    const value = this.getNestedValue(item, field);
                    return typeof value === 'string' && value.toLowerCase().includes(searchTerm);
                });
            }
        });
    }

    /**
     * Get nested value from object
     */
    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => current && current[key], obj);
    }

    /**
     * Get statistics
     */
    getStatistics() {
        const currentUser = this.getCurrentUser();
        const isAdmin = currentUser && currentUser.role === 'admin';

        const stats = {
            totalClients: isAdmin ? this.data.clients.length : this.getFilteredData('clients').length,
            totalCandidates: isAdmin ? this.data.candidates.length : this.getFilteredData('candidates').length,
            totalJobs: isAdmin ? this.data.jobs.length : this.getFilteredData('jobs').length,
            totalPlacements: isAdmin ? this.data.placements.length : this.getFilteredData('placements').length,
            totalTasks: isAdmin ? this.data.tasks.length : this.getFilteredData('tasks').length,
            totalRevenue: this.data.placements.reduce((sum, placement) => sum + (placement.commission || 0), 0),
            activePlacements: this.data.placements.filter(p => p.status === 'completed').length,
            pendingTasks: this.data.tasks.filter(t => t.status === 'pending').length
        };

        if (isAdmin) {
            stats.totalEmployees = this.data.employees.length;
            stats.activeEmployees = this.data.employees.filter(e => e.isActive).length;
        }

        return stats;
    }
}

// Create global instance
window.hrCRMData = new HRCRMData();

