// Authentication functions
let users = JSON.parse(localStorage.getItem('streakify-users')) || [];
let currentUser = JSON.parse(localStorage.getItem('streakify-current-user')) || null;

function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem('streakify-current-user', JSON.stringify(currentUser));
        showApp();
        showToast('Welcome back!');
    } else {
        showToast('Invalid credentials', 'error');
    }
}

function handleSignup() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    if (users.find(u => u.email === email)) {
        showToast('Email already registered', 'error');
        return;
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        habits: [],
        friends: [],
        totalPoints: 0,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    currentUser = newUser;
    localStorage.setItem('streakify-users', JSON.stringify(users));
    localStorage.setItem('streakify-current-user', JSON.stringify(currentUser));
    
    showApp();
    showToast('Account created successfully!');
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('streakify-current-user');
    showAuth();
    showToast('Logged out successfully');
}

function showAuth() {
    document.getElementById('auth-screen').classList.add('active');
    document.getElementById('app-screens').classList.remove('active');
}

function showApp() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('app-screens').classList.add('active');
    
    // Update user info
    document.getElementById('user-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('welcome-message').textContent = `Welcome back, ${currentUser.name}!`;
    
    // Load data
    updateStats();
    renderHabits();
    renderFriendRequests();
    renderFriends();
    renderLeaderboard();
}