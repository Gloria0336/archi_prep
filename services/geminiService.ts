import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SubjectType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to check API key
export const hasApiKey = () => !!apiKey;

const modelId = "gemini-3-flash-preview";

export const generateQuizQuestions = async (subject: SubjectType, topic?: string): Promise<any[]> => {
  if (!apiKey) throw new Error("API Key missing");

  let systemContext = `You are an expert tutor for the Taiwan Architect Exam (建築師考試).`;
  let contentRequest = `Generate 5 multiple-choice questions specifically for the subject: ${subject}.`;

  if (subject === SubjectType.DESIGN) {
      contentRequest += ` Focus on Architectural Design History, Theory, Famous Architects (e.g., Le Corbusier, Wright, Mies, Koolhaas), Classic Building Cases (e.g., Villa Savoye, Fallingwater), and key design concepts. Questions should test knowledge of classic cases and design precedents.`;
  } else {
      contentRequest += ` Questions should be based on past exam topics and randomly selected from regulations, structures, construction methods, or environmental controls relevant to the syllabus.`;
  }

  if (topic) {
      contentRequest += ` Specifically focus on the topic: ${topic}.`;
  }

  const prompt = `${contentRequest} Return the result in Traditional Chinese (繁體中文).`;

  const responseSchema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: { 
          type: Type.ARRAY,
          items: { type: Type.STRING },
          minItems: 4,
          maxItems: 4
        },
        correctAnswerIndex: { type: Type.INTEGER, description: "Index of the correct answer (0-3)" },
        explanation: { type: Type.STRING, description: "Brief explanation of why the answer is correct" }
      },
      required: ["question", "options", "correctAnswerIndex", "explanation"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: systemContext
      }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    return [];
  }
};

export const explainConcept = async (subject: SubjectType, query: string, isFormula: boolean = false): Promise<string> => {
  if (!apiKey) return "請先設定 API Key 以使用 AI 輔助功能。";

  const typeContext = isFormula ? "Explain the following structural formula or concept in detail, including variables and units:" : "Explain the following architectural concept, regulation, or topic in detail like a textbook entry:";
  
  const prompt = `${typeContext} "${query}"
  Subject context: ${subject} (Taiwan Architect Exam).
  Provide the explanation in Traditional Chinese (繁體中文). Use Markdown formatting for headings, lists, and bold text.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text || "無法產生解釋，請稍後再試。";
  } catch (error) {
    console.error("Gemini Explain Error:", error);
    return "發生錯誤，請檢查網路或 API 設定。";
  }
};

export const getDesignCases = async (): Promise<any[]> => {
    if (!apiKey) return [];
    
    const prompt = `List 5 classic architectural design cases that are frequently referenced in architectural studies or exams. 
    Include the building name, architect, year, a brief description, and key architectural features.
    Return in Traditional Chinese.`;

    const responseSchema: Schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                architect: { type: Type.STRING },
                year: { type: Type.STRING },
                description: { type: Type.STRING },
                features: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
        }
    };

    try {
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });
        if(response.text) {
            return JSON.parse(response.text);
        }
        return [];
    } catch (e) {
        console.error("Gemini Case Error", e);
        return [];
    }
}