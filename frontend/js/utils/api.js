// API utility functions for communicating with the backend
const API_BASE_URL = 'http://localhost:5500/api'; // Update with your backend URL

class API {
    static async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = localStorage.getItem('streakify-token');
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            ...options
        };
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }
            
            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }
    
    // User endpoints
    static async login(email, password) {
        return this.request('/users/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }
    
    static async signup(name, email, password) {
        return this.request('/users/signup', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });
    }
    
    static async getUserProfile() {
        return this.request('/users/profile');
    }
    
    // Habit endpoints
    static async getHabits() {
        return this.request('/habits');
    }
    
    static async createHabit(habitData) {
        return this.request('/habits', {
            method: 'POST',
            body: JSON.stringify(habitData)
        });
    }
    
    static async updateHabit(habitId, updates) {
        return this.request(`/habits/${habitId}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    }
    
    static async completeHabit(habitId) {
        return this.request(`/habits/${habitId}/complete`, {
            method: 'POST'
        });
    }
    
    static async deleteHabit(habitId) {
        return this.request(`/habits/${habitId}`, {
            method: 'DELETE'
        });
    }
    
    // Friend endpoints
    static async getFriends() {
        return this.request('/friends');
    }
    
    static async sendFriendRequest(email) {
        return this.request('/friends/request', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
    }
    
    static async acceptFriendRequest(requestId) {
        return this.request(`/friends/accept/${requestId}`, {
            method: 'POST'
        });
    }
    
    static async rejectFriendRequest(requestId) {
        return this.request(`/friends/reject/${requestId}`, {
            method: 'POST'
        });
    }
    
    // Leaderboard endpoints
    static async getLeaderboard() {
        return this.request('/leaderboard');
    }
}