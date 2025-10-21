// Dashboard functionality for habits and stats
class Dashboard {
    static updateStats() {
        document.getElementById('total-habits').textContent = currentUser.habits.length;
        document.getElementById('current-streak').textContent = Math.max(...currentUser.habits.map(h => h.streak), 0);
        document.getElementById('total-points').textContent = currentUser.totalPoints;
        
        // Update consistency rate
        Stats.calculateStats();
    }

    static renderHabits() {
        if (currentUser.habits.length === 0) {
            habitsList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--gray-dark);">
                    <i class="fas fa-tasks" style="font-size: 48px; margin-bottom: 15px; color: var(--gray-light);"></i>
                    <h3>No habits yet!</h3>
                    <p>Create your first habit to start your journey.</p>
                </div>
            `;
            return;
        }

        const today = new Date().toISOString().split('T')[0];
        
        habitsList.innerHTML = currentUser.habits.map(habit => {
            const isCompletedToday = habit.completedDates && 
                habit.completedDates.some(date => date.split('T')[0] === today);
            
            // Calculate progress percentage
            const progress = Math.min(100, (habit.streak / habit.duration) * 100);
            const daysLeft = Math.max(0, habit.duration - habit.streak);
            
            return `
                <div class="habit-card">
                    <div style="flex: 1;">
                        <h3>${habit.name}</h3>
                        <p>${habit.frequency} • ${habit.streak} day streak</p>
                        
                        ${habit.time ? `
                            <div class="habit-time">
                                <i class="fas fa-clock"></i> ${habit.time}
                            </div>
                        ` : ''}
                        
                        <div class="habit-progress">
                            <div class="progress-container">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${progress}%"></div>
                                </div>
                                <div class="progress-text">
                                    ${habit.streak}/${habit.duration} days (${Math.round(progress)}%)
                                </div>
                            </div>
                        </div>
                        
                        <div class="habit-days">
                            ${daysLeft > 0 ? `${daysLeft} days left to complete` : 'Challenge completed!'}
                        </div>
                    </div>
                    <button class="complete-btn ${isCompletedToday ? 'completed' : ''}" 
                            onclick="Dashboard.completeHabit('${habit.id}')"
                            ${isCompletedToday || habit.completed ? 'disabled' : ''}>
                        <i class="fas ${isCompletedToday ? 'fa-check-circle' : 'fa-circle'}"></i>
                    </button>
                </div>
            `;
        }).join('');
    }

    static handleAddHabit() {
        const name = document.getElementById('new-habit-name').value;
        const frequency = document.getElementById('new-habit-frequency').value;
        const duration = parseInt(document.getElementById('new-habit-duration').value) || 21;
        const time = document.getElementById('new-habit-time').value;

        if (!name) {
            App.showToast('Please enter a habit name', 'error');
            return;
        }

        const newHabit = {
            id: Date.now().toString(),
            name,
            frequency,
            duration,
            time,
            streak: 0,
            longestStreak: 0,
            points: 0,
            completedDates: [],
            createdAt: new Date().toISOString(),
            completed: false
        };

        currentUser.habits.push(newHabit);
        saveUserData();
        Dashboard.updateStats();
        Dashboard.renderHabits();
        document.getElementById('add-habit-modal').style.display = 'none';
        document.getElementById('new-habit-name').value = '';
        App.showToast('Habit created successfully!');
        
        // Check for badges
        Badges.checkAndAwardBadges();
    }

    static completeHabit(habitId) {
        const habit = currentUser.habits.find(h => h.id === habitId);
        const today = new Date().toISOString().split('T')[0];

        // Check if already completed today
        if (habit.completedDates.some(date => date.split('T')[0] === today)) {
            return;
        }

        // Add completion
        habit.completedDates.push(new Date().toISOString());

        // Calculate streak
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (habit.completedDates.some(date => date.split('T')[0] === yesterdayStr)) {
            habit.streak += 1;
        } else {
            habit.streak = 1;
        }

        // Update longest streak
        if (habit.streak > habit.longestStreak) {
            habit.longestStreak = habit.streak;
        }

        // Check if habit is completed
        if (habit.streak >= habit.duration) {
            habit.completed = true;
            App.showToast(`Congratulations! You've completed the ${habit.duration}-day challenge for ${habit.name}!`, 'success');
        }

        // Add points
        habit.points += 10;
        currentUser.totalPoints += 10;

        saveUserData();
        Dashboard.updateStats();
        Dashboard.renderHabits();
        Stats.calculateStats();
        Stats.renderHeatmap();
        Stats.renderProgressChart();
        App.showToast('Habit completed! +10 points');
        
        // Check for badges
        Badges.checkAndAwardBadges();
    }
}