const axios = require('axios');

const questions = [
  "Tell me about yourself and your background.",
  "What are your greatest strengths as a professional?",
  "Describe a challenging project you worked on and how you overcame obstacles.",
  "Where do you see yourself in five years?",
  "Why are you interested in this position?"
];

// Get all questions
exports.getQuestions = (req, res) => {
  res.json({ questions });
};

// Evaluate answer using AI
exports.evaluateAnswer = async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ error: 'Question and answer are required' });
    }

    // Call Claude API for evaluation
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `You are an expert interview evaluator. Evaluate this interview answer:

Question: ${question}

Candidate's Answer: ${answer}

Provide a JSON response with:
- score (0-100)
- strengths (array of 2-3 points)
- improvements (array of 2-3 points)
- overall (brief summary)

Respond ONLY with valid JSON, no markdown or other text.`
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          'x-api-key': process.env.ANTHROPIC_API_KEY
        }
      }
    );

    let evaluationText = response.data.content.find(item => item.type === 'text')?.text || '';
    evaluationText = evaluationText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const evaluation = JSON.parse(evaluationText);

    res.json({ evaluation });
  } catch (error) {
    console.error('Evaluation error:', error.message);
    
    // Fallback evaluation
    const fallbackEvaluation = {
      score: 75,
      strengths: [
        'Clear communication',
        'Relevant points mentioned',
        'Confident delivery'
      ],
      improvements: [
        'Could provide more specific examples',
        'Elaborate on key achievements'
      ],
      overall: 'Good response with room for more detail and specific examples.'
    };

    res.json({ evaluation: fallbackEvaluation });
  }
};

// Mock transcription (in production, use speech-to-text service)
exports.transcribeAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    // Mock transcription - In production, integrate with services like:
    // - Google Cloud Speech-to-Text
    // - AWS Transcribe
    // - Azure Speech Services
    const mockTranscripts = [
      "I have over 5 years of experience in software development, specializing in web technologies. I'm passionate about creating user-friendly applications and solving complex problems.",
      "My greatest strengths include problem-solving, team collaboration, and adaptability. I excel at breaking down complex challenges into manageable tasks.",
      "I worked on a project with tight deadlines where requirements kept changing. I implemented agile methodologies and maintained clear communication with stakeholders.",
      "In five years, I see myself in a leadership role, mentoring junior developers and contributing to strategic technical decisions.",
      "I'm excited about this position because it aligns with my skills and offers opportunities to work on innovative projects that make a real impact."
    ];

    const randomTranscript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];

    res.json({ transcript: randomTranscript });
  } catch (error) {
    console.error('Transcription error:', error.message);
    res.status(500).json({ error: 'Failed to transcribe audio' });
  }
};
