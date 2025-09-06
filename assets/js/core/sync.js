/**
 * HR CRM System - Real-time Synchronization Module
 * Handles real-time data synchronization between portals
 */

class HRCRMSync {
    constructor() {
        this.syncInterval = 5000; // 5 seconds
        this.conflictResolution = 'last-write-wins';
        this.syncQueue = [];
        this.isSyncing = false;
        this.lastSyncTime = null;
        this.syncListeners = new Map();
        this.initializeSync();
    }

    /**
     * Initialize synchronization system
     */
    initializeSync() {
        // Listen for data changes
        window.hrCRMData.addEventListener('dataChanged', (data) => {
            this.handleDataChange(data);
        });

        // Listen for storage events from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key === 'hrcrm_data') {
                this.handleStorageSync(e);
            }
        });

        // Listen for custom sync events
        window.addEventListener('hrcrm-sync', (e) => {
            this.handleSyncEvent(e.detail);
        });

        // Start periodic sync
        this.startPeriodicSync();

        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.forceSync();
            }
        });

        // Handle online/offline status
        window.addEventListener('online', () => {
            this.processSyncQueue();
        });

        window.addEventListener('offline', () => {
            console.log('Offline mode - queuing changes');
        });
    }

    /**
     * Handle data changes
     */
    handleDataChange(data) {
        const change = {
            type: 'dataChange',
            timestamp: new Date().toISOString(),
            data: data,
            userId: window.hrCRMAuth.getCurrentUserId(),
            portal: this.getCurrentPortal()
        };

        this.addToSyncQueue(change);
        this.broadcastChange(change);
    }

    /**
     * Add change to sync queue
     */
    addToSyncQueue(change) {
        this.syncQueue.push(change);
        
        // Keep only last 100 changes
        if (this.syncQueue.length > 100) {
            this.syncQueue = this.syncQueue.slice(-100);
        }

        this.notifySyncListeners('queueUpdated', {
            queueLength: this.syncQueue.length,
            change: change
        });
    }

    /**
     * Process sync queue
     */
    processSyncQueue() {
        if (this.isSyncing || this.syncQueue.length === 0) {
            return;
        }

        this.isSyncing = true;
        
        try {
            const changes = [...this.syncQueue];
            this.syncQueue = [];

            changes.forEach(change => {
                this.processChange(change);
            });

            this.lastSyncTime = new Date().toISOString();
            this.notifySyncListeners('syncCompleted', {
                changesProcessed: changes.length,
                timestamp: this.lastSyncTime
            });

        } catch (error) {
            console.error('Error processing sync queue:', error);
            this.notifySyncListeners('syncError', { error: error.message });
        } finally {
            this.isSyncing = false;
        }
    }

    /**
     * Process individual change
     */
    processChange(change) {
        switch (change.type) {
            case 'dataChange':
                this.handleDataSync(change);
                break;
            case 'userActivity':
                this.handleUserActivitySync(change);
                break;
            case 'notification':
                this.handleNotificationSync(change);
                break;
            default:
                console.log('Unknown change type:', change.type);
        }
    }

    /**
     * Handle data synchronization
     */
    handleDataSync(change) {
        // Check for conflicts
        const conflicts = this.detectConflicts(change);
        
        if (conflicts.length > 0) {
            this.resolveConflicts(conflicts, change);
        } else {
            this.applyChange(change);
        }
    }

    /**
     * Detect conflicts
     */
    detectConflicts(change) {
        const conflicts = [];
        const currentData = window.hrCRMData.data;
        
        // Simple conflict detection based on timestamps
        // In a real app, this would be more sophisticated
        if (change.data.lastUpdated && currentData.lastUpdated) {
            const changeTime = new Date(change.data.lastUpdated).getTime();
            const currentTime = new Date(currentData.lastUpdated).getTime();
            
            if (changeTime < currentTime) {
                conflicts.push({
                    type: 'timestamp',
                    change: change,
                    current: currentData
                });
            }
        }

        return conflicts;
    }

    /**
     * Resolve conflicts
     */
    resolveConflicts(conflicts, change) {
        switch (this.conflictResolution) {
            case 'last-write-wins':
                this.resolveLastWriteWins(conflicts, change);
                break;
            case 'merge':
                this.resolveMerge(conflicts, change);
                break;
            case 'manual':
                this.requestManualResolution(conflicts, change);
                break;
            default:
                this.resolveLastWriteWins(conflicts, change);
        }
    }

    /**
     * Resolve conflicts using last-write-wins strategy
     */
    resolveLastWriteWins(conflicts, change) {
        const changeTime = new Date(change.timestamp).getTime();
        const currentTime = new Date(window.hrCRMData.data.lastUpdated).getTime();
        
        if (changeTime > currentTime) {
            this.applyChange(change);
        } else {
            console.log('Conflict resolved: keeping current data');
        }
    }

    /**
     * Resolve conflicts using merge strategy
     */
    resolveMerge(conflicts, change) {
        // Simple merge - in real app, this would be more sophisticated
        const mergedData = { ...window.hrCRMData.data, ...change.data };
        mergedData.lastUpdated = new Date().toISOString();
        mergedData.conflicts = conflicts;
        
        window.hrCRMData.data = mergedData;
        window.hrCRMData.saveData();
    }

    /**
     * Request manual conflict resolution
     */
    requestManualResolution(conflicts, change) {
        this.showConflictResolutionDialog(conflicts, change);
    }

    /**
     * Show conflict resolution dialog
     */
    showConflictResolutionDialog(conflicts, change) {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Data Conflict Detected</h5>
                    </div>
                    <div class="modal-body">
                        <p>A data conflict has been detected. Please choose how to resolve it:</p>
                        <div class="conflict-details">
                            <h6>Change from ${change.portal}:</h6>
                            <pre>${JSON.stringify(change.data, null, 2)}</pre>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Keep Current</button>
                        <button type="button" class="btn btn-primary" id="acceptChange">Accept Change</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();

        // Handle resolution
        modal.querySelector('#acceptChange').addEventListener('click', () => {
            this.applyChange(change);
            bsModal.hide();
        });

        modal.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modal);
        });
    }

    /**
     * Apply change to data
     */
    applyChange(change) {
        try {
            window.hrCRMData.data = change.data;
            window.hrCRMData.saveData();
            
            this.notifySyncListeners('changeApplied', {
                change: change,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error applying change:', error);
            this.notifySyncListeners('changeError', { error: error.message });
        }
    }

    /**
     * Handle user activity synchronization
     */
    handleUserActivitySync(change) {
        // Update user activity in real-time
        this.notifySyncListeners('userActivity', change);
    }

    /**
     * Handle notification synchronization
     */
    handleNotificationSync(change) {
        // Show notification in real-time
        this.showNotification(change.data);
    }

    /**
     * Show notification
     */
    showNotification(notification) {
        const alert = document.createElement('div');
        alert.className = `alert alert-${notification.type || 'info'} alert-dismissible fade show position-fixed`;
        alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alert.innerHTML = `
            <i class="fas fa-${notification.icon || 'info-circle'} me-2"></i>
            ${notification.message}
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
     * Broadcast change to other tabs
     */
    broadcastChange(change) {
        const event = new CustomEvent('hrcrm-sync', {
            detail: change
        });
        window.dispatchEvent(event);
    }

    /**
     * Handle storage sync from other tabs
     */
    handleStorageSync(e) {
        try {
            const newData = JSON.parse(e.newValue);
            if (newData && newData.version === window.hrCRMData.version) {
                // Check if this is a newer version
                const currentTime = new Date(window.hrCRMData.data.lastUpdated).getTime();
                const newTime = new Date(newData.lastUpdated).getTime();
                
                if (newTime > currentTime) {
                    window.hrCRMData.data = newData;
                    this.notifySyncListeners('dataSynced', {
                        source: 'storage',
                        timestamp: new Date().toISOString()
                    });
                }
            }
        } catch (error) {
            console.error('Error handling storage sync:', error);
        }
    }

    /**
     * Handle sync event
     */
    handleSyncEvent(detail) {
        switch (detail.type) {
            case 'dataChange':
                this.handleDataSync(detail);
                break;
            case 'userActivity':
                this.handleUserActivitySync(detail);
                break;
            case 'notification':
                this.handleNotificationSync(detail);
                break;
        }
    }

    /**
     * Start periodic sync
     */
    startPeriodicSync() {
        setInterval(() => {
            this.processSyncQueue();
        }, this.syncInterval);
    }

    /**
     * Force immediate sync
     */
    forceSync() {
        this.processSyncQueue();
    }

    /**
     * Get current portal
     */
    getCurrentPortal() {
        const path = window.location.pathname;
        if (path.includes('/admin/')) {
            return 'admin';
        } else if (path.includes('/employee/')) {
            return 'employee';
        }
        return 'login';
    }

    /**
     * Add sync listener
     */
    addSyncListener(event, callback) {
        if (!this.syncListeners.has(event)) {
            this.syncListeners.set(event, []);
        }
        this.syncListeners.get(event).push(callback);
    }

    /**
     * Remove sync listener
     */
    removeSyncListener(event, callback) {
        if (this.syncListeners.has(event)) {
            const callbacks = this.syncListeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    /**
     * Notify sync listeners
     */
    notifySyncListeners(event, data) {
        if (this.syncListeners.has(event)) {
            this.syncListeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in sync listener:', error);
                }
            });
        }
    }

    /**
     * Send user activity
     */
    sendUserActivity(activity) {
        const change = {
            type: 'userActivity',
            timestamp: new Date().toISOString(),
            data: activity,
            userId: window.hrCRMAuth.getCurrentUserId(),
            portal: this.getCurrentPortal()
        };

        this.broadcastChange(change);
    }

    /**
     * Send notification
     */
    sendNotification(notification) {
        const change = {
            type: 'notification',
            timestamp: new Date().toISOString(),
            data: notification,
            userId: window.hrCRMAuth.getCurrentUserId(),
            portal: this.getCurrentPortal()
        };

        this.broadcastChange(change);
    }

    /**
     * Get sync status
     */
    getSyncStatus() {
        return {
            isSyncing: this.isSyncing,
            queueLength: this.syncQueue.length,
            lastSyncTime: this.lastSyncTime,
            currentPortal: this.getCurrentPortal(),
            isOnline: navigator.onLine
        };
    }

    /**
     * Set conflict resolution strategy
     */
    setConflictResolution(strategy) {
        this.conflictResolution = strategy;
    }

    /**
     * Get sync statistics
     */
    getSyncStatistics() {
        return {
            totalChanges: this.syncQueue.length,
            lastSyncTime: this.lastSyncTime,
            isOnline: navigator.onLine,
            currentPortal: this.getCurrentPortal(),
            conflictResolution: this.conflictResolution
        };
    }
}

// Create global instance
window.hrCRMSync = new HRCRMSync();

