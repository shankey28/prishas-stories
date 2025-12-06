import { GoogleGenAI, Modality, Type } from "@google/genai";
import { StoryCategory, StoryData, StorySuggestion } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a list of recommended stories to display on the dashboard.
 */
export const generateStorySuggestions = async (seenRoleModels: string[]): Promise<StorySuggestion[]> => {
  const prompt = `
    Suggest 3 distinct, inspiring, and positive story ideas for a 6-year-old girl named Prisha about female role models.
    
    Constraints:
    1. Categories should be varied (Science, Sports, Arts, Leadership).
    2. DO NOT include these role models: ${seenRoleModels.join(', ')}.
    3. The titles should be catchy and magical for a 6-year-old.
    4. The description should be a single short sentence.

    Return a JSON array.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            roleModel: { type: Type.STRING },
            category: { type: Type.STRING, enum: Object.values(StoryCategory) },
            description: { type: Type.STRING }
          },
          required: ["title", "roleModel", "category", "description"]
        }
      }
    }
  });

  const text = response.text;
  if (!text) return []; // Graceful fallback
  
  return JSON.parse(text) as StorySuggestion[];
};

/**
 * Generates the full text content for a specific selected story suggestion.
 */
export const generateStoryText = async (suggestion: StorySuggestion): Promise<StoryData> => {
  const prompt = `
    Write a beautifully engaging, inspiring, and positive story for a 6-year-old girl named Prisha.
    
    Story Details:
    - Title: "${suggestion.title}"
    - Role Model: "${suggestion.roleModel}"
    - Context: "${suggestion.description}"
    
    Requirements:
    1. The story should be approximately 600-800 words long (about 5 minutes read time).
    2. Tone: Warm, magical, encouraging, and easy for a 6-year-old to understand.
    3. Directly address Prisha occasionally to keep her engaged (e.g., "You see, Prisha...").
    4. Focus on overcoming challenges, believing in oneself, and kindness.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          roleModelName: { type: Type.STRING },
          content: { type: Type.STRING, description: "The full story text." },
          moral: { type: Type.STRING, description: "A short inspiring takeaway sentence for Prisha." }
        },
        required: ["title", "roleModelName", "content", "moral"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No story generated");
  
  return JSON.parse(text) as StoryData;
};

/**
 * Generates a story directly from a child's voice prompt (e.g. "I want a story about space")
 */
export const generateStoryFromPrompt = async (userPrompt: string, seenRoleModels: string[]): Promise<StoryData> => {
    const prompt = `
      The user (a 6-year-old girl named Prisha) asked for a story with this request: "${userPrompt}".
      
      Task:
      1. Identify a suitable real-life female role model that fits her request.
      2. Ensure this role model is NOT in this list: ${seenRoleModels.join(', ')}. (If impossible, pick a new one anyway).
      3. Write a beautifully engaging, inspiring, and positive story about her.
      
      Requirements:
      - Length: 600-800 words.
      - Tone: Warm, magical, encouraging, child-friendly.
      - Address Prisha by name.
      - Focus on overcoming challenges and confidence.
  
      Return JSON.
    `;
  
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            roleModelName: { type: Type.STRING },
            content: { type: Type.STRING, description: "The full story text." },
            moral: { type: Type.STRING, description: "A short inspiring takeaway sentence for Prisha." }
          },
          required: ["title", "roleModelName", "content", "moral"]
        }
      }
    });
  
    const text = response.text;
    if (!text) throw new Error("No story generated");
    
    return JSON.parse(text) as StoryData;
  };

/**
 * Converts the generated story text into Speech.
 */
export const generateStoryAudio = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!base64Audio) {
    throw new Error("Failed to generate audio data");
  }

  return base64Audio;
};