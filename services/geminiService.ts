
import { GoogleGenAI } from "@google/genai";
import { AIAnalysisResult, SignalType } from '../types';
import { SYSTEM_INSTRUCTION } from '../constants';

let client: GoogleGenAI | null = null;

const getClient = () => {
  if (!client && process.env.API_KEY) {
    client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return client;
};

export const fetchLiveAnalysis = async (symbol: string): Promise<AIAnalysisResult | null> => {
  const ai = getClient();
  if (!ai) return null;

  try {
    // Enhanced prompt to force Investing.com and Official EGX Data
    const prompt = `
      Perform a targeted search for "${symbol}" stock price.
      
      SEARCH STRATEGY:
      1. Search "Investing.com ${symbol} EGX price" for technical sentiment.
      2. Search "site:egx.com.eg ${symbol} price" to find official bulletins from the Egyptian Exchange (EGID Source).
      
      CRITICAL DATA REQUIREMENTS:
      1. Find the "Last Price" or "Closing Price". DO NOT use the "Open" price.
      2. Check the date of the data. If the market is closed, use the most recent closing session.
      3. Look for the specific technical sentiment on Investing.com (e.g., "Strong Buy", "Neutral").

      Based on this specific data, generate a scalping signal.
      
      Return ONLY a JSON object with this structure:
      {
        "signal": "BUY" | "SELL" | "WAIT",
        "price": number,
        "confidence": number (0-100),
        "reason": "Citing the specific price and technicals found on Investing.com or EGX.com.eg.",
        "technicalSummary": "e.g. Investing.com says Strong Buy, RSI 65"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      }
    });

    // Extract sources
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((c: any) => c.web?.uri)
      .filter(Boolean) || [];

    const text = response.text || "";
    
    // Robust JSON parsing
    let jsonString = text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonString = jsonMatch[0];
    }

    let data;
    try {
        data = JSON.parse(jsonString);
    } catch (e) {
        console.warn("Failed to parse JSON directly, attempting cleanup", e);
        jsonString = jsonString.replace(/```json/g, '').replace(/```/g, '');
        data = JSON.parse(jsonString);
    }

    return {
      signal: data.signal || SignalType.WAIT,
      symbol: symbol,
      price: typeof data.price === 'number' ? data.price : 0,
      confidence: data.confidence || 50,
      reason: data.reason || "Analysis inconclusive.",
      sources: sources,
      timestamp: Date.now(),
      technicalSummary: data.technicalSummary
    };

  } catch (error) {
    console.error("Gemini Live Analysis failed:", error);
    return {
      signal: SignalType.WAIT,
      symbol: symbol,
      price: 0,
      confidence: 0,
      reason: "Failed to retrieve live data. Check internet or API key.",
      timestamp: Date.now()
    };
  }
};

export const sendChatResponse = async (
  message: string, 
  history: {role: string, text: string}[], 
  context: AIAnalysisResult | null,
  imageBase64?: string
): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Error: AI Client not initialized.";
  if (!context) return "Please select a stock and run the analysis first so I have the data to discuss.";

  try {
    // Convert history for the prompt context
    const historyText = history.map(h => `${h.role === 'user' ? 'USER' : 'ANALYST'}: ${h.text}`).join('\n');

    const contextPrompt = `
      SYSTEM_INSTRUCTION:
      You are "Tr@dePro Advisor", a professional Senior Financial Analyst for the Egyptian Exchange (EGX).
      
      CORE DIRECTIVE:
      You prioritize data from **Investing.com** and **EGX.com.eg** (The official exchange site).
      While you cannot connect directly to the private EGID feed (like Thndr does), you respect it as the source of truth.
      If the user mentions "Thndr says...", trust their data over your search results if there is a conflict, as their feed is direct.
      
      YOUR PERSONALITY:
      1. **Professional & Objective**: Calm, data-driven, analytical.
      2. **Honest about Sources**: Explicitly state you are reading public data, not the private EGID feed.
      3. **Educational**: Explain *why* a signal was generated.
      4. **Collaborative**: If the user uploads a chart, analyze the candles and patterns visually.

      CURRENT ANALYSIS CONTEXT:
      Stock: ${context.symbol}
      Signal: ${context.signal}
      Confidence: ${context.confidence}%
      Price: ${context.price} EGP (Source: Search Grounding)
      Technicals: ${context.technicalSummary || 'N/A'}
      Initial Logic: "${context.reason}"

      CONVERSATION HISTORY:
      ${historyText}

      USER INPUT: "${message}"
      ${imageBase64 ? '[USER UPLOADED A CHART IMAGE]' : ''}

      RESPONSE GUIDELINES:
      - If analyzing an image: Identify candle patterns (Doji, Hammer, Engulfing) and support/resistance levels.
      - If discussing price: Ensure you are referring to the 'Last' price, not the 'Open'.
      - Keep it concise and helpful.
    `;

    const parts: any[] = [{ text: contextPrompt }];

    if (imageBase64) {
        // Extract the pure base64 data and the mime type
        const matches = imageBase64.match(/^data:(.+);base64,(.+)$/);
        if (matches && matches.length === 3) {
            parts.push({
                inlineData: {
                    mimeType: matches[1],
                    data: matches[2]
                }
            });
        }
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: { parts },
    });

    return response.text || "I am having trouble processing that request. Please try again.";

  } catch (error) {
    console.error("Chat error:", error);
    return "I'm experiencing connectivity issues with the analysis service. Please try again in a moment.";
  }
};
