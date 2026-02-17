
import { GoogleGenAI, Type } from "@google/genai";
import { TransformationResult } from "../types";

export class GeminiService {
  async transformCode(htmlCode: string, cssCode: string): Promise<TransformationResult> {
    // Создаем экземпляр прямо перед вызовом для актуальности ключа
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
      You are a world-class React engineer. 
      Analyze the following HTML and CSS code and transform it into a modern, production-ready React component using Tailwind CSS for styling.
      
      Requirements:
      1. Convert HTML structure to functional React components.
      2. Map CSS classes and styles to Tailwind CSS utility classes.
      3. Use Lucide-React icons where appropriate.
      4. Ensure the output is a single, self-contained TSX file content.

      HTML:
      ${htmlCode}
      CSS:
      ${cssCode}
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reactCode: { type: Type.STRING, description: 'The generated React code.' },
              explanation: { type: Type.STRING, description: 'Detailed explanation of choices.' },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'UI/UX suggestions.' },
              components: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Extracted components.' }
            },
            required: ['reactCode', 'explanation', 'suggestions', 'components'],
          },
          thinkingConfig: { thinkingBudget: 16000 }
        },
      });

      // Используем свойство .text напрямую
      const jsonStr = response.text || '{}';
      return JSON.parse(jsonStr) as TransformationResult;
    } catch (error) {
      console.error("Gemini Analytical Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
