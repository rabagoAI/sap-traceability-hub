import { GoogleGenAI, Type } from "@google/genai";
import { ItemStock, Alert } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found. Gemini features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeStockRisks = async (inventory: ItemStock[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "API Key missing. Cannot generate analysis.";

  // Filter for relevant items to reduce token count
  const criticalItems = inventory
    .filter(i => i.currentStock <= i.minStock * 1.5)
    .map(i => ({
      code: i.itemCode,
      desc: i.description,
      stock: i.currentStock,
      min: i.minStock,
      val: i.totalValue
    }));

  if (criticalItems.length === 0) return "Inventory levels look healthy based on current parameters.";

  const prompt = `
    You are a Supply Chain Analyst for a manufacturing company using SAP Business One.
    Analyze the following critical inventory items and provide a strategic summary.
    
    Data:
    ${JSON.stringify(criticalItems.slice(0, 20))}
    
    Please provide:
    1. A summary of the most urgent risks.
    2. Suggested procurement actions.
    3. Potential financial impact if stockouts occur.
    
    Keep the tone professional and concise.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Failed to generate analysis due to an API error.";
  }
};

export const suggestMinStock = async (history: any[]): Promise<any> => {
  const ai = getAiClient();
  if (!ai) return null;

  const prompt = `
    Based on the historical consumption data provided below, suggest a 'Minimum Stock' level and 'Safety Stock' for these items to avoid stockouts while minimizing holding costs.
    Consider volatility in usage if apparent.
    
    Data Sample (Last 10 records):
    ${JSON.stringify(history.slice(0, 10))}

    Return ONLY a JSON array with objects: { itemCode: string, suggestedMin: number, reason: string }.
  `;

  try {
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
         responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                itemCode: { type: Type.STRING },
                suggestedMin: { type: Type.NUMBER },
                reason: { type: Type.STRING }
              }
            }
          }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Suggestion Error:", error);
    return [];
  }
};
