document.addEventListener('DOMContentLoaded', function() {
    // Form elements
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const successModal = document.getElementById('success-modal');
    
    // Login form handler
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me').checked;
        
        if (!validateEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }
        
        if (password.length < 6) {
            showError('Password must be at least 6 characters');
            return;
        }
        
        // Show loading state
        const submitBtn = loginForm.querySelector('.auth-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
        submitBtn.disabled = true;
        
        try {
            // Simulate API call
            await simulateLogin(email, password, rememberMe);
            
            // Show success and redirect
            showSuccessModal('Welcome Back!', 'You have been successfully signed in.');
            
        } catch (error) {
            showError(error.message);
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Signup form handler
    signupForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('signup-firstname').value;
        const lastName = document.getElementById('signup-lastname').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const agreeTerms = document.getElementById('agree-terms').checked;
        
        // Validation
        if (!firstName.trim() || !lastName.trim()) {
            showError('Please enter your full name');
            return;
        }
        
        if (!validateEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }
        
        if (password.length < 8) {
            showError('Password must be at least 8 characters');
            return;
        }
        
        if (password !== confirmPassword) {
            showError('Passwords do not match');
            return;
        }
        
        if (!agreeTerms) {
            showError('Please agree to the Terms of Service and Privacy Policy');
            return;
        }
        
        // Show loading state
        const submitBtn = signupForm.querySelector('.auth-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
        submitBtn.disabled = true;
        
        try {
            // Simulate API call
            await simulateSignup(firstName, lastName, email, password);
            
            // Show success and redirect
            showSuccessModal('Account Created!', 'Welcome to Truth Guard! Your account has been created successfully.');
            
        } catch (error) {
            showError(error.message);
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Social auth handlers
    document.querySelectorAll('.social-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const provider = this.classList.contains('google') ? 'Google' : 'GitHub';
            showError(`${provider} authentication will be available soon!`);
        });
    });
});

function switchToSignup() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
    
    // Add animation
    const signupForm = document.getElementById('signup-form');
    signupForm.style.animation = 'slideUp 0.4s ease';
}

function switchToLogin() {
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
    
    // Add animation
    const loginForm = document.getElementById('login-form');
    loginForm.style.animation = 'slideUp 0.4s ease';
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(message) {
    // Create or update error message
    let errorDiv = document.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            background: #ffebee;
            color: #c62828;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 20px;
            border-left: 4px solid #f44336;
            font-size: 14px;
            animation: slideUp 0.3s ease;
        `;
        
        // Insert at the top of the visible form
        const visibleForm = document.querySelector('.auth-form:not(.hidden)');
        const firstInput = visibleForm.querySelector('.input-group');
        visibleForm.insertBefore(errorDiv, firstInput);
    }
    
    errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle" style="margin-right: 8px;"></i>${message}`;
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv && errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

function showSuccessModal(title, message) {
    const modal = document.getElementById('success-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modal.style.display = 'flex';
}

function redirectToHome() {
    // Store login state
    localStorage.setItem('truthguard_logged_in', 'true');
    localStorage.setItem('truthguard_login_time', Date.now().toString());
    
    // Redirect to main app
    window.location.href = '/';
}

async function simulateLogin(email, password, rememberMe) {
    const response = await fetch('/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Login failed');
    }
    
    // Store user data
    const userData = {
        email: email,
        name: email.split('@')[0],
        loginTime: Date.now(),
        rememberMe: rememberMe
    };
    
    localStorage.setItem('truthguard_user', JSON.stringify(userData));
}

async function simulateSignup(firstName, lastName, email, password) {
    const response = await fetch('/signup', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            firstName: firstName,
            lastName: lastName,
            email: email,
            password: password
        })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
    }
    
    // Store user data
    const userData = {
        email: email,
        name: `${firstName} ${lastName}`,
        firstName: firstName,
        lastName: lastName,
        signupTime: Date.now()
    };
    
    localStorage.setItem('truthguard_user', JSON.stringify(userData));
}

// Check if user is already logged in
function checkLoginStatus() {
    const loggedIn = localStorage.getItem('truthguard_logged_in');
    const loginTime = localStorage.getItem('truthguard_login_time');
    
    if (loggedIn && loginTime) {
        const timeDiff = Date.now() - parseInt(loginTime);
        const hoursDiff = timeDiff / (1000 * 60 * 60);
        
        // Auto logout after 24 hours
        if (hoursDiff > 24) {
            localStorage.removeItem('truthguard_logged_in');
            localStorage.removeItem('truthguard_login_time');
            localStorage.removeItem('truthguard_user');
        } else {
            // User is still logged in, redirect to home
            window.location.href = '/';
        }
    }
}

// Check login status on page load
// checkLoginStatus();