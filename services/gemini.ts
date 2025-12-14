import { GoogleGenAI, Type } from "@google/genai";
import { Product, Sale } from "../types";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY is not set.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const GeminiService = {
  /**
   * Generates a creative description and suggests a category and price for a product name.
   */
  enrichProductDetails: async (productName: string) => {
    const ai = getAIClient();
    if (!ai) return null;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate a product description, suggest a category, and an estimated price for a retail item named "${productName}".`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              category: { type: Type.STRING },
              estimatedPrice: { type: Type.NUMBER },
            },
            required: ["description", "category", "estimatedPrice"],
          },
        },
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini enrichProductDetails error:", error);
      return null;
    }
  },

  /**
   * Analyzes sales data to provide business insights.
   */
  analyzeSales: async (sales: Sale[]) => {
    const ai = getAIClient();
    if (!ai) return null;

    // Prepare a lightweight summary of sales to send to the model to avoid token limits
    const salesSummary = sales.slice(-50).map(s => ({
      date: s.date,
      total: s.total,
      items: s.items.map(i => i.name).join(', ')
    }));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze these recent sales transactions and provide 3 brief, actionable insights for the business owner. Focus on trends, popular items, or revenue opportunities. Data: ${JSON.stringify(salesSummary)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              insights: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      });
      return JSON.parse(response.text).insights;
    } catch (error) {
      console.error("Gemini analyzeSales error:", error);
      return ["Could not generate insights at this time."];
    }
  }
};
