class GamificationSystem {
    constructor() {
        this.achievements = {
            FIRST_QUIZ: {
                id: 'first_quiz',
                name: 'Getting Started',
                description: 'Complete your first quiz',
                icon: '🎯',
                condition: (stats) => stats.totalQuizzes >= 1
            },
            PERFECT_SCORE: {
                id: 'perfect_score',
                name: 'Perfectionist',
                description: 'Score 100% on any quiz',
                icon: '💯',
                condition: (stats, quizData) => quizData.score === 100
            },
            STREAK_5: {
                id: 'streak_5',
                name: 'On Fire',
                description: 'Pass 5 quizzes in a row',
                icon: '🔥',
                condition: (stats) => stats.currentStreak >= 5
            },
            STREAK_10: {
                id: 'streak_10',
                name: 'Unstoppable',
                description: 'Pass 10 quizzes in a row',
                icon: '⚡',
                condition: (stats) => stats.currentStreak >= 10
            },
            QUIZ_MASTER: {
                id: 'quiz_master',
                name: 'Quiz Master',
                description: 'Complete 50 quizzes',
                icon: '👑',
                condition: (stats) => stats.totalQuizzes >= 50
            },
            HIGH_SCORER: {
                id: 'high_scorer',
                name: 'High Scorer',
                description: 'Achieve 95% average score',
                icon: '⭐',
                condition: (stats) => stats.averageScore >= 95
            },
            DEDICATED: {
                id: 'dedicated',
                name: 'Dedicated Learner',
                description: 'Complete 100 quizzes',
                icon: '📚',
                condition: (stats) => stats.totalQuizzes >= 100
            },
            CONSISTENT: {
                id: 'consistent',
                name: 'Consistent Performer',
                description: 'Pass 20 quizzes in a row',
                icon: '🎖️',
                condition: (stats) => stats.currentStreak >= 20
            }
        };
    }

    checkAchievements(stats, quizData = null) {
        const newAchievements = [];
        const currentAchievements = storage.getAchievements();
        const unlockedIds = currentAchievements.map(a => a.id);

        Object.values(this.achievements).forEach(achievement => {
            if (!unlockedIds.includes(achievement.id) && achievement.condition(stats, quizData)) {
                const newAchievement = storage.addAchievement(achievement.id, {
                    name: achievement.name,
                    description: achievement.description,
                    icon: achievement.icon
                });
                if (newAchievement) {
                    newAchievements.push(newAchievement);
                }
            }
        });

        return newAchievements;
    }

    getScoreStatus(score) {
        if (score >= 90) return { status: 'pass', label: 'Pass', color: '#4CAF50' };
        if (score >= 80) return { status: 'average', label: 'Average', color: '#FF9800' };
        return { status: 'fail', label: 'Fail', color: '#f44336' };
    }

    getScoreDescription(score) {
        if (score === 100) return "Perfect! Outstanding work!";
        if (score >= 95) return "Excellent! You've mastered this content.";
        if (score >= 90) return "Great job! You have a solid understanding.";
        if (score >= 80) return "Good work! You're on the right track.";
        if (score >= 70) return "Not bad, but there's room for improvement.";
        if (score >= 60) return "Keep studying! You're making progress.";
        return "Don't give up! Review the material and try again.";
    }

    createConfetti() {
        const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDelay = Math.random() * 3 + 's';
                confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    if (confetti.parentNode) {
                        confetti.parentNode.removeChild(confetti);
                    }
                }, 5000);
            }, i * 50);
        }
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-content">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-text">
                    <h4>Achievement Unlocked!</h4>
                    <h3>${achievement.name}</h3>
                    <p>${achievement.description}</p>
                </div>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(45deg, #4CAF50, #45a049);
            color: white;
            padding: 20px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            z-index: 1000;
            transform: translateX(400px);
            transition: transform 0.5s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }

    displayAchievements(achievements) {
        const container = document.getElementById('achievements');
        if (!container) return;
        
        if (achievements.length === 0) {
            container.innerHTML = '';
            return;
        }
        
        container.innerHTML = `
            <h3>🏆 New Achievements</h3>
            <div class="achievements-grid">
                ${achievements.map(achievement => `
                    <div class="achievement-item">
                        <div class="achievement-icon">${achievement.icon}</div>
                        <div class="achievement-info">
                            <h4>${achievement.name}</h4>
                            <p>${achievement.description}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    updateProgressBar(current, total) {
        const progressFill = document.getElementById('progressFill');
        if (progressFill) {
            const percentage = (current / total) * 100;
            progressFill.style.width = percentage + '%';
        }
        
        const progressText = document.getElementById('progressText');
        if (progressText) {
            progressText.textContent = `Question ${current} of ${total}`;
        }
    }

    updateQuestionNavigation(questions, currentIndex, answeredQuestions) {
        const navContainer = document.getElementById('questionNav');
        if (!navContainer) return;
        
        navContainer.innerHTML = questions.map((_, index) => `
            <div class="question-nav-item ${index === currentIndex ? 'current' : ''} ${answeredQuestions.includes(index) ? 'answered' : ''}" 
                 data-question="${index}">
                ${index + 1}
            </div>
        `).join('');
    }

    animateScore(scoreElement, targetScore) {
        let currentScore = 0;
        const increment = targetScore / 50;
        const timer = setInterval(() => {
            currentScore += increment;
            if (currentScore >= targetScore) {
                currentScore = targetScore;
                clearInterval(timer);
            }
            scoreElement.textContent = Math.round(currentScore) + '%';
        }, 30);
    }

    getMotivationalMessage(score, streak) {
        if (score === 100) {
            return "Perfect score! You're absolutely crushing it! 🎉";
        }
        if (score >= 95) {
            return "Outstanding! You're in the top tier! ⭐";
        }
        if (score >= 90) {
            return "Excellent work! You've got this mastered! 🚀";
        }
        if (score >= 80) {
            return "Good job! You're making solid progress! 💪";
        }
        if (streak > 0) {
            return `Keep the streak going! You're on fire! 🔥 (${streak} in a row)`;
        }
        return "Every quiz is a step forward! Keep learning! 📚";
    }

    createStreakAnimation() {
        const streakElement = document.createElement('div');
        streakElement.innerHTML = '🔥 STREAK! 🔥';
        streakElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 3rem;
            font-weight: bold;
            color: #FF5722;
            z-index: 1000;
            animation: streakPulse 2s ease-in-out;
            pointer-events: none;
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes streakPulse {
                0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
                50% { transform: translate(-50%, -50%) scale(1.2); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(streakElement);
        
        setTimeout(() => {
            if (streakElement.parentNode) {
                streakElement.parentNode.removeChild(streakElement);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
        }, 2000);
    }

    getLevelFromQuizzes(totalQuizzes) {
        if (totalQuizzes >= 100) return { level: 'Master', color: '#9C27B0', icon: '👑' };
        if (totalQuizzes >= 50) return { level: 'Expert', color: '#FF9800', icon: '⭐' };
        if (totalQuizzes >= 25) return { level: 'Advanced', color: '#4CAF50', icon: '🎯' };
        if (totalQuizzes >= 10) return { level: 'Intermediate', color: '#2196F3', icon: '📚' };
        if (totalQuizzes >= 5) return { level: 'Beginner', color: '#607D8B', icon: '🌱' };
        return { level: 'Novice', color: '#9E9E9E', icon: '🌱' };
    }

    calculateXP(score, difficulty) {
        const baseXP = score;
        const difficultyMultiplier = {
            'easy': 1,
            'medium': 1.5,
            'hard': 2
        };
        return Math.round(baseXP * difficultyMultiplier[difficulty] || 1);
    }
}

// Create global instance
const gamification = new GamificationSystem();


