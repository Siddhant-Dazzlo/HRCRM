/**
 * HR CRM System - Authentication Module
 * Handles user authentication, authorization, and session management
 */

class HRCRMAuth {
    constructor() {
        this.currentUser = null;
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.sessionTimer = null;
        this.initializeAuth();
    }

    /**
     * Initialize authentication system
     */
    initializeAuth() {
        // Check for existing session
        this.checkExistingSession();
        
        // Set up session timeout
        this.setupSessionTimeout();
        
        // Listen for storage changes
        window.addEventListener('storage', (e) => {
            if (e.key === 'hrcrm_current_user') {
                this.handleSessionChange(e);
            }
        });
    }

    /**
     * Check for existing session
     */
    checkExistingSession() {
        const userData = localStorage.getItem('hrcrm_current_user');
        const sessionData = localStorage.getItem('hrcrm_session');
        
        if (userData && sessionData) {
            try {
                const user = JSON.parse(userData);
                const session = JSON.parse(sessionData);
                
                // Check if session is still valid
                if (this.isSessionValid(session)) {
                    this.currentUser = user;
                    this.updateSession();
                    this.redirectToPortal();
                } else {
                    this.logout();
                }
            } catch (error) {
                console.error('Error parsing session data:', error);
                this.logout();
            }
        }
    }

    /**
     * Check if session is valid
     */
    isSessionValid(session) {
        const now = new Date().getTime();
        const lastActivity = new Date(session.lastActivity).getTime();
        return (now - lastActivity) < this.sessionTimeout;
    }

    /**
     * Setup session timeout
     */
    setupSessionTimeout() {
        // Clear existing timer
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
        }

        // Set new timer
        this.sessionTimer = setTimeout(() => {
            this.handleSessionTimeout();
        }, this.sessionTimeout);

        // Reset timer on user activity
        document.addEventListener('click', () => this.updateSession());
        document.addEventListener('keypress', () => this.updateSession());
        document.addEventListener('scroll', () => this.updateSession());
    }

    /**
     * Update session activity
     */
    updateSession() {
        if (this.currentUser) {
            const session = {
                userId: this.currentUser.id,
                lastActivity: new Date().toISOString(),
                expiresAt: new Date(Date.now() + this.sessionTimeout).toISOString()
            };
            
            localStorage.setItem('hrcrm_session', JSON.stringify(session));
            this.setupSessionTimeout();
        }
    }

    /**
     * Handle session timeout
     */
    handleSessionTimeout() {
        this.logout();
        this.showSessionTimeoutMessage();
    }

    /**
     * Show session timeout message
     */
    showSessionTimeoutMessage() {
        const alert = document.createElement('div');
        alert.className = 'alert alert-warning alert-dismissible fade show position-fixed';
        alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alert.innerHTML = `
            <i class="fas fa-clock me-2"></i>
            Your session has expired. Please log in again.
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
     * Handle session change from other tabs
     */
    handleSessionChange(e) {
        if (e.newValue === null) {
            // Session was cleared in another tab
            this.currentUser = null;
            this.redirectToLogin();
        } else {
            // Session was updated in another tab
            try {
                const user = JSON.parse(e.newValue);
                this.currentUser = user;
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
    }

    /**
     * Login user
     */
    async login(email, password, rememberMe = false) {
        try {
            // Validate input
            if (!email || !password) {
                throw new Error('Email and password are required');
            }

            // Find user in data
            const users = window.hrCRMData.read('users');
            const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.isActive);

            if (!user) {
                throw new Error('Invalid email or password');
            }

            // Check password (in real app, this would be hashed)
            if (user.password !== password) {
                throw new Error('Invalid email or password');
            }

            // Update last login
            window.hrCRMData.update('users', user.id, {
                lastLogin: new Date().toISOString()
            });

            // Set current user
            this.currentUser = user;
            window.hrCRMData.setCurrentUser(user);

            // Create session
            this.updateSession();

            // Log activity
            window.hrCRMData.logActivity('login', 'user', user.id, {
                email: user.email,
                timestamp: new Date().toISOString()
            });

            // Redirect to appropriate portal
            this.redirectToPortal();

            return { success: true, user };

        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Logout user
     */
    logout() {
        if (this.currentUser) {
            // Log activity
            window.hrCRMData.logActivity('logout', 'user', this.currentUser.id, {
                email: this.currentUser.email,
                timestamp: new Date().toISOString()
            });
        }

        // Clear session data
        this.currentUser = null;
        window.hrCRMData.clearCurrentUser();
        localStorage.removeItem('hrcrm_session');
        
        // Clear session timer
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
            this.sessionTimer = null;
        }

        // Redirect to login
        this.redirectToLogin();
    }

    /**
     * Redirect to appropriate portal
     */
    redirectToPortal() {
        if (!this.currentUser) {
            this.redirectToLogin();
            return;
        }

        const currentPath = window.location.pathname;
        
        if (this.currentUser.role === 'admin') {
            if (!currentPath.includes('/admin/')) {
                window.location.href = './admin/index.html';
            }
        } else if (this.currentUser.role === 'employee') {
            if (!currentPath.includes('/employee/')) {
                window.location.href = './employee/index.html';
            }
        } else {
            this.redirectToLogin();
        }
    }

    /**
     * Redirect to login page
     */
    redirectToLogin() {
        const currentPath = window.location.pathname;
        if (!currentPath.includes('index.html') && currentPath !== '/') {
            window.location.href = './index.html';
        }
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.currentUser !== null;
    }

    /**
     * Check if user has specific role
     */
    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }

    /**
     * Check if user is admin
     */
    isAdmin() {
        return this.hasRole('admin');
    }

    /**
     * Check if user is employee
     */
    isEmployee() {
        return this.hasRole('employee');
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Get current user ID
     */
    getCurrentUserId() {
        return this.currentUser ? this.currentUser.id : null;
    }

    /**
     * Get current employee data
     */
    getCurrentEmployee() {
        if (!this.currentUser || this.currentUser.role !== 'employee') {
            return null;
        }

        const employees = window.hrCRMData.read('employees');
        return employees.find(emp => emp.userId === this.currentUser.id);
    }

    /**
     * Check if user can access resource
     */
    canAccess(resource, action = 'read') {
        if (!this.currentUser) {
            return false;
        }

        // Admin can access everything
        if (this.isAdmin()) {
            return true;
        }

        // Employee permissions
        if (this.isEmployee()) {
            const employee = this.getCurrentEmployee();
            if (!employee) {
                return false;
            }

            switch (resource) {
                case 'clients':
                case 'candidates':
                case 'jobs':
                case 'tasks':
                    return action === 'read' || action === 'create' || action === 'update';
                case 'employees':
                case 'users':
                case 'settings':
                    return false; // Employees cannot access these
                case 'reports':
                    return action === 'read'; // Employees can only read their own reports
                default:
                    return true;
            }
        }

        return false;
    }

    /**
     * Check if user can access specific entity
     */
    canAccessEntity(entityType, entityId, action = 'read') {
        if (!this.currentUser) {
            return false;
        }

        // Admin can access everything
        if (this.isAdmin()) {
            return true;
        }

        // Employee permissions
        if (this.isEmployee()) {
            const employee = this.getCurrentEmployee();
            if (!employee) {
                return false;
            }

            const entity = window.hrCRMData.read(entityType, entityId);
            if (!entity) {
                return false;
            }

            switch (entityType) {
                case 'clients':
                    return entity.assignedEmployee === employee.id;
                case 'candidates':
                    return entity.assignedEmployee === employee.id;
                case 'jobs':
                    return entity.assignedEmployee === employee.id;
                case 'tasks':
                    return entity.assignedTo === employee.id;
                case 'activities':
                    return entity.userId === employee.id;
                default:
                    return false;
            }
        }

        return false;
    }

    /**
     * Require authentication
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            this.redirectToLogin();
            return false;
        }
        return true;
    }

    /**
     * Require specific role
     */
    requireRole(role) {
        if (!this.requireAuth()) {
            return false;
        }

        if (!this.hasRole(role)) {
            this.showAccessDeniedMessage();
            return false;
        }

        return true;
    }

    /**
     * Show access denied message
     */
    showAccessDeniedMessage() {
        const alert = document.createElement('div');
        alert.className = 'alert alert-danger alert-dismissible fade show position-fixed';
        alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alert.innerHTML = `
            <i class="fas fa-ban me-2"></i>
            Access denied. You don't have permission to access this resource.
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
     * Get user permissions
     */
    getUserPermissions() {
        if (!this.currentUser) {
            return [];
        }

        const permissions = [];

        if (this.isAdmin()) {
            permissions.push(
                'users:read', 'users:create', 'users:update', 'users:delete',
                'employees:read', 'employees:create', 'employees:update', 'employees:delete',
                'clients:read', 'clients:create', 'clients:update', 'clients:delete',
                'candidates:read', 'candidates:create', 'candidates:update', 'candidates:delete',
                'jobs:read', 'jobs:create', 'jobs:update', 'jobs:delete',
                'tasks:read', 'tasks:create', 'tasks:update', 'tasks:delete',
                'reports:read', 'reports:create', 'reports:export',
                'settings:read', 'settings:update'
            );
        } else if (this.isEmployee()) {
            permissions.push(
                'clients:read', 'clients:create', 'clients:update',
                'candidates:read', 'candidates:create', 'candidates:update',
                'jobs:read', 'jobs:create', 'jobs:update',
                'tasks:read', 'tasks:create', 'tasks:update',
                'reports:read'
            );
        }

        return permissions;
    }

    /**
     * Check if user has specific permission
     */
    hasPermission(permission) {
        const permissions = this.getUserPermissions();
        return permissions.includes(permission);
    }

    /**
     * Update user profile
     */
    async updateProfile(userData) {
        if (!this.currentUser) {
            throw new Error('User not authenticated');
        }

        try {
            const updatedUser = window.hrCRMData.update('users', this.currentUser.id, userData);
            if (updatedUser) {
                this.currentUser = updatedUser;
                window.hrCRMData.setCurrentUser(updatedUser);
                return { success: true, user: updatedUser };
            } else {
                throw new Error('Failed to update user');
            }
        } catch (error) {
            console.error('Profile update error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Change password
     */
    async changePassword(currentPassword, newPassword) {
        if (!this.currentUser) {
            throw new Error('User not authenticated');
        }

        try {
            // Verify current password
            if (this.currentUser.password !== currentPassword) {
                throw new Error('Current password is incorrect');
            }

            // Update password
            const updatedUser = window.hrCRMData.update('users', this.currentUser.id, {
                password: newPassword
            });

            if (updatedUser) {
                this.currentUser = updatedUser;
                window.hrCRMData.setCurrentUser(updatedUser);
                return { success: true };
            } else {
                throw new Error('Failed to update password');
            }
        } catch (error) {
            console.error('Password change error:', error);
            return { success: false, error: error.message };
        }
    }
}

// Create global instance
window.hrCRMAuth = new HRCRMAuth();
