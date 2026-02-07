
import { GoogleGenAI, Type } from "@google/genai";
import { TransformationResult } from "../types";

export class GeminiService {
  async transformCode(htmlCode: string, cssCode: string): Promise<TransformationResult> {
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
              reactCode: { type: Type.STRING },
              explanation: { type: Type.STRING },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              components: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['reactCode', 'explanation', 'suggestions', 'components'],
          },
          // Правило: при использовании thinkingBudget обязательно указывать maxOutputTokens
          maxOutputTokens: 20000,
          thinkingConfig: { thinkingBudget: 10000 }
        },
      });

      return JSON.parse(response.text || '{}') as TransformationResult;
    } catch (error) {
      console.error("Gemini Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
