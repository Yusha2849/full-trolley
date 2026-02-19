
import { GoogleGenAI } from "@google/genai";

/**
 * We instantiate the AI client inside the functions to ensure we always 
 * use the most up-to-date process.env.API_KEY injected into the environment.
 */

export const getShoppingSuggestions = async (currentCart: string[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Given these items in a grocery cart: ${currentCart.join(', ')}, suggest 3 related items I might have forgotten. Respond in a brief friendly list.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini suggestion error:", error);
    return "Check out our daily specials!";
  }
};

export const getSearchSuggestions = async (query: string) => {
  if (!query || query.length < 2) return [];
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `User is searching for "${query}" in a grocery app. Provide 5 relevant search terms or common grocery items as a simple comma-separated list. No preamble.`,
    });
    return response.text.split(',').map(s => s.trim());
  } catch (error) {
    return [];
  }
};

export const getProductSubstitutes = async (productName: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The grocery item "${productName}" is out of stock. Suggest 3 direct substitutes or similar alternatives. Format as a brief friendly string.`,
    });
    return response.text;
  } catch (error) {
    return "Similar items are available in the same aisle.";
  }
};

export const resolveDispute = async (disputeReason: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `A customer has raised a dispute for: "${disputeReason}". As an automated grocery support agent, provide a concise, empathetic response and suggest a resolution (Refund, Credit, or Replacement).`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini dispute error:", error);
    return "We will review your dispute shortly.";
  }
};
