import React, { useState } from 'react';
import axios from 'axios';

const TrainerDashboard = () => {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [quizLink, setQuizLink] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setQuizLink('');
    setError('');

    try {
      // Create quiz with exactly 10 questions and 10 mins duration (backend default handled)
      const response = await axios.post('http://localhost:5000/api/quiz/generate', { topic });
      const quizId = response.data.quiz._id;
      setQuizLink(`${window.location.origin}/quiz/${quizId}`);
    } catch (err) {
      setError('Failed to generate quiz. Make sure the backend is running and API key is set.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(quizLink);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="w-full max-w-xl self-center bg-white p-8 rounded-xl shadow-lg border border-gray-100">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">Trainer Dashboard</h2>
      
      <form onSubmit={handleGenerate} className="flex flex-col gap-5">
        <div>
          <label className="block text-gray-700 font-semibold mb-2">Quiz Topic</label>
          <input
            type="text"
            className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            placeholder="e.g., JavaScript Fundamentals"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !topic.trim()}
          className={`px-6 py-4 rounded-lg font-bold text-lg text-white transition-all 
            ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md transform hover:-translate-y-1'}`}
        >
          {loading ? 'Generating AI Quiz (10 MCQs)...' : 'Generate Quiz'}
        </button>
      </form>

      {error && (
        <div className="mt-6 bg-red-50 text-red-600 border border-red-200 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      )}

      {quizLink && (
        <div className="mt-8 bg-green-50 p-6 rounded-lg border border-green-200">
          <h3 className="text-xl font-bold text-green-800 mb-2">Quiz Created Successfully!</h3>
          <p className="text-green-700 mb-4 text-sm font-medium">Share this link with your students to take the 10-minute test. Results will be emailed to them.</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={quizLink}
              className="w-full p-3 bg-white border border-green-300 rounded-md text-gray-600 text-sm focus:outline-none"
            />
            <button
              onClick={copyToClipboard}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-md font-bold transition shadow-sm"
            >
              Copy
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;
