import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface RiskAssessment {
  level: "Low" | "Medium" | "High";
  description: string;
  mitigationStrategies: string[];
}

export interface StrategicSuggestion {
  title: string;
  description: string;
}

export interface BusinessEvaluation {
  swot: SWOTAnalysis;
  riskAssessment: RiskAssessment;
  strategicSuggestions: StrategicSuggestion[];
  overallVerdict: string;
}

export async function evaluateBusinessIdea(description: string): Promise<BusinessEvaluation> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Analyze the following business idea and provide a detailed evaluation:
    
    Business Idea: ${description}
    
    Provide the response in JSON format including:
    1. SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats)
    2. Risk Assessment (Level: Low/Medium/High, Description, Mitigation Strategies)
    3. Strategic Suggestions (at least 3 specific suggestions)
    4. Overall Verdict (a summary paragraph)`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          swot: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
              threats: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["strengths", "weaknesses", "opportunities", "threats"],
          },
          riskAssessment: {
            type: Type.OBJECT,
            properties: {
              level: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
              description: { type: Type.STRING },
              mitigationStrategies: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["level", "description", "mitigationStrategies"],
          },
          strategicSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["title", "description"],
            },
          },
          overallVerdict: { type: Type.STRING },
        },
        required: ["swot", "riskAssessment", "strategicSuggestions", "overallVerdict"],
      },
    },
  });

  return JSON.parse(response.text);
}
