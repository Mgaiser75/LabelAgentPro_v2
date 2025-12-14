import { GoogleGenAI, Type } from "@google/genai";

// Helper for strict API Key retrieval per coding guidelines
const getAiClient = () => {
    // The API key must be obtained exclusively from process.env.API_KEY
    if (!process.env.API_KEY) {
        console.error("API_KEY is missing from environment variables.");
        return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Robust JSON cleaner to handle LLM markdown wrapping
const cleanJsonOutput = (text: string): string => {
    if (!text) return "{}";
    let cleaned = text.trim();
    // Try to find the JSON block if wrapped in triple backticks
    const jsonBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonBlockMatch) {
        cleaned = jsonBlockMatch[1];
    }
    return cleaned.trim();
};

export const initializeGemini = () => {
  // Initialization is now handled lazily via getAiClient to ensure strict adherence
  // to fetching process.env.API_KEY at the moment of need.
};

export const preLabelText = async (
  text: string, 
  labels: string[]
): Promise<{ label: string; confidence: number; reasoning: string }> => {
  const ai = getAiClient();
  if (!ai) throw new Error("Gemini API Key not found");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert data labeling agent. Classify the text into one of these categories: ${labels.join(', ')}. Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(cleanJsonOutput(response.text || '{}'));
    return result;
  } catch (error) {
    console.error("Gemini Labeling Error:", error);
    return { label: "Uncertain", confidence: 0, reasoning: "API Error or Fallback" };
  }
};

export const preLabelImage = async (
  base64Image: string,
  labels: string[]
): Promise<{ label: string; confidence: number; reasoning: string }> => {
  const ai = getAiClient();
  if (!ai) throw new Error("Gemini API Key not found");

  try {
    // Use gemini-2.5-flash for multimodal vision tasks as per guidelines
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: `Analyze this image. Classify it into one of these categories: ${labels.join(', ')}.` }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(cleanJsonOutput(response.text || '{}'));
    return result;
  } catch (error) {
    console.error("Gemini Image Labeling Error:", error);
    return { label: "Uncertain", confidence: 0, reasoning: "API Error or Fallback" };
  }
};

export const searchForJobs = async (preferredSources: string[] = [], feedbackContext: string = ""): Promise<any[]> => {
  const ai = getAiClient();
  if (!ai) return [];

  const sourceInstruction = preferredSources.length > 0 
    ? `Limit your search specifically to active listings from these companies: ${preferredSources.join(', ')}.`
    : `Prioritize finding active listings from these SPECIFIC high-priority providers: Amazon Mechanical Turk, Appen, Clickworker, Scale AI, and Remotasks.`;

  const feedbackInstruction = feedbackContext
    ? `\nCRITICAL - REFINE RESULTS BASED ON USER FEEDBACK:\n${feedbackContext}\nApply this feedback to filter out disliked roles and prioritize liked ones.`
    : "";

  try {
    const prompt = `
      Search the web for 5 currently active, real job listings or tasks for data labeling, micro-tasks, or AI training.
      ${sourceInstruction}
      ${feedbackInstruction}

      IMPORTANT: Classify each job into a "Tier" based on how easy it is to automate with AI:
      - "Tier 1": Image Classification, Content Moderation, Sentiment Analysis. (High Automation potential).
      - "Tier 2": Audio Transcription, Bounding Boxes, OCR/Data Entry. (Moderate Automation potential).
      - "Tier 3": Complex Reasoning, Coding, RLHF, Creative Writing. (Low Automation / Human Heavy).
      
      Return a valid JSON array. Each object must have:
      - title: string (Job title)
      - company: string (Company name)
      - url: string (URL to the job or career page)
      - pay: string (Estimated pay rate, e.g. "$20/hr", or "Unknown" if not visible)
      - type: string (One of: "RLHF", "Annotation", "Evaluation")
      - tier: string (One of: "Tier 1", "Tier 2", "Tier 3")
      - skills: string[] (List of 3-5 key required skills)
      - experience: string (Experience level)
      
      Output ONLY the JSON array. Do not include markdown formatting.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType is not allowed with googleSearch in all cases, so we parse manually
      }
    });

    const cleanedText = cleanJsonOutput(response.text || "[]");
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return [];
  }
};

export const getProviderSignupRequirements = async (provider: string): Promise<{
    url: string,
    steps: string[],
    documents: string[]
}> => {
    const ai = getAiClient();
    if (!ai) return { url: "https://google.com", steps: ["Manual check required"], documents: [] };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `What are the specific signup requirements for becoming a worker/annotator at "${provider}"? 
            Return a JSON object with:
            - "url": The direct signup URL.
            - "steps": A list of 3-4 short key steps (e.g. "Verify Email", "Take English Test").
            - "documents": A list of required documents (e.g. "ID", "PayPal").`,
            config: {
                responseMimeType: "application/json"
            }
        });
        
        return JSON.parse(cleanJsonOutput(response.text || '{}'));
    } catch (error) {
        console.error("Gemini Signup Plan Error:", error);
        return { 
            url: `https://www.google.com/search?q=${provider}+signup`, 
            steps: ["Navigate to homepage", "Find 'For Workers' link", "Complete registration form"], 
            documents: ["ID", "Resume"] 
        };
    }
};