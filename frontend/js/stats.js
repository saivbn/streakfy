// Statistics and analytics functionality
class Stats {
    static init() {
        this.renderHeatmap();
        this.renderProgressChart();
    }

    static calculateStats() {
        if (!currentUser || !currentUser.habits) return;
        
        const totalCompleted = currentUser.habits.reduce((sum, habit) => 
            sum + habit.completedDates.length, 0);
        
        const longestStreak = Math.max(...currentUser.habits.map(h => h.longestStreak || h.streak), 0);
        
        // Calculate success rate (completed vs expected)
        let totalExpected = 0;
        let totalCompletedCount = 0;
        
        currentUser.habits.forEach(habit => {
            const createdDate = new Date(habit.createdAt);
            const today = new Date();
            const daysSinceCreation = Math.floor((today - createdDate) / (1000 * 60 * 60 * 24)) + 1;
            
            if (habit.frequency === 'daily') {
                totalExpected += daysSinceCreation;
                totalCompletedCount += habit.completedDates.length;
            } else if (habit.frequency === 'weekdays') {
                // Calculate weekdays only
                let weekdays = 0;
                for (let i = 0; i < daysSinceCreation; i++) {
                    const date = new Date(createdDate);
                    date.setDate(createdDate.getDate() + i);
                    const day = date.getDay();
                    if (day !== 0 && day !== 6) weekdays++;
                }
                totalExpected += weekdays;
                totalCompletedCount += habit.completedDates.length;
            } else if (habit.frequency === 'weekly') {
                totalExpected += Math.ceil(daysSinceCreation / 7);
                totalCompletedCount += habit.completedDates.length;
            }
        });
        
        const successRate = totalExpected > 0 ? Math.round((totalCompletedCount / totalExpected) * 100) : 0;
        
        // Calculate perfect days (days when all daily habits were completed)
        const perfectDays = this.calculatePerfectDays();
        
        // Update stats display
        document.getElementById('stats-total-completed').textContent = totalCompleted;
        document.getElementById('stats-longest-streak').textContent = longestStreak;
        document.getElementById('stats-success-rate').textContent = `${successRate}%`;
        document.getElementById('stats-perfect-days').textContent = perfectDays;
        
        // Update consistency rate on home screen
        document.getElementById('consistency-rate').textContent = `${successRate}%`;
    }

    static calculatePerfectDays() {
        if (!currentUser.habits.length) return 0;
        
        const dailyHabits = currentUser.habits.filter(h => h.frequency === 'daily');
        if (!dailyHabits.length) return 0;
        
        const completionDates = {};
        
        // Count completions per date
        dailyHabits.forEach(habit => {
            habit.completedDates.forEach(dateStr => {
                const date = dateStr.split('T')[0];
                completionDates[date] = (completionDates[date] || 0) + 1;
            });
        });
        
        // Count perfect days (all daily habits completed)
        let perfectDays = 0;
        Object.keys(completionDates).forEach(date => {
            if (completionDates[date] === dailyHabits.length) {
                perfectDays++;
            }
        });
        
        return perfectDays;
    }

    static renderHeatmap() {
        const heatmap = document.getElementById('heatmap');
        if (!heatmap) return;
        
        // Generate last 90 days
        const days = [];
        const today = new Date();
        
        for (let i = 89; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            days.push(date.toISOString().split('T')[0]);
        }
        
        // Count completions per day
        const completionsPerDay = {};
        currentUser.habits.forEach(habit => {
            habit.completedDates.forEach(dateStr => {
                const date = dateStr.split('T')[0];
                completionsPerDay[date] = (completionsPerDay[date] || 0) + 1;
            });
        });
        
        // Create heatmap
        heatmap.innerHTML = '';
        days.forEach(date => {
            const dayElement = document.createElement('div');
            dayElement.className = 'heatmap-day';
            dayElement.title = date;
            
            const completionCount = completionsPerDay[date] || 0;
            if (completionCount > 0) {
                // Determine intensity level based on completion count
                const level = Math.min(4, Math.ceil(completionCount / 2));
                dayElement.classList.add(`level-${level}`);
            }
            
            heatmap.appendChild(dayElement);
        });
    }

    static renderProgressChart() {
        const ctx = document.getElementById('progressChart');
        if (!ctx) return;
        
        // Get last 30 days
        const labels = [];
        const completions = [];
        const today = new Date();
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.getDate());
            
            // Count completions for this day
            let dayCompletions = 0;
            currentUser.habits.forEach(habit => {
                if (habit.completedDates.some(d => d.split('T')[0] === dateStr)) {
                    dayCompletions++;
                }
            });
            completions.push(dayCompletions);
        }
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Daily Completions',
                    data: completions,
                    backgroundColor: 'rgba(99, 102, 241, 0.7)',
                    borderColor: 'rgba(99, 102, 241, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
}