import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TrainerDashboard from './components/TrainerDashboard';
import StudentQuiz from './components/StudentQuiz';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
        <header className="bg-blue-600 text-white p-4 shadow-md">
          <div className="max-w-5xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold tracking-wide">AI Quiz Platform</h1>
          </div>
        </header>

        <main className="flex-grow p-6 flex justify-center w-full">
          <Routes>
            <Route path="/" element={<TrainerDashboard />} />
            <Route path="/quiz/:id" element={<StudentQuiz />} />
          </Routes>
        </main>

        <footer className="bg-gray-800 text-gray-300 text-center p-3 text-sm">
          &copy; {new Date().getFullYear()} AI Quiz Platform. All rights reserved.
        </footer>
      </div>
    </Router>
  );
}

export default App;
