const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  timeLimit: { type: Number, default: 10 }, // 10 minutes by default
  questions: [
    {
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctAnswer: { type: String, required: true }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quiz', quizSchema);
