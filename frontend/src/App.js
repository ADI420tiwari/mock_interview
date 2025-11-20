import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Mic, MicOff, Play, Pause, RotateCcw, CheckCircle, Clock, User } from 'lucide-react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [allAnswers, setAllAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const speechSynthesisRef = useRef(null);

  const avatarStates = {
    idle: "M50,30 Q45,35 50,40 Q55,35 50,30 M35,45 Q35,50 40,50 M60,50 Q65,50 65,45",
    speaking: "M50,30 Q45,35 50,42 Q55,35 50,30 M35,45 Q35,52 40,52 M60,52 Q65,52 65,45"
  };

  useEffect(() => {
    fetchQuestions();
    return () => {
      if (speechSynthesisRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/interview/questions`);
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      // Fallback questions
      setQuestions([
        "Tell me about yourself and your background.",
        "What are your greatest strengths as a professional?",
        "Describe a challenging project you worked on and how you overcame obstacles.",
        "Where do you see yourself in five years?",
        "Why are you interested in this position?"
      ]);
    }
  };

  const speakQuestion = (questionText) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(questionText);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      
      speechSynthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startInterview = () => {
    setInterviewStarted(true);
    setCurrentQuestion(0);
    speakQuestion(questions[0]);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      alert('Microphone access denied. Please allow microphone access to record your answer.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const evaluateAnswer = async () => {
    if (!audioBlob) return;
    
    setIsEvaluating(true);
    setLoading(true);

    try {
      // Step 1: Transcribe audio
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');

      const transcribeResponse = await axios.post(
        `${API_BASE_URL}/interview/transcribe`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      const transcribedText = transcribeResponse.data.transcript;
      setTranscript(transcribedText);

      // Step 2: Evaluate the answer
      const evaluateResponse = await axios.post(`${API_BASE_URL}/interview/evaluate`, {
        question: questions[currentQuestion],
        answer: transcribedText
      });

      const evalData = evaluateResponse.data.evaluation;
      setEvaluation(evalData);
      setAllAnswers([...allAnswers, {
        question: questions[currentQuestion],
        transcript: transcribedText,
        evaluation: evalData
      }]);
    } catch (error) {
      console.error('Evaluation error:', error);
      alert('Error evaluating answer. Please try again.');
    } finally {
      setIsEvaluating(false);
      setLoading(false);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setAudioBlob(null);
      setEvaluation(null);
      setTranscript('');
      speakQuestion(questions[currentQuestion + 1]);
    } else {
      setShowResults(true);
    }
  };

  const resetInterview = () => {
    setInterviewStarted(false);
    setCurrentQuestion(0);
    setAudioBlob(null);
    setEvaluation(null);
    setTranscript('');
    setShowResults(false);
    setAllAnswers([]);
    window.speechSynthesis.cancel();
  };

  const averageScore = allAnswers.length > 0 
    ? Math.round(allAnswers.reduce((sum, a) => sum + a.evaluation.score, 0) / allAnswers.length)
    : 0;

  if (questions.length === 0) {
    return <div className="app"><div className="container">Loading...</div></div>;
  }

  if (showResults) {
    return (
      <div className="app">
        <div className="container">
          <div className="card">
            <div className="results-header">
              <CheckCircle size={64} color="#10b981" />
              <h1>Interview Complete!</h1>
              <div className="score">{averageScore}%</div>
              <p>Overall Performance Score</p>
            </div>

            <div className="results-content">
              {allAnswers.map((answer, idx) => (
                <div key={idx} className="result-card">
                  <h3>Question {idx + 1}</h3>
                  <p className="result-question">{answer.question}</p>
                  
                  <div className="result-transcript">
                    <strong>Your Answer:</strong>
                    <p>{answer.transcript}</p>
                  </div>

                  <div className="feedback-grid">
                    <div className="feedback-section">
                      <h4>Strengths</h4>
                      <ul>
                        {answer.evaluation.strengths.map((s, i) => (
                          <li key={i}>✓ {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="feedback-section">
                      <h4>Improvements</h4>
                      <ul>
                        {answer.evaluation.improvements.map((imp, i) => (
                          <li key={i}>→ {imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="overall-feedback">
                    <p>{answer.evaluation.overall}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="actions">
              <button onClick={resetInterview} className="btn btn-primary">
                <RotateCcw size={20} />
                Start New Interview
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!interviewStarted) {
    return (
      <div className="app">
        <div className="container">
          <div className="card welcome-card">
            <div className="avatar-container">
              <svg className="avatar avatar-large" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="#7c3aed" />
                <circle cx="35" cy="45" r="5" fill="white" />
                <circle cx="65" cy="45" r="5" fill="white" />
                <path d={avatarStates.idle} stroke="white" strokeWidth="3" fill="none" />
              </svg>
            </div>
            
            <h1>AI Mock Interview</h1>
            <p className="subtitle">
              Practice your interview skills with an AI interviewer. Get instant feedback and improve your responses.
            </p>
            
            <div className="features">
              <h3>What to expect:</h3>
              <ul className="features-list">
                <li>
                  <Clock size={20} />
                  {questions.length} interview questions
                </li>
                <li>
                  <User size={20} />
                  Voice delivery of questions
                </li>
                <li>
                  <Mic size={20} />
                  Audio recording of your answers
                </li>
                <li>
                  <CheckCircle size={20} />
                  AI-powered evaluation and feedback
                </li>
              </ul>
            </div>

            <button onClick={startInterview} className="btn btn-primary btn-large">
              Start Interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <div className="card">
          <div className="header">
            <div className="header-left">
              <User size={24} />
              <span>AI Interviewer</span>
            </div>
            <div className="header-right">
              <Clock size={20} />
              <span>Question {currentQuestion + 1} of {questions.length}</span>
            </div>
          </div>

          <div className="content">
            <div className="avatar-container">
              <svg className={`avatar ${isSpeaking ? 'speaking' : ''}`} viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="#7c3aed" />
                <circle cx="35" cy="45" r="5" fill="white" />
                <circle cx="65" cy="45" r="5" fill="white" />
                <path d={isSpeaking ? avatarStates.speaking : avatarStates.idle} stroke="white" strokeWidth="3" fill="none" />
              </svg>
            </div>

            <div className="question-box">
              <p className="question">{questions[currentQuestion]}</p>
              <button
                onClick={() => speakQuestion(questions[currentQuestion])}
                disabled={isSpeaking}
                className="btn btn-secondary"
              >
                {isSpeaking ? <Pause size={20} /> : <Play size={20} />}
                {isSpeaking ? 'Speaking...' : 'Replay Question'}
              </button>
            </div>

            <div className="actions">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`btn btn-record ${isRecording ? 'recording' : ''}`}
              >
                {isRecording ? <MicOff size={24} /> : <Mic size={24} />}
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </button>

              {audioBlob && !evaluation && (
                <button onClick={evaluateAnswer} disabled={isEvaluating} className="btn btn-evaluate">
                  {isEvaluating ? 'Evaluating...' : 'Evaluate Answer'}
                </button>
              )}
            </div>

            {transcript && (
              <div className="transcript-box">
                <h3>Your Answer (Transcript):</h3>
                <p>{transcript}</p>
              </div>
            )}

            {evaluation && (
              <div className="evaluation-box">
                <div className="evaluation-header">
                  <h3>Evaluation</h3>
                  <div className="score">{evaluation.score}%</div>
                </div>

                <div className="feedback-grid">
                  <div className="feedback-section">
                    <h4>
                      <CheckCircle size={20} />
                      Strengths
                    </h4>
                    <ul>
                      {evaluation.strengths.map((strength, idx) => (
                        <li key={idx}>✓ {strength}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="feedback-section">
                    <h4>Areas to Improve</h4>
                    <ul>
                      {evaluation.improvements.map((improvement, idx) => (
                        <li key={idx}>→ {improvement}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="overall-feedback">
                  <h4>Overall Feedback</h4>
                  <p>{evaluation.overall}</p>
                </div>

                <button onClick={nextQuestion} className="btn btn-primary">
                  {currentQuestion < questions.length - 1 ? 'Next Question' : 'View Results'}
                </button>
              </div>
            )}
          </div>
        </div>

        <button onClick={resetInterview} className="btn btn-link">
          <RotateCcw size={20} />
          Restart Interview
        </button>
      </div>
    </div>
  );
}

export default App;
