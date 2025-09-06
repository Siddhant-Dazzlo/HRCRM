/**
 * HR CRM System - Login Page
 * Handles user authentication and login functionality
 */

// Initialize login page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Login page loaded');
    
    // Check if user is already logged in
    if (window.hrCRMAuth && window.hrCRMAuth.isAuthenticated()) {
        console.log('User already authenticated, redirecting...');
        window.hrCRMAuth.redirectToPortal();
        return;
    }
    
    // Initialize login form
    initializeLoginForm();
    
    // Set up demo login buttons
    setupDemoLoginButtons();
});

/**
 * Initialize login form
 */
function initializeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
    
    // Clear error messages on input
    const inputs = loginForm.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            hideMessages();
        });
    });
}

/**
 * Handle login form submission
 */
async function handleLogin() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate inputs
    if (!email || !password) {
        showError('Please enter both email and password.');
        return;
    }
    
    // Show loading state
    const submitBtn = document.querySelector('#loginForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
    submitBtn.disabled = true;
    
    try {
        // Attempt login
        const result = await window.hrCRMAuth.login(email, password, rememberMe);
        
        if (result.success) {
            showSuccess('Login successful! Redirecting...');
            
            // Redirect after a short delay
            setTimeout(() => {
                window.hrCRMAuth.redirectToPortal();
            }, 1000);
        } else {
            showError(result.error || 'Login failed. Please check your credentials.');
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('An error occurred during login. Please try again.');
    } finally {
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

/**
 * Set up demo login buttons
 */
function setupDemoLoginButtons() {
    // Add demo login functionality to the demo credentials section
    const demoCredentials = document.querySelector('.demo-credentials');
    if (!demoCredentials) return;
    
    // Add click handlers to demo credentials
    const adminCreds = demoCredentials.querySelector('p:first-of-type');
    const employeeCreds = demoCredentials.querySelector('p:last-of-type');
    
    if (adminCreds) {
        adminCreds.style.cursor = 'pointer';
        adminCreds.style.color = '#4e73df';
        adminCreds.title = 'Click to login as admin';
        adminCreds.addEventListener('click', function() {
            fillLoginForm('admin@hrcrm.com', 'admin123');
        });
    }
    
    if (employeeCreds) {
        employeeCreds.style.cursor = 'pointer';
        employeeCreds.style.color = '#4e73df';
        employeeCreds.title = 'Click to login as employee';
        employeeCreds.addEventListener('click', function() {
            fillLoginForm('employee@hrcrm.com', 'emp123');
        });
    }
}

/**
 * Fill login form with demo credentials
 */
function fillLoginForm(email, password) {
    document.getElementById('email').value = email;
    document.getElementById('password').value = password;
    document.getElementById('rememberMe').checked = true;
    
    // Trigger login
    handleLogin();
}

/**
 * Show error message
 */
function showError(message) {
    hideMessages();
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }
}

/**
 * Show success message
 */
function showSuccess(message) {
    hideMessages();
    const successDiv = document.getElementById('successMessage');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
    }
}

/**
 * Hide all messages
 */
function hideMessages() {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    
    if (errorDiv) errorDiv.style.display = 'none';
    if (successDiv) successDiv.style.display = 'none';
}

/**
 * Handle keyboard shortcuts
 */
document.addEventListener('keydown', function(e) {
    // Enter key on password field
    if (e.key === 'Enter' && e.target.id === 'password') {
        handleLogin();
    }
    
    // Escape key to clear form
    if (e.key === 'Escape') {
        document.getElementById('loginForm').reset();
        hideMessages();
    }
});

/**
 * Auto-focus email field
 */
window.addEventListener('load', function() {
    const emailField = document.getElementById('email');
    if (emailField) {
        emailField.focus();
    }
});

/**
 * Handle forgot password (placeholder)
 */
function handleForgotPassword() {
    showError('Forgot password functionality not implemented yet. Please contact your administrator.');
}

/**
 * Handle create account (placeholder)
 */
function handleCreateAccount() {
    showError('Account creation is disabled. Please contact your administrator for access.');
}

/**
 * Check if data is initialized
 */
function checkDataInitialization() {
    if (!window.hrCRMData) {
        console.error('HR CRM Data not loaded');
        showError('System initialization failed. Please refresh the page.');
        return false;
    }
    
    if (!window.hrCRMAuth) {
        console.error('HR CRM Auth not loaded');
        showError('Authentication system not loaded. Please refresh the page.');
        return false;
    }
    
    return true;
}

// Check data initialization on load
if (!checkDataInitialization()) {
    // Try to reload after a delay
    setTimeout(() => {
        if (checkDataInitialization()) {
            console.log('Data loaded after retry');
        } else {
            console.error('Failed to load required modules');
        }
    }, 1000);
}