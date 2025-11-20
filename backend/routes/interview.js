const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

// Get interview questions
router.get('/questions', interviewController.getQuestions);

// Evaluate answer
router.post('/evaluate', interviewController.evaluateAnswer);

// Upload and transcribe audio
router.post('/transcribe', upload.single('audio'), interviewController.transcribeAudio);

module.exports = router;
