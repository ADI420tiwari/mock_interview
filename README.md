# Mock Interview System

A complete AI-powered mock interview system built with React and Node.js. Practice your interview skills with an AI interviewer that asks questions, records your answers, and provides detailed feedback using Claude AI.

## Features

- 🎤 **Voice-Enabled Interview**: AI interviewer speaks questions using text-to-speech
- 🎙️ **Audio Recording**: Record your answers using your microphone
- 🤖 **AI Evaluation**: Get instant feedback powered by Claude AI
- 📊 **Performance Scoring**: Receive scores and detailed feedback on your answers
- 📈 **Progress Tracking**: View results for all questions at the end
- 💬 **Strengths & Improvements**: Get specific feedback on what you did well and areas to improve

## Project Structure

```
mock-interview-system/
├── backend/
│   ├── server.js                    # Express server
│   ├── routes/
│   │   └── interview.js             # API routes
│   ├── controllers/
│   │   └── interviewController.js   # Business logic
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js                   # Main React component
│   │   ├── App.css                  # Styles
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Anthropic API key (for Claude AI integration)

## Installation

### 1. Clone or Navigate to Project Directory

```bash
cd mock-interview-system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory (already created, just update):
```env
PORT=5000
ANTHROPIC_API_KEY=your_actual_api_key_here
```

**Important:** Replace `your_actual_api_key_here` with your actual Anthropic API key. Get one from [https://console.anthropic.com/](https://console.anthropic.com/)

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application

### Start Backend Server

Open a terminal and run:

```bash
cd backend
npm start
```

The backend server will start on `http://localhost:5000`

For development with auto-reload:
```bash
npm run dev
```

### Start Frontend Application

Open another terminal and run:

```bash
cd frontend
npm start
```

The frontend application will open in your browser at `http://localhost:3000`

## How to Use

1. **Start Interview**: Click the "Start Interview" button on the welcome screen
2. **Listen to Question**: The AI interviewer will speak the question aloud
3. **Record Answer**: Click "Start Recording" and speak your answer
4. **Stop Recording**: Click "Stop Recording" when finished
5. **Get Feedback**: Click "Evaluate Answer" to receive AI-powered feedback
6. **View Results**: After completing all questions, view your overall performance

## Features Explained

### Voice Delivery
- Uses Web Speech API for text-to-speech
- Questions are spoken automatically
- Replay button available for each question

### Audio Recording
- Uses MediaRecorder API
- Records in WAV format
- Requires microphone permission

### AI Evaluation
- Powered by Claude AI (Anthropic)
- Provides:
  - Score (0-100)
  - Strengths (2-3 key points)
  - Areas to improve (2-3 suggestions)
  - Overall feedback summary

### Mock Transcription
- Currently uses mock transcripts for demo purposes
- In production, integrate with:
  - Google Cloud Speech-to-Text
  - AWS Transcribe
  - Azure Speech Services

## API Endpoints

### GET `/api/interview/questions`
Returns the list of interview questions

### POST `/api/interview/evaluate`
Evaluates an answer using Claude AI

**Request Body:**
```json
{
  "question": "Tell me about yourself",
  "answer": "I have 5 years of experience..."
}
```

**Response:**
```json
{
  "evaluation": {
    "score": 85,
    "strengths": ["Clear communication", "Relevant experience"],
    "improvements": ["Add specific examples"],
    "overall": "Strong response with good structure"
  }
}
```

### POST `/api/interview/transcribe`
Transcribes audio to text (mock implementation)

**Request:** Multipart form data with audio file

**Response:**
```json
{
  "transcript": "Transcribed text..."
}
```

## Technologies Used

### Backend
- **Express.js**: Web framework
- **Cors**: Cross-origin resource sharing
- **Multer**: File upload handling
- **Axios**: HTTP client for API calls
- **Dotenv**: Environment variable management

### Frontend
- **React**: UI framework
- **Axios**: HTTP client
- **Lucide React**: Icon library
- **Web Speech API**: Text-to-speech
- **MediaRecorder API**: Audio recording

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Partial support (speech synthesis may vary)

## Troubleshooting

### Microphone Access Denied
- Check browser permissions for microphone access
- Ensure you're using HTTPS (or localhost)

### Backend Connection Error
- Verify backend server is running on port 5000
- Check `.env` file configuration
- Ensure no firewall blocking

### API Rate Limits
- The Claude API has rate limits
- Fallback evaluation is provided if API fails

## Future Enhancements

- [ ] Real speech-to-text integration
- [ ] User authentication and session management
- [ ] Custom question sets
- [ ] Video recording support
- [ ] Multiple language support
- [ ] Interview analytics dashboard
- [ ] Practice by job role/industry

## License

MIT License - feel free to use this project for learning and development.

## Support

For issues or questions, please check:
- Backend logs in terminal
- Browser console for frontend errors
- API key configuration

## Notes

- The current version uses mock transcription. For production, integrate a real speech-to-text service.
- Make sure to keep your Anthropic API key secure and never commit it to version control.
- The `.env` file is included for setup convenience but should be added to `.gitignore` in production.

---

Built with ❤️ using React, Node.js, and Claude AI
