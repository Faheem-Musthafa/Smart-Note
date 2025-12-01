import { GoogleGenAI, Type } from "@google/genai";
import { AISummaryResponse } from "../types";

const apiKey = process.env.API_KEY;

export const generateNoteMetadata = async (title: string, content: string): Promise<AISummaryResponse | null> => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing. Skipping AI features.");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // We use gemini-2.5-flash for speed and efficiency for this kind of task
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following note title and content. 
      Title: "${title}"
      Content: "${content}"
      
      Provide a short summary (max 15 words), a list of up to 4 relevant tags, and the general mood of the note with a matching emoji.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            mood: { type: Type.STRING, description: "One word description of the mood" },
            moodEmoji: { type: Type.STRING, description: "A single emoji character representing the mood" }
          },
          required: ["summary", "tags", "mood", "moodEmoji"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AISummaryResponse;
    }
    return null;
  } catch (error) {
    console.error("Error generating note metadata:", error);
    return null;
  }
};