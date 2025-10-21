// Friends and leaderboard functionality with chat
class Friends {
    static messages = JSON.parse(localStorage.getItem('streakify-messages')) || [];

    static handleSendFriendRequest() {
        const friendEmail = document.getElementById('friend-email').value;
        
        if (!friendEmail) {
            App.showToast('Please enter friend\'s email', 'error');
            return;
        }

        const friend = users.find(u => u.email === friendEmail);
        if (!friend) {
            App.showToast('User not found', 'error');
            return;
        }

        if (friend.id === currentUser.id) {
            App.showToast('Cannot add yourself', 'error');
            return;
        }

        if (currentUser.friends.includes(friend.id)) {
            App.showToast('Already friends', 'error');
            return;
        }

        // Check if request already exists
        const existingRequest = friendRequests.find(req => 
            req.from === currentUser.id && req.to === friend.id && req.status === 'pending'
        );

        if (existingRequest) {
            App.showToast('Friend request already sent', 'error');
            return;
        }

        // Create friend request
        const newRequest = {
            id: Date.now().toString(),
            from: currentUser.id,
            to: friend.id,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        friendRequests.push(newRequest);
        localStorage.setItem('streakify-friend-requests', JSON.stringify(friendRequests));
        
        document.getElementById('friend-email').value = '';
        App.showToast('Friend request sent!');
        
        // Check for badges
        Badges.checkAndAwardBadges();
    }

    static renderFriendRequests() {
        const requests = friendRequests.filter(req => 
            req.to === currentUser.id && req.status === 'pending'
        );

        if (requests.length === 0) {
            friendRequestsList.innerHTML = `
                <div style="text-align: center; padding: 20px; color: var(--gray-dark);">
                    No pending friend requests
                </div>
            `;
            return;
        }

        friendRequestsList.innerHTML = requests.map(request => {
            const fromUser = users.find(u => u.id === request.from);
            return `
                <div class="friend-request-card">
                    <div>
                        <strong>${fromUser.name}</strong>
                        <p>${fromUser.email}</p>
                    </div>
                    <div class="friend-actions">
                        <button class="btn btn-success" onclick="Friends.acceptFriendRequest('${request.id}')" style="width: auto; padding: 8px 12px;">
                            Accept
                        </button>
                        <button class="btn btn-danger" onclick="Friends.rejectFriendRequest('${request.id}')" style="width: auto; padding: 8px 12px;">
                            Reject
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    static acceptFriendRequest(requestId) {
        const request = friendRequests.find(req => req.id === requestId);
        request.status = 'accepted';
        
        // Add to friends list (both ways)
        currentUser.friends.push(request.from);
        const fromUser = users.find(u => u.id === request.from);
        fromUser.friends.push(currentUser.id);
        
        saveUserData();
        localStorage.setItem('streakify-friend-requests', JSON.stringify(friendRequests));
        
        Friends.renderFriendRequests();
        Friends.renderFriends();
        App.showToast('Friend request accepted!');
        
        // Check for badges
        Badges.checkAndAwardBadges();
    }

    static rejectFriendRequest(requestId) {
        const request = friendRequests.find(req => req.id === requestId);
        request.status = 'rejected';
        
        localStorage.setItem('streakify-friend-requests', JSON.stringify(friendRequests));
        Friends.renderFriendRequests();
        App.showToast('Friend request rejected');
    }

    static renderFriends() {
        if (currentUser.friends.length === 0) {
            friendsList.innerHTML = `
                <div style="text-align: center; padding: 20px; color: var(--gray-dark);">
                    No friends yet. Send some friend requests!
                </div>
            `;
            return;
        }

        friendsList.innerHTML = currentUser.friends.map(friendId => {
            const friend = users.find(u => u.id === friendId);
            const maxStreak = Math.max(...friend.habits.map(h => h.streak), 0);
            
            return `
                <div class="friend-request-card">
                    <div>
                        <strong>${friend.name}</strong>
                        <p>${maxStreak} day streak • ${friend.totalPoints} points</p>
                    </div>
                    <button class="btn" onclick="Friends.startChat('${friend.id}')" style="width: auto; padding: 8px 12px;">
                        <i class="fas fa-comment"></i> Chat
                    </button>
                </div>
            `;
        }).join('');
    }

    static renderLeaderboard() {
        // Sort users by total points
        const sortedUsers = [...users].sort((a, b) => b.totalPoints - a.totalPoints);
        
        leaderboardList.innerHTML = sortedUsers.slice(0, 10).map((user, index) => {
            const maxStreak = Math.max(...user.habits.map(h => h.streak), 0);
            
            return `
                <div class="friend-request-card">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <span style="font-weight: bold; color: var(--primary);">#${index + 1}</span>
                        <div class="user-avatar" style="width: 30px; height: 30px; font-size: 12px;">
                            ${user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>${user.name}</strong>
                            <p>${maxStreak} day streak • ${user.totalPoints} points</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    static initChat() {
        document.getElementById('send-message').addEventListener('click', this.sendMessage);
        document.getElementById('chat-message').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        
        this.renderChat();
    }

    static startChat(friendId) {
        // For simplicity, we'll just show all messages
        // In a real app, you'd filter by conversation
        this.renderChat();
        document.getElementById('chat-message').focus();
    }

    static sendMessage() {
        const messageInput = document.getElementById('chat-message');
        const messageText = messageInput.value.trim();
        
        if (!messageText) return;
        
        const newMessage = {
            id: Date.now().toString(),
            from: currentUser.id,
            text: messageText,
            timestamp: new Date().toISOString()
        };
        
        this.messages.push(newMessage);
        localStorage.setItem('streakify-messages', JSON.stringify(this.messages));
        
        messageInput.value = '';
        this.renderChat();
    }

    static renderChat() {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;
        
        if (this.messages.length === 0) {
            chatMessages.innerHTML = `
                <div style="text-align: center; color: var(--gray-dark); padding: 20px;">
                    No messages yet. Start a conversation!
                </div>
            `;
            return;
        }
        
        // Show last 20 messages
        const recentMessages = this.messages.slice(-20);
        
        chatMessages.innerHTML = recentMessages.map(msg => {
            const isOwn = msg.from === currentUser.id;
            const sender = isOwn ? currentUser : users.find(u => u.id === msg.from);
            const time = new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            return `
                <div class="chat-message ${isOwn ? 'own' : 'friend'}">
                    <div class="chat-sender">${sender.name}</div>
                    <div>${msg.text}</div>
                    <div class="chat-time">${time}</div>
                </div>
            `;
        }).join('');
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}