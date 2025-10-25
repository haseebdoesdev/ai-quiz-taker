# 🧠 AI Quiz Taker

An intelligent quiz generation and grading application powered by Google's Gemini AI. Transform any text content into interactive quizzes with automated grading, progress tracking, and gamification features.

![AI Quiz Taker](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)

## ✨ Features

### 🎯 Quiz Generation
- **Multiple Choice Questions (MCQ)**: Automatically generate MCQs with 4 options
- **Open-ended Questions**: Create essay-style questions with AI-powered grading
- **Customizable Difficulty**: Choose between Easy, Medium, and Hard difficulty levels
- **Flexible Question Count**: Auto-generate or specify custom number of questions (1-20)

### 🤖 AI-Powered Grading
- **Instant MCQ Grading**: Immediate feedback for multiple choice questions
- **Intelligent Essay Grading**: AI evaluates open-ended answers with detailed feedback
- **Score Analysis**: Get comprehensive scoring with percentage and status
- **Model Answers**: Compare your answers with AI-generated model answers

### 🏆 Gamification
- **Achievement System**: Unlock 8+ achievements as you progress
- **Streak Tracking**: Maintain your quiz-taking streak
- **Progress Statistics**: Track total quizzes, average score, and best performance
- **Visual Feedback**: Confetti animations for high scores and streak celebrations

### 📊 History & Analytics
- **Complete Quiz History**: Review all past quizzes with detailed results
- **Advanced Filtering**: Filter by quiz type, score range, and date
- **Detailed Review**: View questions, your answers, and correct answers
- **Statistics Dashboard**: Monitor your learning progress over time

### ⚙️ Additional Features
- **Data Management**: Export and import your quiz data
- **Offline Storage**: All data stored locally using localStorage
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Accessibility**: Full keyboard navigation and screen reader support
- **Dark/Light Themes**: Beautiful gradient interface

## 🚀 Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Google Gemini API key ([Get it here](https://makersuite.google.com/app/apikey))

### Installation

1. **Clone or download the repository**
   ```bash
   git clone https://github.com/yourusername/ai-quiz-taker.git
   cd ai-quiz-taker
   ```

2. **Open the application**
   - Simply open `index.html` in your web browser
   - No build process or server required!

3. **Configure API Key**
   - On first launch, you'll be prompted to enter your Gemini API key
   - Or access Settings from the home page to add/update your API key

## 📖 Usage Guide

### Creating a Quiz

1. **Start New Quiz**
   - Click "Start New Quiz" from the home page
   - Paste or type your content (minimum 50 characters)

2. **Configure Quiz Settings**
   - **Quiz Type**: Choose MCQ or Open-ended
   - **Difficulty**: Select Easy, Medium, or Hard
   - **Question Count**: Auto or Custom (1-20)

3. **Generate Quiz**
   - Click "Generate Quiz" and wait for AI to create questions
   - The AI analyzes your content and generates relevant questions

### Taking a Quiz

1. **Answer Questions**
   - Navigate using Previous/Next buttons
   - Track progress with the question navigation grid
   - Questions automatically save as you answer

2. **Submit for Grading**
   - Review all answers using the question navigation
   - Click "Submit Quiz" when ready
   - AI grades your answers and provides feedback

### Reviewing Results

1. **View Score**
   - See your percentage score and performance status
   - Check detailed results for each question
   - Read AI-generated feedback and explanations

2. **Take Action**
   - **Retry Quiz**: Generate a new quiz with the same content
   - **Review Answers**: View detailed answer breakdown
   - **New Quiz**: Start fresh with different content
   - **Go Home**: Return to the main page

### Managing History

1. **Access History**
   - View all completed quizzes
   - See statistics: Total Quizzes, Average Score, Streak, Best Score

2. **Filter Results**
   - Filter by quiz type (MCQ/Open-ended)
   - Filter by score range (Pass/Average/Fail)

3. **View Details**
   - Click any quiz to see full details
   - Review questions, answers, and feedback

## 🗂️ Project Structure

```
ai-quiz-taker/
├── index.html              # Home page
├── quiz-setup.html         # Quiz creation page
├── quiz-take.html          # Quiz taking interface
├── results.html            # Results and review page
├── history.html            # Quiz history and statistics
├── styles.css              # All styling
├── app.js                  # Main application logic
├── gemini-api.js           # Gemini API integration
├── gamification.js         # Achievements and gamification
├── storage.js              # LocalStorage management
└── README.md               # This file
```

## 🛠️ Technologies Used

- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with gradients, animations, and responsive design
- **Vanilla JavaScript**: No frameworks, pure ES6+ JavaScript
- **Google Gemini API**: AI-powered content generation and grading
- **LocalStorage API**: Client-side data persistence

## 🔑 API Key Setup

### Getting Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key
5. Paste it in the AI Quiz Taker settings

### API Key Security

- Your API key is stored locally in your browser
- Never shared with any third-party services
- Data export excludes sensitive information
- Consider using API key restrictions in Google Cloud Console

## 🎮 Achievements

Unlock achievements as you progress:

- 🎯 **Getting Started**: Complete your first quiz
- 💯 **Perfectionist**: Score 100% on any quiz
- 🔥 **On Fire**: Pass 5 quizzes in a row
- ⚡ **Unstoppable**: Pass 10 quizzes in a row
- 👑 **Quiz Master**: Complete 50 quizzes
- ⭐ **High Scorer**: Achieve 95% average score
- 📚 **Dedicated Learner**: Complete 100 quizzes
- 🎖️ **Consistent Performer**: Pass 20 quizzes in a row

## 📱 Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 90+     | ✅ Fully Supported |
| Firefox | 88+     | ✅ Fully Supported |
| Safari  | 14+     | ✅ Fully Supported |
| Edge    | 90+     | ✅ Fully Supported |

## ⚡ Performance

- **No Server Required**: Runs entirely in the browser
- **Fast Loading**: Minimal dependencies, optimized assets
- **Efficient Storage**: Smart data management with 100-quiz limit
- **Responsive UI**: Smooth animations and transitions

## 🔒 Privacy & Data

- **Local Storage Only**: All data stored in your browser
- **No Tracking**: No analytics or user tracking
- **No Server**: No data sent to external servers (except Gemini API)
- **Exportable Data**: Full control over your quiz data

## 🐛 Troubleshooting

### API Key Issues
- **Invalid API Key**: Ensure your key starts with "AIzaSy"
- **API Rate Limit**: Wait a few minutes and try again
- **Network Error**: Check your internet connection

### Storage Issues
- **Storage Full**: Clear browser cache or export/delete old quizzes
- **Data Not Saving**: Check browser privacy settings
- **Quota Exceeded**: Automatic limit of 100 quizzes enforced

### Quiz Generation Issues
- **Content Too Short**: Provide at least 50 characters
- **Generation Failed**: Try simpler content or reduce question count
- **Timeout**: Check API key and internet connection

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Future Enhancements

- [ ] Multiple API provider support (OpenAI, Claude, etc.)
- [ ] Collaborative quiz sharing
- [ ] Timed quiz mode
- [ ] Question bank and templates
- [ ] PDF content import
- [ ] Study mode with spaced repetition
- [ ] Leaderboards and social features
- [ ] Custom themes

## 📄 License

This project is licensed under the MIT License - see below for details:

```
MIT License

Copyright (c) 2025 AI Quiz Taker

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🙏 Acknowledgments

- Google Gemini API for AI capabilities
- Icons and emojis for visual elements
- Open source community for inspiration

## 📧 Support

If you encounter any issues or have questions:

1. Check the Troubleshooting section above
2. Review existing GitHub issues
3. Create a new issue with detailed information
4. Contact: abdlhaseeb17@gmail.com

## ⭐ Show Your Support

If you find this project useful, please consider:
- Giving it a ⭐ on GitHub
- Sharing it with others
- Contributing to the codebase
- Reporting bugs and suggesting features

---

Happy Learning! 🎓

