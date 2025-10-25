class QuizApp {
    constructor() {
        this.currentPage = 'home';
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.answeredQuestions = new Set();
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkApiKey();
        // Don't call loadPage() here to prevent infinite redirects
    }

    setupEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-page]')) {
                this.navigateToPage(e.target.dataset.page);
            }
        });

        // Back button
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                window.history.back();
            });
        }

        // Main action buttons
        const startQuizBtn = document.getElementById('startQuizBtn');
        const viewHistoryBtn = document.getElementById('viewHistoryBtn');
        const settingsBtn = document.getElementById('settingsBtn');

        if (startQuizBtn) {
            startQuizBtn.addEventListener('click', () => {
                this.navigateToPage('quiz-setup');
            });
        }

        if (viewHistoryBtn) {
            viewHistoryBtn.addEventListener('click', () => {
                this.navigateToPage('history');
            });
        }

        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                this.showSettings();
            });
        }

        // API Key Modal
        const apiKeyModal = document.getElementById('apiKeyModal');
        const saveApiKeyBtn = document.getElementById('saveApiKey');
        const apiKeyInput = document.getElementById('apiKeyInput');

        if (saveApiKeyBtn) {
            saveApiKeyBtn.addEventListener('click', () => {
                const apiKey = apiKeyInput.value.trim();
                if (!apiKey) {
                    alert('Please enter an API key');
                    return;
                }
                if (!geminiAPI.validateApiKey(apiKey)) {
                    alert('Invalid API key format. Gemini API keys should start with "AIzaSy"');
                    return;
                }
                    storage.setApiKey(apiKey);
                    geminiAPI.setApiKey(apiKey);
                    this.hideModal('apiKeyModal');
            });
        }

        // Settings modal
        const saveSettingsBtn = document.getElementById('saveSettings');
        const settingsApiKeyInput = document.getElementById('settingsApiKeyInput');
        const clearDataBtn = document.getElementById('clearAllData');
        const exportDataBtn = document.getElementById('exportData');
        const importDataBtn = document.getElementById('importData');
        const importFileInput = document.getElementById('importFile');

        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                const apiKey = settingsApiKeyInput.value.trim();
                if (!apiKey) {
                    alert('Please enter an API key');
                    return;
                }
                if (!geminiAPI.validateApiKey(apiKey)) {
                    alert('Invalid API key format. Gemini API keys should start with "AIzaSy"');
                    return;
                }
                storage.setApiKey(apiKey);
                geminiAPI.setApiKey(apiKey);
                alert('Settings saved successfully!');
                this.hideModal('settingsModal');
            });
        }

        if (clearDataBtn) {
            clearDataBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
                    storage.clearAllData();
                    alert('All data cleared. Please refresh the page.');
                    window.location.reload();
                }
            });
        }

        if (exportDataBtn) {
            exportDataBtn.addEventListener('click', () => {
                const data = storage.exportData();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `quiz-taker-backup-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
            });
        }

        if (importDataBtn && importFileInput) {
            importDataBtn.addEventListener('click', () => {
                importFileInput.click();
            });

            importFileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        try {
                            const data = JSON.parse(event.target.result);
                            storage.importData(data);
                            alert('Data imported successfully! Please refresh the page.');
                            window.location.reload();
                        } catch (error) {
                            alert('Failed to import data. Please check the file format.');
                        }
                    };
                    reader.readAsText(file);
                }
            });
        }

        // Quiz Setup
        const quizSetupForm = document.getElementById('quizSetupForm');
        if (quizSetupForm) {
            quizSetupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleQuizSetup();
            });
        }

        // Character counter for content input
        const contentInput = document.getElementById('contentInput');
        const charCounter = document.getElementById('charCounter');
        if (contentInput && charCounter) {
            contentInput.addEventListener('input', () => {
                const length = contentInput.value.length;
                charCounter.textContent = `${length.toLocaleString()} / 50,000 characters`;
                
                if (length > 45000) {
                    charCounter.className = 'char-counter error';
                } else if (length > 40000) {
                    charCounter.className = 'char-counter warning';
                } else {
                    charCounter.className = 'char-counter';
                }
            });
        }

        // Question count radio buttons
        const questionCountRadios = document.querySelectorAll('input[name="questionCount"]');
        const customCountInput = document.getElementById('customCount');
        
        questionCountRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'custom') {
                    customCountInput.disabled = false;
                    customCountInput.focus();
                } else {
                    customCountInput.disabled = true;
                }
            });
        });

        // Quiz Taking
        this.setupQuizTakingEvents();

        // Results
        this.setupResultsEvents();

        // History
        this.setupHistoryEvents();
    }

    setupQuizTakingEvents() {
        this.removeQuizEventListeners();

        const nextBtn = document.getElementById('nextBtn');
        const prevBtn = document.getElementById('prevBtn');
        const submitBtn = document.getElementById('submitBtn');

        if (nextBtn) {
            this.nextBtnHandler = () => {
                this.nextQuestion();
            };
            nextBtn.addEventListener('click', this.nextBtnHandler);
        }

        if (prevBtn) {
            this.prevBtnHandler = () => {
                this.previousQuestion();
            };
            prevBtn.addEventListener('click', this.prevBtnHandler);
        }

        if (submitBtn) {
            this.submitBtnHandler = () => {
                this.submitQuiz();
            };
            submitBtn.addEventListener('click', this.submitBtnHandler);
        }

        if (!this.questionNavHandler) {
            this.questionNavHandler = (e) => {
            if (e.target.matches('.question-nav-item')) {
                const questionIndex = parseInt(e.target.dataset.question);
                this.goToQuestion(questionIndex);
            }
            };
            document.addEventListener('click', this.questionNavHandler);
        }
    }

    removeQuizEventListeners() {
        const nextBtn = document.getElementById('nextBtn');
        const prevBtn = document.getElementById('prevBtn');
        const submitBtn = document.getElementById('submitBtn');

        if (nextBtn && this.nextBtnHandler) {
            nextBtn.removeEventListener('click', this.nextBtnHandler);
            this.nextBtnHandler = null;
        }

        if (prevBtn && this.prevBtnHandler) {
            prevBtn.removeEventListener('click', this.prevBtnHandler);
            this.prevBtnHandler = null;
        }

        if (submitBtn && this.submitBtnHandler) {
            submitBtn.removeEventListener('click', this.submitBtnHandler);
            this.submitBtnHandler = null;
        }
    }

    setupResultsEvents() {
        const retryBtn = document.getElementById('retryBtn');
        const reviewBtn = document.getElementById('reviewBtn');
        const newQuizBtn = document.getElementById('newQuizBtn');
        const homeBtn = document.getElementById('homeBtn');
        const closeReview = document.getElementById('closeReview');

        if (retryBtn) {
            retryBtn.addEventListener('click', () => this.retryQuiz());
        }

        if (reviewBtn) {
            reviewBtn.addEventListener('click', () => this.showReview());
        }

        if (newQuizBtn) {
            newQuizBtn.addEventListener('click', () => this.navigateToPage('quiz-setup'));
        }

        if (homeBtn) {
            homeBtn.addEventListener('click', () => this.navigateToPage('home'));
        }

        if (closeReview) {
            closeReview.addEventListener('click', () => this.hideModal('reviewModal'));
        }
    }

    setupHistoryEvents() {
        const typeFilter = document.getElementById('typeFilter');
        const scoreFilter = document.getElementById('scoreFilter');
        const clearHistory = document.getElementById('clearHistory');
        const startFirstQuiz = document.getElementById('startFirstQuiz');
        const closeDetails = document.getElementById('closeDetails');

        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterHistory());
        }

        if (scoreFilter) {
            scoreFilter.addEventListener('change', () => this.filterHistory());
        }

        if (clearHistory) {
            clearHistory.addEventListener('click', () => this.clearHistory());
        }

        if (startFirstQuiz) {
            startFirstQuiz.addEventListener('click', () => this.navigateToPage('quiz-setup'));
        }

        if (closeDetails) {
            closeDetails.addEventListener('click', () => this.hideModal('quizDetailsModal'));
        }
    }

    checkApiKey() {
        const apiKey = storage.getApiKey();
        if (!apiKey) {
            if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
                setTimeout(() => {
                    this.showModal('apiKeyModal');
                }, 100);
            }
        } else {
            if (!geminiAPI.validateApiKey(apiKey)) {
                this.showModal('apiKeyModal');
                return;
            }
            geminiAPI.setApiKey(apiKey);
        }
    }

    showSettings() {
        this.showModal('settingsModal');
        const currentApiKey = storage.getApiKey();
        const settingsApiKeyInput = document.getElementById('settingsApiKeyInput');
        if (settingsApiKeyInput && currentApiKey) {
            settingsApiKeyInput.value = currentApiKey;
        }
    }

    navigateToPage(page) {
        const pages = {
            'home': 'index.html',
            'quiz-setup': 'quiz-setup.html',
            'quiz-take': 'quiz-take.html',
            'results': 'results.html',
            'history': 'history.html',
            'settings': 'index.html'
        };

        if (pages[page]) {
            if (page === 'settings') {
                this.showSettings();
            } else {
                window.location.href = pages[page];
            }
        }
    }

    async handleQuizSetup() {
        const content = document.getElementById('contentInput').value.trim();
        const type = document.getElementById('quizType').value;
        const difficulty = document.getElementById('difficulty').value;
        const questionCountRadio = document.querySelector('input[name="questionCount"]:checked');
        const customCountInput = document.getElementById('customCount');
        const questionCount = questionCountRadio.value === 'custom' 
            ? parseInt(customCountInput.value) 
            : 'auto';

        if (!content) {
            alert('Please enter some content to create a quiz from.');
            return;
        }

        if (content.length < 50) {
            alert('Content is too short. Please provide at least 50 characters.');
            return;
        }

        if (content.length > 50000) {
            alert('Content is too long. Please limit to 50,000 characters.');
            return;
        }

        if (questionCountRadio.value === 'custom') {
            const count = parseInt(customCountInput.value);
            if (isNaN(count) || count < 1 || count > 20) {
                alert('Please enter a valid number of questions (1-20).');
                return;
            }
        }

        const generateBtn = document.getElementById('generateQuizBtn');
        const btnText = generateBtn.querySelector('.btn-text');
        const btnLoading = generateBtn.querySelector('.btn-loading');
        const statusMessage = document.getElementById('generationStatus');

        // Show loading state
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        generateBtn.disabled = true;
        statusMessage.style.display = 'block';

        try {
            const quizData = await geminiAPI.generateQuiz(content, type, difficulty, questionCount);
            
            // Store quiz data
            const quizWithMeta = {
                ...quizData,
                type: type,
                difficulty: difficulty,
                generatedAt: new Date().toISOString()
            };
            
            storage.setCurrentQuiz(quizWithMeta);
            
            // Navigate to quiz taking
            window.location.href = 'quiz-take.html';
            
        } catch (error) {
            console.error('Quiz generation failed:', error);
            alert(`Failed to generate quiz: ${error.message}`);
        } finally {
            // Reset loading state
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            generateBtn.disabled = false;
            statusMessage.style.display = 'none';
        }
    }

    loadQuizTaking() {
        this.currentQuiz = storage.getCurrentQuiz();
        if (!this.currentQuiz) {
            alert('No quiz found. Please create a new quiz.');
            this.navigateToPage('quiz-setup');
            return;
        }

        this.currentQuestionIndex = 0;
        this.userAnswers = new Array(this.currentQuiz.questions.length).fill(null);
        this.answeredQuestions = new Set();

        // Set up quiz navigation events
        this.setupQuizTakingEvents();

        this.displayQuestion();
        this.updateQuizHeader();
        this.updateQuestionNavigation();
    }

    displayQuestion() {
        const container = document.getElementById('questionContainer');
        const question = this.currentQuiz.questions[this.currentQuestionIndex];
        
        if (this.currentQuiz.type === 'mcq') {
            container.innerHTML = `
                <div class="question">
                    <h3>${question.question}</h3>
                    <div class="answer-options">
                        ${question.options.map((option, index) => `
                            <label class="answer-option ${this.userAnswers[this.currentQuestionIndex] === index ? 'selected' : ''}">
                                <input type="radio" name="answer" value="${index}" ${this.userAnswers[this.currentQuestionIndex] === index ? 'checked' : ''}>
                                <span>${option}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            `;

            // Add event listeners for radio buttons
            container.querySelectorAll('input[name="answer"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    this.userAnswers[this.currentQuestionIndex] = parseInt(e.target.value);
                    this.answeredQuestions.add(this.currentQuestionIndex);
                    this.updateQuestionNavigation();
                    this.updateNavigationButtons();
                });
            });
        } else {
            container.innerHTML = `
                <div class="question">
                    <h3>${question.question}</h3>
                    <textarea class="text-answer" placeholder="Enter your answer here...">${this.userAnswers[this.currentQuestionIndex] || ''}</textarea>
                </div>
            `;

            // Add event listener for textarea
            const textarea = container.querySelector('.text-answer');
            textarea.addEventListener('input', (e) => {
                this.userAnswers[this.currentQuestionIndex] = e.target.value.trim();
                if (this.userAnswers[this.currentQuestionIndex]) {
                    this.answeredQuestions.add(this.currentQuestionIndex);
                } else {
                    this.answeredQuestions.delete(this.currentQuestionIndex);
                }
                this.updateQuestionNavigation();
                this.updateNavigationButtons();
            });
        }
    }

    updateQuizHeader() {
        const title = document.getElementById('quizTitle');
        const type = document.getElementById('quizType');
        const difficulty = document.getElementById('quizDifficulty');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        if (title) title.textContent = this.currentQuiz.title;
        if (type) type.textContent = this.currentQuiz.type === 'mcq' ? 'MCQ' : 'Open-ended';
        if (difficulty) difficulty.textContent = this.currentQuiz.difficulty;
        
        gamification.updateProgressBar(this.currentQuestionIndex + 1, this.currentQuiz.questions.length);
    }

    updateQuestionNavigation() {
        gamification.updateQuestionNavigation(
            this.currentQuiz.questions, 
            this.currentQuestionIndex, 
            Array.from(this.answeredQuestions)
        );
    }

    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');

        if (prevBtn) {
            prevBtn.disabled = this.currentQuestionIndex === 0;
        }

        if (nextBtn && submitBtn) {
            const isLastQuestion = this.currentQuestionIndex === this.currentQuiz.questions.length - 1;
            
            if (isLastQuestion) {
                nextBtn.style.display = 'none';
                submitBtn.style.display = 'inline-flex';
            } else {
                nextBtn.style.display = 'inline-flex';
                submitBtn.style.display = 'none';
            }
        }
    }

    nextQuestion() {
        if (!this.currentQuiz || !this.currentQuiz.questions) {
            return;
        }

        if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
            this.currentQuestionIndex++;
                this.displayQuestion();
                this.updateQuizHeader();
                this.updateQuestionNavigation();
                this.updateNavigationButtons();
        }
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.displayQuestion();
            this.updateQuizHeader();
            this.updateQuestionNavigation();
            this.updateNavigationButtons();
        }
    }

    goToQuestion(index) {
        this.currentQuestionIndex = index;
        this.displayQuestion();
        this.updateQuizHeader();
        this.updateQuestionNavigation();
        this.updateNavigationButtons();
    }

    async submitQuiz() {
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '🔄 Grading...';
        }

        try {
            const results = await geminiAPI.gradeQuiz(
                this.currentQuiz.questions,
                this.userAnswers,
                this.currentQuiz.type
            );

            const quizResult = {
                ...this.currentQuiz,
                score: results.score,
                correctAnswers: results.correctAnswers,
                totalQuestions: results.totalQuestions,
                userAnswers: this.userAnswers,
                gradedResults: results.results,
                completedAt: new Date().toISOString()
            };

            // Save to history and update stats
            storage.addQuizToHistory(quizResult);
            const updatedStats = storage.updateUserStats(quizResult);

            // Check for new achievements
            const newAchievements = gamification.checkAchievements(updatedStats, quizResult);

            // Store results for results page
            storage.setCurrentQuiz(quizResult);

            // Navigate to results
            window.location.href = 'results.html';

        } catch (error) {
            console.error('Quiz submission failed:', error);
            alert(`Failed to grade quiz: ${error.message}`);
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Submit Quiz';
            }
        }
    }

    loadResults() {
        const quizResult = storage.getCurrentQuiz();
        if (!quizResult) {
            alert('No quiz results found.');
            this.navigateToPage('home');
            return;
        }

        this.displayResults(quizResult);
    }

    displayResults(quizResult) {
        const scorePercentage = document.getElementById('scorePercentage');
        const scoreStatus = document.getElementById('scoreStatus');
        const scoreDescription = document.getElementById('scoreDescription');
        const questionResults = document.getElementById('questionResults');

        if (scorePercentage) {
            gamification.animateScore(scorePercentage, quizResult.score);
        }

        const scoreInfo = gamification.getScoreStatus(quizResult.score);
        if (scoreStatus) {
            scoreStatus.textContent = scoreInfo.label;
            scoreStatus.style.color = scoreInfo.color;
        }

        if (scoreDescription) {
            scoreDescription.textContent = gamification.getScoreDescription(quizResult.score);
        }

        // Update score circle class
        const scoreCircle = document.querySelector('.score-circle');
        if (scoreCircle) {
            scoreCircle.className = `score-circle ${scoreInfo.status}`;
        }

        // Display question results
        if (questionResults && quizResult.gradedResults) {
            questionResults.innerHTML = quizResult.gradedResults.map((result, index) => `
                <div class="question-result ${result.isCorrect || result.score >= 8 ? 'correct' : 'incorrect'}">
                    <h4>Question ${index + 1}</h4>
                    <p><strong>Your Answer:</strong></p>
                    <div class="user-answer">${result.userAnswer || 'No answer provided'}</div>
                    ${result.correctAnswer !== undefined ? `
                        <p><strong>Correct Answer:</strong></p>
                        <div class="correct-answer">${result.correctAnswer}</div>
                    ` : ''}
                    ${result.modelAnswer ? `
                        <p><strong>Model Answer:</strong></p>
                        <div class="correct-answer">${result.modelAnswer}</div>
                    ` : ''}
                    ${result.explanation ? `<p><strong>Explanation:</strong> ${result.explanation}</p>` : ''}
                    ${result.feedback ? `<p><strong>Feedback:</strong> ${result.feedback}</p>` : ''}
                    ${result.score !== undefined ? `<p><strong>Score:</strong> ${result.score}/10</p>` : ''}
                </div>
            `).join('');
        }

        // Check for achievements and show confetti for high scores
        const stats = storage.getUserStats();
        const newAchievements = gamification.checkAchievements(stats, quizResult);
        
        if (newAchievements.length > 0) {
            gamification.displayAchievements(newAchievements);
            newAchievements.forEach(achievement => {
                gamification.showAchievementNotification(achievement);
            });
        }

        if (quizResult.score >= 90) {
            gamification.createConfetti();
        }

        if (stats.currentStreak > 1) {
            gamification.createStreakAnimation();
        }
    }

    retryQuiz() {
        // Generate new quiz with same content
        const originalQuiz = storage.getCurrentQuiz();
        if (originalQuiz) {
            // Navigate back to setup with pre-filled content
            window.location.href = 'quiz-setup.html';
        }
    }

    showReview() {
        const modal = document.getElementById('reviewModal');
        const content = document.getElementById('reviewContent');
        const quizResult = storage.getCurrentQuiz();

        if (content && quizResult) {
            content.innerHTML = `
                <div class="quiz-review">
                    <h3>${quizResult.title}</h3>
                    <p><strong>Score:</strong> ${quizResult.score}% (${quizResult.correctAnswers}/${quizResult.totalQuestions} correct)</p>
                    <div class="review-questions">
                        ${quizResult.gradedResults.map((result, index) => `
                            <div class="review-question">
                                <h4>Question ${index + 1}</h4>
                                <p><strong>Question:</strong> ${result.question}</p>
                                <p><strong>Your Answer:</strong> ${result.userAnswer || 'No answer'}</p>
                                ${result.correctAnswer !== undefined ? `<p><strong>Correct Answer:</strong> ${result.correctAnswer}</p>` : ''}
                                ${result.modelAnswer ? `<p><strong>Model Answer:</strong> ${result.modelAnswer}</p>` : ''}
                                ${result.explanation ? `<p><strong>Explanation:</strong> ${result.explanation}</p>` : ''}
                                ${result.feedback ? `<p><strong>Feedback:</strong> ${result.feedback}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        this.showModal('reviewModal');
    }

    loadHistory() {
        this.displayHistory();
        this.updateStats();
    }

    displayHistory() {
        const historyList = document.getElementById('historyList');
        const emptyHistory = document.getElementById('emptyHistory');
        const history = storage.getQuizHistory();

        if (history.length === 0) {
            if (historyList) historyList.style.display = 'none';
            if (emptyHistory) emptyHistory.style.display = 'block';
            return;
        }

        if (emptyHistory) emptyHistory.style.display = 'none';
        if (historyList) {
            historyList.style.display = 'block';
            historyList.innerHTML = history.map(quiz => {
                const scoreInfo = gamification.getScoreStatus(quiz.score);
                const date = new Date(quiz.timestamp).toLocaleDateString();
                
                return `
                    <div class="quiz-item" onclick="app.showQuizDetails('${quiz.id}')">
                        <div class="quiz-item-info">
                            <h4>${quiz.title}</h4>
                            <div class="quiz-item-meta">
                                <span>${quiz.type === 'mcq' ? 'MCQ' : 'Open-ended'}</span>
                                <span>${quiz.difficulty}</span>
                                <span>${date}</span>
                            </div>
                        </div>
                        <div class="quiz-item-score ${scoreInfo.status}">${quiz.score}%</div>
                    </div>
                `;
            }).join('');
        }
    }

    updateStats() {
        const stats = storage.getQuizStats();
        
        const totalQuizzes = document.getElementById('totalQuizzes');
        const averageScore = document.getElementById('averageScore');
        const currentStreak = document.getElementById('currentStreak');
        const bestScore = document.getElementById('bestScore');

        if (totalQuizzes) totalQuizzes.textContent = stats.totalQuizzes;
        if (averageScore) averageScore.textContent = stats.averageScore + '%';
        if (currentStreak) currentStreak.textContent = stats.currentStreak;
        if (bestScore) bestScore.textContent = stats.bestScore + '%';
    }

    filterHistory() {
        const typeFilter = document.getElementById('typeFilter').value;
        const scoreFilter = document.getElementById('scoreFilter').value;
        const filteredHistory = storage.getFilteredHistory(typeFilter, scoreFilter);
        
        const historyList = document.getElementById('historyList');
        if (historyList) {
            historyList.innerHTML = filteredHistory.map(quiz => {
                const scoreInfo = gamification.getScoreStatus(quiz.score);
                const date = new Date(quiz.timestamp).toLocaleDateString();
                
                return `
                    <div class="quiz-item" onclick="app.showQuizDetails('${quiz.id}')">
                        <div class="quiz-item-info">
                            <h4>${quiz.title}</h4>
                            <div class="quiz-item-meta">
                                <span>${quiz.type === 'mcq' ? 'MCQ' : 'Open-ended'}</span>
                                <span>${quiz.difficulty}</span>
                                <span>${date}</span>
                            </div>
                        </div>
                        <div class="quiz-item-score ${scoreInfo.status}">${quiz.score}%</div>
                    </div>
                `;
            }).join('');
        }
    }

    showQuizDetails(quizId) {
        const quiz = storage.getQuizById(quizId);
        if (!quiz) return;

        const modal = document.getElementById('quizDetailsModal');
        const title = document.getElementById('modalQuizTitle');
        const content = document.getElementById('quizDetailsContent');

        if (title) title.textContent = quiz.title;
        if (content) {
            const scoreInfo = gamification.getScoreStatus(quiz.score);
            content.innerHTML = `
                <div class="quiz-details">
                    <div class="quiz-meta">
                        <p><strong>Type:</strong> ${quiz.type === 'mcq' ? 'Multiple Choice' : 'Open-ended'}</p>
                        <p><strong>Difficulty:</strong> ${quiz.difficulty}</p>
                        <p><strong>Score:</strong> <span class="score-${scoreInfo.status}">${quiz.score}%</span></p>
                        <p><strong>Date:</strong> ${new Date(quiz.timestamp).toLocaleString()}</p>
                    </div>
                    <div class="quiz-questions">
                        <h4>Questions & Answers</h4>
                        ${quiz.gradedResults.map((result, index) => `
                            <div class="detail-question">
                                <h5>Question ${index + 1}</h5>
                                <p><strong>Question:</strong> ${result.question}</p>
                                <p><strong>Your Answer:</strong> ${result.userAnswer || 'No answer'}</p>
                                ${result.correctAnswer !== undefined ? `<p><strong>Correct Answer:</strong> ${result.correctAnswer}</p>` : ''}
                                ${result.modelAnswer ? `<p><strong>Model Answer:</strong> ${result.modelAnswer}</p>` : ''}
                                ${result.explanation ? `<p><strong>Explanation:</strong> ${result.explanation}</p>` : ''}
                                ${result.feedback ? `<p><strong>Feedback:</strong> ${result.feedback}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        this.showModal('quizDetailsModal');
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all quiz history? This action cannot be undone.')) {
            storage.clearQuizHistory();
            this.displayHistory();
            this.updateStats();
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
            modal.setAttribute('aria-hidden', 'false');
            
            if (!this.modalClickHandler) {
                this.modalClickHandler = (e) => {
                    if (e.target.classList.contains('modal')) {
                        this.hideModal(modalId);
                    }
                };
            }
            modal.addEventListener('click', this.modalClickHandler);
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
            if (this.modalClickHandler) {
                modal.removeEventListener('click', this.modalClickHandler);
            }
        }
    }
}

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    const userMessage = 'An unexpected error occurred. Please refresh the page and try again.';
    if (event.error && event.error.message) {
        alert(userMessage);
    }
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    alert('An error occurred while processing your request. Please try again.');
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal.show');
        modals.forEach(modal => {
            if (window.app) {
                window.app.hideModal(modal.id);
            }
        });
    }
});

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.app = new QuizApp();
        
        const currentPage = window.location.pathname.split('/').pop().replace('.html', '') || 'index';
        
        switch (currentPage) {
            case 'quiz-take':
                app.loadQuizTaking();
                break;
            case 'results':
                app.loadResults();
                break;
            case 'history':
                app.loadHistory();
                break;
        }
    } catch (error) {
        console.error('Failed to initialize app:', error);
        alert('Failed to load the application. Please refresh the page.');
    }
});
