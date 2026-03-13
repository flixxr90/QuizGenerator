const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const { GoogleGenAI } = require('@google/genai');
const nodemailer = require('nodemailer');

let ai;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
}

const generateAIQuiz = async (topic) => {
  if (!process.env.GEMINI_API_KEY) {
    console.log("No GEMINI_API_KEY provided. Using mock data.");
    return [
      {
        question: `Mock Question 1 about ${topic}?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option A"
      },
      {
        question: `Mock Question 2 about ${topic}?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option B"
      }
    ]; // Add more if needed. The real API will return 10.
  }

  const prompt = `Generate a JSON object containing an array 'questions' with exactly 10 multiple-choice questions about '${topic}'. Each question should have keys: 'question' (string), 'options' (array of exactly 4 strings), and 'correctAnswer' (string exactly matching one of the options). Return only valid JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsedResponse = JSON.parse(response.text);
    return parsedResponse.questions;
  } catch (error) {
    console.error("Gemini AI error:", error);
    throw new Error("Failed to generate quiz from AI.");
  }
};

const sendEmailResult = async (email, name, score, total) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`Mock Email sent to ${email}. Score: ${score}/${total}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Your Quiz Results: ${score}/${total}`,
    text: `Hello ${name},\n\nYou have completed the quiz. Your score is ${score} out of ${total}.\n\nThank you!`
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email successfully sent to ${email}`);
  } catch (error) {
    console.error("Failed to send email:", error);
  }
};

exports.createQuiz = async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ error: "Topic is required" });

    const questions = await generateAIQuiz(topic);
    
    // Fallback to ensuring exactly 10 mock questions if mock is used
    let finalQuestions = questions;
    if (finalQuestions.length < 10 && !process.env.GEMINI_API_KEY) {
        finalQuestions = Array.from({ length: 10 }).map((_, i) => ({
            question: `Mock Question ${i+1} about ${topic}?`,
            options: ["Option A", "Option B", "Option C", "Option D"],
            correctAnswer: "Option A"
        }));
    }

    const quiz = new Quiz({
      topic,
      questions: finalQuestions,
      timeLimit: 10 // 10 minutes
    });

    const savedQuiz = await quiz.save();
    res.status(201).json({ message: "Quiz created successfully", quiz: savedQuiz });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error creating quiz" });
  }
};

exports.getQuizDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    // Ensure we don't send correct answers to the client if we want it completely secure.
    // For simplicity, we are sending it here, but in production, we should map that out.
    // We will strip it out for student view.
    const secureQuiz = {
      _id: quiz._id,
      topic: quiz.topic,
      timeLimit: quiz.timeLimit,
      questions: quiz.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options
      }))
    };

    res.status(200).json(secureQuiz);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching quiz" });
  }
};

exports.submitQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentName, studentEmail, studentAnswers } = req.body;
    
    const quiz = await Quiz.findById(id);
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    let score = 0;
    const resultAnswers = [];

    quiz.questions.forEach((q, index) => {
      const selectedAnswer = studentAnswers[index] || "";
      const isCorrect = (selectedAnswer === q.correctAnswer);
      if (isCorrect) score++;

      resultAnswers.push({
        question: q.question,
        selectedAnswer,
        isCorrect,
        correctAnswer: q.correctAnswer
      });
    });

    const result = new Result({
      quizId: id,
      studentName,
      studentEmail,
      score,
      totalQuestions: quiz.questions.length,
      answers: resultAnswers
    });

    await result.save();
    
    // background email processing
    sendEmailResult(studentEmail, studentName, score, quiz.questions.length);

    res.status(200).json({ message: "Quiz submitted successfully", score: score, total: quiz.questions.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error submitting quiz" });
  }
};
