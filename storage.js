class StorageManager {
    constructor() {
        this.keys = {
            API_KEY: 'aiQuizTaker_apiKey',
            QUIZ_HISTORY: 'aiQuizTaker_quizHistory',
            USER_STATS: 'aiQuizTaker_userStats',
            CURRENT_QUIZ: 'aiQuizTaker_currentQuiz',
            ACHIEVEMENTS: 'aiQuizTaker_achievements'
        };
    }

    // API Key Management
    getApiKey() {
        try {
            return localStorage.getItem(this.keys.API_KEY);
        } catch (error) {
            console.error('Failed to get API key:', error);
            return null;
        }
    }

    setApiKey(apiKey) {
        try {
            localStorage.setItem(this.keys.API_KEY, apiKey);
        } catch (error) {
            console.error('Failed to set API key:', error);
            throw new Error('Failed to save API key. Storage may be full or unavailable.');
        }
    }

    hasApiKey() {
        return !!this.getApiKey();
    }

    // Quiz History Management
    getQuizHistory() {
        try {
            const history = localStorage.getItem(this.keys.QUIZ_HISTORY);
            return history ? JSON.parse(history) : [];
        } catch (error) {
            console.error('Failed to get quiz history:', error);
            return [];
        }
    }

    addQuizToHistory(quizData) {
        try {
            const history = this.getQuizHistory();
            const quizRecord = {
                id: Date.now().toString(),
                timestamp: new Date().toISOString(),
                title: quizData.title || 'Untitled Quiz',
                type: quizData.type,
                difficulty: quizData.difficulty,
                score: quizData.score,
                totalQuestions: quizData.totalQuestions,
                correctAnswers: quizData.correctAnswers,
                questions: quizData.questions,
                userAnswers: quizData.userAnswers,
                gradedResults: quizData.gradedResults || null
            };
            
            history.unshift(quizRecord);
            
            if (history.length > 100) {
                history.splice(100);
            }
            
            localStorage.setItem(this.keys.QUIZ_HISTORY, JSON.stringify(history));
            return quizRecord;
        } catch (error) {
            console.error('Failed to add quiz to history:', error);
            throw new Error('Failed to save quiz. Storage may be full.');
        }
    }

    getQuizById(id) {
        try {
            const history = this.getQuizHistory();
            return history.find(quiz => quiz.id === id);
        } catch (error) {
            console.error('Failed to get quiz by id:', error);
            return null;
        }
    }

    clearQuizHistory() {
        try {
            localStorage.removeItem(this.keys.QUIZ_HISTORY);
        } catch (error) {
            console.error('Failed to clear quiz history:', error);
            throw new Error('Failed to clear history.');
        }
    }

    // User Stats Management
    getUserStats() {
        try {
            const stats = localStorage.getItem(this.keys.USER_STATS);
            return stats ? JSON.parse(stats) : {
                totalQuizzes: 0,
                totalScore: 0,
                averageScore: 0,
                bestScore: 0,
                currentStreak: 0,
                longestStreak: 0,
                totalPassed: 0,
                totalFailed: 0,
                achievements: []
            };
        } catch (error) {
            console.error('Failed to get user stats:', error);
            return {
                totalQuizzes: 0,
                totalScore: 0,
                averageScore: 0,
                bestScore: 0,
                currentStreak: 0,
                longestStreak: 0,
                totalPassed: 0,
                totalFailed: 0,
                achievements: []
            };
        }
    }

    updateUserStats(quizData) {
        try {
            const stats = this.getUserStats();
            
            stats.totalQuizzes++;
            stats.totalScore += quizData.score;
            stats.averageScore = Math.round(stats.totalScore / stats.totalQuizzes);
            
            if (quizData.score > stats.bestScore) {
                stats.bestScore = quizData.score;
            }

            if (quizData.score >= 90) {
                stats.totalPassed++;
                stats.currentStreak++;
                if (stats.currentStreak > stats.longestStreak) {
                    stats.longestStreak = stats.currentStreak;
                }
            } else {
                stats.totalFailed++;
                stats.currentStreak = 0;
            }

            localStorage.setItem(this.keys.USER_STATS, JSON.stringify(stats));
            return stats;
        } catch (error) {
            console.error('Failed to update user stats:', error);
            throw new Error('Failed to save statistics.');
        }
    }

    // Current Quiz Management
    getCurrentQuiz() {
        try {
            const quiz = localStorage.getItem(this.keys.CURRENT_QUIZ);
            return quiz ? JSON.parse(quiz) : null;
        } catch (error) {
            console.error('Failed to get current quiz:', error);
            return null;
        }
    }

    setCurrentQuiz(quizData) {
        try {
            localStorage.setItem(this.keys.CURRENT_QUIZ, JSON.stringify(quizData));
        } catch (error) {
            console.error('Failed to set current quiz:', error);
            throw new Error('Failed to save quiz data.');
        }
    }

    clearCurrentQuiz() {
        try {
            localStorage.removeItem(this.keys.CURRENT_QUIZ);
        } catch (error) {
            console.error('Failed to clear current quiz:', error);
        }
    }

    // Achievements Management
    getAchievements() {
        try {
            const achievements = localStorage.getItem(this.keys.ACHIEVEMENTS);
            return achievements ? JSON.parse(achievements) : [];
        } catch (error) {
            console.error('Failed to get achievements:', error);
            return [];
        }
    }

    addAchievement(achievementId, achievementData) {
        try {
            const achievements = this.getAchievements();
            if (!achievements.find(a => a.id === achievementId)) {
                const achievement = {
                    id: achievementId,
                    ...achievementData,
                    unlockedAt: new Date().toISOString()
                };
                achievements.push(achievement);
                localStorage.setItem(this.keys.ACHIEVEMENTS, JSON.stringify(achievements));
                return achievement;
            }
            return null;
        } catch (error) {
            console.error('Failed to add achievement:', error);
            return null;
        }
    }

    hasAchievement(achievementId) {
        try {
            const achievements = this.getAchievements();
            return achievements.some(a => a.id === achievementId);
        } catch (error) {
            console.error('Failed to check achievement:', error);
            return false;
        }
    }

    // Utility Methods
    clearAllData() {
        Object.values(this.keys).forEach(key => {
            localStorage.removeItem(key);
        });
    }

    exportData() {
        return {
            apiKey: this.getApiKey(),
            quizHistory: this.getQuizHistory(),
            userStats: this.getUserStats(),
            achievements: this.getAchievements()
        };
    }

    importData(data) {
        if (data.apiKey) this.setApiKey(data.apiKey);
        if (data.quizHistory) localStorage.setItem(this.keys.QUIZ_HISTORY, JSON.stringify(data.quizHistory));
        if (data.userStats) localStorage.setItem(this.keys.USER_STATS, JSON.stringify(data.userStats));
        if (data.achievements) localStorage.setItem(this.keys.ACHIEVEMENTS, JSON.stringify(data.achievements));
    }

    // Quiz Filtering and Search
    getFilteredHistory(typeFilter = 'all', scoreFilter = 'all') {
        let history = this.getQuizHistory();
        
        if (typeFilter !== 'all') {
            history = history.filter(quiz => quiz.type === typeFilter);
        }
        
        if (scoreFilter !== 'all') {
            history = history.filter(quiz => {
                switch (scoreFilter) {
                    case 'pass':
                        return quiz.score >= 90;
                    case 'average':
                        return quiz.score >= 80 && quiz.score < 90;
                    case 'fail':
                        return quiz.score < 80;
                    default:
                        return true;
                }
            });
        }
        
        return history;
    }

    // Statistics Helpers
    getQuizStats() {
        const history = this.getQuizHistory();
        const stats = this.getUserStats();
        
        return {
            ...stats,
            recentQuizzes: history.slice(0, 5),
            typeBreakdown: {
                mcq: history.filter(q => q.type === 'mcq').length,
                openEnded: history.filter(q => q.type === 'open-ended').length
            },
            difficultyBreakdown: {
                easy: history.filter(q => q.difficulty === 'easy').length,
                medium: history.filter(q => q.difficulty === 'medium').length,
                hard: history.filter(q => q.difficulty === 'hard').length
            }
        };
    }
}

// Create global instance
const storage = new StorageManager();

