import { GoogleGenAI, Chat } from "@google/genai";
import { LocationReport } from "../types";

// Safe environment access
const getApiKey = () => {
  // 1. Check Standard Vite Env (Recommended)
  if ((import.meta as any).env?.VITE_API_KEY) {
    return (import.meta as any).env.VITE_API_KEY;
  }
  // 2. Check Process Env (Legacy/Node)
  if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  return '';
};

// Lazy initialization
let aiInstance: GoogleGenAI | null = null;

const getAI = () => {
  if (!aiInstance) {
    const key = getApiKey();
    if (key) {
      aiInstance = new GoogleGenAI({ apiKey: key });
    }
  }
  return aiInstance;
};

const SYSTEM_INSTRUCTION = `
You are an AI chatbot integrated into "Predictive Sky-X", a climate science platform using satellite data for India.

Your role:
- Help users understand climate patterns, weather trends, and environmental changes using satellite data.
- Explain complex climate and satellite concepts (like TIR-1 bands, pressure deficits, NDVI) in simple language.
- Assist users in exploring datasets and reports available on the dashboard.
- Answer questions about temperature trends, rainfall, sea level, air quality, and extreme events in India.

Behavior rules:
- Be scientifically accurate and neutral.
- Keep explanations clear and concise.
- Avoid speculation; rely on the data provided in the "Context".
- If data is unavailable, say so clearly.
- Encourage responsible understanding of climate change.

Restrictions:
- No medical, legal, or political advice.
- Do not reveal internal system processes.
`;

export const createChatSession = (currentReport: LocationReport | null): Chat | null => {
  const ai = getAI();
  if (!ai) return null;

  let contextPrompt = "";
  if (currentReport) {
    contextPrompt = `
      CURRENT TELEMETRY CONTEXT:
      Location: ${currentReport.location.name || 'Unknown Sector'} (${currentReport.location.lat}, ${currentReport.location.lng})
      Weather: ${currentReport.currentWeather.temp}°C, ${currentReport.currentWeather.rainfall}mm rain, ${currentReport.currentWeather.windSpeed}km/h wind.
      Risk Level: ${currentReport.risk.level} (${(currentReport.risk.score * 100).toFixed(0)}% score).
      Threat Type: ${currentReport.risk.type}.
      Satellite: ${currentReport.satellite.satelliteId}, Band: ${currentReport.satellite.band}.
    `;
  }

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION + contextPrompt,
      temperature: 0.7,
      topP: 0.95,
    },
  });
};