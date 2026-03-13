const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function generateQuiz(topic, number) {
  const prompt = `Generate a JSON array of exactly ${number || 10} multiple-choice questions about '${topic}'. 
Return ONLY valid JSON format, no markdown tags and no text formatting:
[
  {
    "question": "",
    "options": ["","","",""],
    "correctAnswer": ""
  }
]`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch(e) {
    console.error("AI Error:", e);
    throw new Error("Failed to generate or parse AI quiz");
  }
}

module.exports = generateQuiz;