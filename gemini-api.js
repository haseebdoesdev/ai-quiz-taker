class GeminiAPI {
    constructor() {
        this.apiKey = null;
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
    }

    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }

    validateApiKey(apiKey) {
        return apiKey && apiKey.length > 20 && apiKey.startsWith('AIzaSy');
    }

    async makeRequest(prompt) {
        if (!this.apiKey) {
            throw new Error('API key not set. Please configure your Gemini API key.');
        }

        try {
            const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }]
                })
            });

            if (!response.ok) {
                if (response.status === 400) {
                    throw new Error('Invalid API key or request format');
                } else if (response.status === 429) {
                    throw new Error('API rate limit exceeded. Please try again later.');
                } else {
                    throw new Error(`API request failed: ${response.statusText}`);
                }
            }

            const data = await response.json();
            
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error('Invalid response from API');
            }

            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            if (error.message.includes('fetch')) {
                throw new Error('Network error. Please check your internet connection.');
            }
            throw error;
        }
    }

    async generateQuiz(content, type, difficulty, questionCount) {
        if (!content || content.trim().length < 50) {
            throw new Error('Content is too short. Please provide at least 50 characters.');
        }

        const countInstruction = questionCount === 'auto' 
            ? 'Determine an appropriate number of questions (between 5-15) based on content length.'
            : `Generate exactly ${questionCount} questions.`;

        const prompt = type === 'mcq' 
            ? `Create a multiple choice quiz from the following content.
${countInstruction}
Difficulty: ${difficulty}

Content:
${content}

Return ONLY valid JSON in this exact format (no markdown, no code blocks):
{
  "title": "Quiz Title",
  "questions": [
    {
      "question": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}

Important: correctAnswer must be the index (0-3) of the correct option.`
            : `Create an open-ended quiz from the following content.
${countInstruction}
Difficulty: ${difficulty}

Content:
${content}

Return ONLY valid JSON in this exact format (no markdown, no code blocks):
{
  "title": "Quiz Title",
  "questions": [
    {
      "question": "Question text?",
      "modelAnswer": "Expected answer or key points"
    }
  ]
}`;

        try {
            const response = await this.makeRequest(prompt);
            const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
            const quizData = JSON.parse(cleanedResponse);
            
            if (!quizData.questions || quizData.questions.length === 0) {
                throw new Error('No questions generated');
            }

            if (type === 'mcq') {
                quizData.questions.forEach((q, idx) => {
                    if (!q.options || q.options.length < 2) {
                        throw new Error(`Question ${idx + 1} has invalid options`);
                    }
                    if (typeof q.correctAnswer !== 'number') {
                        throw new Error(`Question ${idx + 1} has invalid correctAnswer`);
                    }
                });
            }

            return quizData;
        } catch (error) {
            if (error instanceof SyntaxError) {
                throw new Error('Failed to parse quiz data. Please try again.');
            }
            throw error;
        }
    }

    async gradeQuiz(questions, userAnswers, type) {
        if (type === 'mcq') {
            return this.gradeMCQ(questions, userAnswers);
        } else {
            return await this.gradeOpenEnded(questions, userAnswers);
        }
    }

    gradeMCQ(questions, userAnswers) {
        let correctCount = 0;
        const results = questions.map((question, index) => {
            const userAnswer = userAnswers[index];
            const isCorrect = userAnswer === question.correctAnswer;
            
            if (isCorrect) correctCount++;

            return {
                question: question.question,
                userAnswer: userAnswer !== null && userAnswer !== undefined 
                    ? question.options[userAnswer] 
                    : 'No answer provided',
                correctAnswer: question.options[question.correctAnswer],
                isCorrect: isCorrect,
                explanation: question.explanation || null
            };
        });

        const score = Math.round((correctCount / questions.length) * 100);

        return {
            score: score,
            correctAnswers: correctCount,
            totalQuestions: questions.length,
            results: results
        };
    }

    async gradeOpenEnded(questions, userAnswers) {
        const gradingPrompts = questions.map((question, index) => {
            const userAnswer = userAnswers[index] || 'No answer provided';
            
            return `
Question: ${question.question}
Model Answer: ${question.modelAnswer}
Student Answer: ${userAnswer}

Grade this answer on a scale of 0-10 and provide feedback.
Return ONLY valid JSON (no markdown, no code blocks):
{
  "score": 8,
  "feedback": "Brief feedback here"
}`;
        });

        try {
            const results = await Promise.all(
                gradingPrompts.map(async (prompt, index) => {
                    try {
                        const response = await this.makeRequest(prompt);
                        const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
                        const grading = JSON.parse(cleanedResponse);
                        
                        return {
                            question: questions[index].question,
                            userAnswer: userAnswers[index] || 'No answer provided',
                            modelAnswer: questions[index].modelAnswer,
                            score: Math.min(10, Math.max(0, grading.score || 0)),
                            feedback: grading.feedback || 'No feedback provided'
                        };
                    } catch (error) {
                        return {
                            question: questions[index].question,
                            userAnswer: userAnswers[index] || 'No answer provided',
                            modelAnswer: questions[index].modelAnswer,
                            score: 5,
                            feedback: 'Unable to grade this answer automatically. Manual review recommended.'
                        };
                    }
                })
            );

            const totalScore = results.reduce((sum, r) => sum + r.score, 0);
            const averageScore = Math.round((totalScore / (results.length * 10)) * 100);
            const correctAnswers = results.filter(r => r.score >= 7).length;

            return {
                score: averageScore,
                correctAnswers: correctAnswers,
                totalQuestions: questions.length,
                results: results
            };
        } catch (error) {
            throw new Error('Failed to grade quiz: ' + error.message);
        }
    }
}

const geminiAPI = new GeminiAPI();

