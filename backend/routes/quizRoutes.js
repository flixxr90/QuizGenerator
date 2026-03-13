const express = require("express");
const router = express.Router();

const generateQuiz = require("../utils/Generatequiz");
const quizController = require("../controllers/quizController");
const Quiz = require('../models/Quiz');

router.post("/generate", async (req, res) => {
    try {
        const { topic, number } = req.body;
        const questions = await generateQuiz(topic, number);

        const quiz = new Quiz({
          topic,
          questions,
          timeLimit: 10
        });

        const savedQuiz = await quiz.save();

        res.status(201).json({
            message: "Quiz created successfully",
            quiz: savedQuiz
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error generating quiz" });
    }
});

// Add missing Student Quiz endpoints from controller
router.get("/:id", quizController.getQuizDetails);
router.post("/:id/submit", quizController.submitQuiz);

module.exports = router;