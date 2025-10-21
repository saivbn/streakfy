// Badges system for user motivation
class Badges {
    static badges = {
        first_habit: {
            name: "First Step",
            description: "Create your first habit",
            icon: "fas fa-footsteps",
            condition: (user) => user.habits.length >= 1
        },
        week_streak: {
            name: "Week Warrior",
            description: "Maintain a 7-day streak on any habit",
            icon: "fas fa-calendar-week",
            condition: (user) => Math.max(...user.habits.map(h => h.streak)) >= 7
        },
        three_week_streak: {
            name: "Habit Builder",
            description: "Complete a 21-day habit challenge",
            icon: "fas fa-trophy",
            condition: (user) => user.habits.some(h => h.streak >= 21)
        },
        month_streak: {
            name: "Consistency King",
            description: "Maintain a 30-day streak on any habit",
            icon: "fas fa-crown",
            condition: (user) => Math.max(...user.habits.map(h => h.streak)) >= 30
        },
        social_butterfly: {
            name: "Social Butterfly",
            description: "Add 5 friends",
            icon: "fas fa-users",
            condition: (user) => user.friends.length >= 5
        },
        early_bird: {
            name: "Early Bird",
            description: "Complete a habit before 8 AM",
            icon: "fas fa-sun",
            condition: (user) => {
                for (const habit of user.habits) {
                    for (const dateStr of habit.completedDates) {
                        const date = new Date(dateStr);
                        if (date.getHours() < 8) return true;
                    }
                }
                return false;
            }
        },
        night_owl: {
            name: "Night Owl",
            description: "Complete a habit after 10 PM",
            icon: "fas fa-moon",
            condition: (user) => {
                for (const habit of user.habits) {
                    for (const dateStr of habit.completedDates) {
                        const date = new Date(dateStr);
                        if (date.getHours() >= 22) return true;
                    }
                }
                return false;
            }
        },
        perfect_week: {
            name: "Perfect Week",
            description: "Complete all daily habits every day for a week",
            icon: "fas fa-star",
            condition: (user) => {
                const dailyHabits = user.habits.filter(h => h.frequency === 'daily');
                if (dailyHabits.length === 0) return false;
                
                // Check last 7 days
                const today = new Date();
                for (let i = 0; i < 7; i++) {
                    const checkDate = new Date(today);
                    checkDate.setDate(today.getDate() - i);
                    const dateStr = checkDate.toISOString().split('T')[0];
                    
                    const completions = dailyHabits.filter(h => 
                        h.completedDates.some(d => d.split('T')[0] === dateStr)
                    ).length;
                    
                    if (completions < dailyHabits.length) return false;
                }
                return true;
            }
        },
        points_master: {
            name: "Points Master",
            description: "Earn 1000 points",
            icon: "fas fa-coins",
            condition: (user) => user.totalPoints >= 1000
        }
    };

    static init() {
        this.checkAndAwardBadges();
        this.renderBadges();
    }

    static checkAndAwardBadges() {
        if (!currentUser.badges) {
            currentUser.badges = {};
        }
        
        let newBadges = [];
        
        Object.keys(this.badges).forEach(badgeKey => {
            if (!currentUser.badges[badgeKey] && this.badges[badgeKey].condition(currentUser)) {
                currentUser.badges[badgeKey] = {
                    earnedAt: new Date().toISOString(),
                    ...this.badges[badgeKey]
                };
                newBadges.push(this.badges[badgeKey].name);
            }
        });
        
        if (newBadges.length > 0) {
            saveUserData();
            newBadges.forEach(badgeName => {
                App.showToast(`Badge earned: ${badgeName}!`, 'success');
            });
        }
    }

    static renderBadges() {
        const badgesList = document.getElementById('badges-list');
        const allBadgesList = document.getElementById('all-badges-list');
        
        if (!badgesList || !allBadgesList) return;
        
        // User's earned badges
        if (!currentUser.badges || Object.keys(currentUser.badges).length === 0) {
            badgesList.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--gray-dark); grid-column: 1 / -1;">No badges yet. Keep building habits to earn badges!</div>';
        } else {
            badgesList.innerHTML = Object.keys(currentUser.badges).map(badgeKey => {
                const badge = currentUser.badges[badgeKey];
                return `
                    <div class="badge-card">
                        <div class="badge-icon earned">
                            <i class="${badge.icon}"></i>
                        </div>
                        <div class="badge-name">${badge.name}</div>
                        <div class="badge-desc">${badge.description}</div>
                        <div class="badge-date" style="font-size: 10px; margin-top: 5px; color: var(--gray);">
                            Earned: ${new Date(badge.earnedAt).toLocaleDateString()}
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // All available badges
        allBadgesList.innerHTML = Object.keys(this.badges).map(badgeKey => {
            const badge = this.badges[badgeKey];
            const isEarned = currentUser.badges && currentUser.badges[badgeKey];
            
            return `
                <div class="badge-card ${isEarned ? '' : 'locked'}">
                    <div class="badge-icon ${isEarned ? 'earned' : ''}">
                        <i class="${badge.icon}"></i>
                    </div>
                    <div class="badge-name">${badge.name}</div>
                    <div class="badge-desc">${badge.description}</div>
                </div>
            `;
        }).join('');
    }
}