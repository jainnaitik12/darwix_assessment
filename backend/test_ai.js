require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  try {
    const list = await ai.models.generateContent({ model: 'gemini-2.0-flash', contents: 'Hello' });
    console.log(list.text);
  } catch (e) {
    console.error(e);
  }
}
test();
