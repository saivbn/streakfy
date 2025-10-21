// Main application controller
let users = JSON.parse(localStorage.getItem('streakify-users')) || [];
let currentUser = JSON.parse(localStorage.getItem('streakify-current-user')) || null;
let habits = JSON.parse(localStorage.getItem('streakify-habits')) || [];
let friendRequests = JSON.parse(localStorage.getItem('streakify-friend-requests')) || [];

// DOM Elements
const authScreen = document.getElementById('auth-screen');
const appScreens = document.getElementById('app-screens');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authTabs = document.querySelectorAll('.auth-tab');
const loginSubmit = document.getElementById('login-submit');
const signupSubmit = document.getElementById('signup-submit');
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const welcomeMessage = document.getElementById('welcome-message');
const logoutBtn = document.getElementById('logout-btn');
const navTabs = document.querySelectorAll('.nav-tab');
const screens = document.querySelectorAll('.screen');
const addHabitBtn = document.getElementById('add-habit-btn');
const habitsList = document.getElementById('habits-list');
const addHabitModal = document.getElementById('add-habit-modal');
const saveNewHabit = document.getElementById('save-new-habit');
const cancelHabit = document.getElementById('cancel-habit');
const friendRequestsList = document.getElementById('friend-requests');
const friendsList = document.getElementById('friends-list');
const sendFriendRequest = document.getElementById('send-friend-request');
const leaderboardList = document.getElementById('leaderboard-list');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Daily motivational quotes
const dailyQuotes = [
    "The secret of getting ahead is getting started.",
    "Small daily improvements are the key to staggering long-term results.",
    "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    "The journey of a thousand miles begins with one step.",
    "Success is the sum of small efforts, repeated day in and day out.",
    "Quality is not an act, it is a habit.",
    "Good habits are worth being fanatical about.",
    "Motivation is what gets you started. Habit is what keeps you going."
];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    if (currentUser) {
        showApp();
    }

    setupEventListeners();
    
    // Set daily quote
    const quoteElement = document.getElementById('daily-quote');
    if (quoteElement) {
        const randomQuote = dailyQuotes[Math.floor(Math.random() * dailyQuotes.length)];
        quoteElement.textContent = `"${randomQuote}"`;
    }
});

function setupEventListeners() {
    // Auth tabs
    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const formId = this.getAttribute('data-form');
            authTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            loginForm.classList.remove('active');
            signupForm.classList.remove('active');
            document.getElementById(`${formId}-form`).classList.add('active');
        });
    });

    // Login
    loginSubmit.addEventListener('click', handleLogin);
    signupSubmit.addEventListener('click', handleSignup);
    logoutBtn.addEventListener('click', handleLogout);

    // Navigation
    navTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const screenId = this.getAttribute('data-screen');
            switchScreen(screenId);
            
            navTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Habits
    addHabitBtn.addEventListener('click', () => addHabitModal.style.display = 'flex');
    cancelHabit.addEventListener('click', () => addHabitModal.style.display = 'none');
    saveNewHabit.addEventListener('click', Dashboard.handleAddHabit);

    // Friends
    sendFriendRequest.addEventListener('click', Friends.handleSendFriendRequest);
    
    // Initialize chat
    Friends.initChat();
}

function switchScreen(screenId) {
    screens.forEach(screen => {
        if (screen.id !== 'auth-screen' && screen.id !== 'app-screens') {
            screen.classList.remove('active');
        }
    });
    document.getElementById(screenId).classList.add('active');
    
    // Refresh data when switching to certain screens
    if (screenId === 'stats') {
        Stats.calculateStats();
        Stats.renderHeatmap();
        Stats.renderProgressChart();
    } else if (screenId === 'badges') {
        Badges.renderBadges();
    } else if (screenId === 'friends') {
        Friends.renderChat();
    }
}

function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    toast.style.background = type === 'error' ? 'var(--danger)' : 'var(--success)';
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function saveUserData() {
    // Update current user in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }
    
    localStorage.setItem('streakify-users', JSON.stringify(users));
    localStorage.setItem('streakify-current-user', JSON.stringify(currentUser));
}