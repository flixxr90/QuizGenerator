import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const StudentQuiz = () => {
  const { id } = useParams();
  const [studentDetails, setStudentDetails] = useState({ name: '', email: '' });
  const [started, setStarted] = useState(false);
  const [quizDetails, setQuizDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes (600 seconds)

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/quiz/${id}`);
        setQuizDetails(response.data);
      } catch (err) {
        console.error("Failed to fetch quiz:", err);
        alert("Quiz not found or error loading quiz.");
      }
    };
    fetchQuiz();
  }, [id]);

  useEffect(() => {
    let timer;
    if (started && !submitted && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && started && !submitted) {
      handleAutoSubmit();
    }
    return () => clearInterval(timer);
  }, [started, submitted, timeLeft]);

  const handleStart = (e) => {
    e.preventDefault();
    if (!studentDetails.name || !studentDetails.email) return;
    setStarted(true);
  };

  const handleAnswerSelect = (questionIndex, selectedOption) => {
    setAnswers({
      ...answers,
      [questionIndex]: selectedOption
    });
  };

  const handleSubmit = async (isAuto = false) => {
    if (!isAuto && !window.confirm("Are you sure you want to submit?")) return;
    
    setLoading(true);
    try {
      const studentAnswers = quizDetails.questions.map((_, index) => answers[index] || "");
      
      const payload = {
        studentName: studentDetails.name,
        studentEmail: studentDetails.email,
        studentAnswers
      };

      await axios.post(`http://localhost:5000/api/quiz/${id}/submit`, payload);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Failed to submit quiz.");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSubmit = () => {
    alert("Time is up! Submitting your answers automatically.");
    handleSubmit(true);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!quizDetails) return <div className="text-xl font-bold p-8">Loading Quiz...</div>;

  if (submitted) {
    return (
      <div className="w-full max-w-2xl self-center bg-white p-10 rounded-xl shadow-lg border border-gray-100 text-center">
        <div className="text-6xl text-green-500 mb-6">✅</div>
        <h2 className="text-3xl font-extrabold text-gray-800 mb-4">Quiz Submitted Successfully!</h2>
        <p className="text-lg text-gray-600 mb-8">
          Thank you, <span className="font-bold">{studentDetails.name}</span>. Your results have been sent to <span className="font-bold">{studentDetails.email}</span>.
        </p>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="w-full max-w-xl self-center bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-4 text-center">Join Quiz</h2>
        <h4 className="text-md text-gray-600 mb-8 text-center bg-blue-50 py-2 rounded">Topic: <span className="font-bold text-blue-700">{quizDetails.topic}</span></h4>
        
        <form onSubmit={handleStart} className="flex flex-col gap-5">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Full Name</label>
            <input
              type="text"
              required
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your name"
              value={studentDetails.name}
              onChange={(e) => setStudentDetails({ ...studentDetails, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Email Address</label>
            <input
              type="email"
              required
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your email to receive results"
              value={studentDetails.email}
              onChange={(e) => setStudentDetails({ ...studentDetails, email: e.target.value })}
            />
          </div>
          
          <button
            type="submit"
            className="mt-4 px-6 py-4 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg text-white transition-all shadow-md transform hover:-translate-y-1"
          >
            Start Quiz (10 Minutes)
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl self-start bg-white p-8 sm:p-12 rounded-xl shadow-lg border border-gray-100 mb-10">
      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg mb-8 shadow-inner border border-gray-200 sticky top-0 z-10">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{quizDetails.topic}</h2>
          <p className="text-sm text-gray-500 mt-1">Student: {studentDetails.name}</p>
        </div>
        <div className={`text-2xl font-mono font-bold px-4 py-2 rounded-lg 
          ${timeLeft < 60 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-blue-100 text-blue-700'}`}>
          ⏳ {formatTime(timeLeft)}
        </div>
      </div>

      <div className="flex flex-col gap-10">
        {quizDetails.questions.map((q, index) => (
          <div key={index} className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              <span className="text-blue-600 mr-2">{index + 1}.</span>
              {q.question}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {q.options.map((option, optIdx) => (
                <label 
                  key={optIdx} 
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all transform hover:-translate-y-1
                    ${answers[index] === option ? 'bg-blue-50 border-blue-500 shadow-sm ring-1 ring-blue-500' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}
                >
                  <input
                    type="radio"
                    name={`question-${index}`}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500 sr-only"
                    value={option}
                    checked={answers[index] === option}
                    onChange={() => handleAnswerSelect(index, option)}
                  />
                  <span className={`ml-3 font-medium text-lg ${answers[index] === option ? 'text-blue-800' : 'text-gray-700'}`}>
                    {option}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => handleSubmit(false)}
        disabled={loading}
        className={`w-full mt-12 py-5 rounded-xl font-extrabold text-xl text-white transition-all shadow-lg
          ${loading ? 'bg-purple-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 transform hover:-translate-y-1'}`}
      >
        {loading ? 'Submitting Answers...' : 'Submit Quiz & Get Results'}
      </button>

    </div>
  );
};

export default StudentQuiz;
