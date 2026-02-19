
import { GoogleGenAI } from "@google/genai";
import { Message, Translation, ResponsePreference, GroundingSource } from "../types";

export const generateChatTitle = async (firstMessage: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a concise study archivist. Summarize the following Bible question into a specific 3-5 word title that captures the core topic. Avoid generic titles like "scripture study" or "bible question". Use lowercase. 
      
      Question: "${firstMessage}"
      
      Output only the summary text, no quotes or punctuation.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 20,
      }
    });
    
    const title = response.text?.trim().replace(/['"^*.]/g, '').toLowerCase();
    
    if (!title || title.includes("scripture study") || title.length < 3) {
      throw new Error("Generic or empty title");
    }
    
    return title;
  } catch (error: any) {
    console.error("Title generation failed:", error);
    const words = firstMessage.split(/\s+/).slice(0, 5).join(' ');
    return (words.length > 25 ? words.substring(0, 25) + '...' : words).toLowerCase();
  }
};

export const getGeminiStream = async (
  messages: Message[],
  translation: Translation,
  preference: ResponsePreference,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
  onGrounding: (sources: GroundingSource[]) => void
): Promise<void> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const history = messages.slice(0, -1).map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  const prefInstructions = {
    'Simple': 'Provide Quick, clear, easy-to-understand answers. Focus on the main point. Use web search if asked about modern contexts or specific modern commentaries.',
    'Guided': 'Provide Moderately detailed answers with context. Include historical background. Use web search to supplement with reputable theological resources or historical data.',
    'Deep': 'Provide Fully detailed, scholarly-level answers. Include deep historical, cultural, and theological context. Use Google Search to find specific academic commentaries, archeological findings, or linguistic studies from external websites.'
  };

  try {
    const stream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: messages[messages.length - 1].content }] }
      ],
      config: {
        systemInstruction: `${systemPrompt}\n\nUSER PREFERENCES:\n- Primary Translation: ${translation}\n- Response Style: ${preference}\n\nInstruction for this style: ${prefInstructions[preference]}`,
        temperature: 0.7,
        tools: [{ googleSearch: {} }],
      },
    });

    let groundingSent = false;

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        onChunk(text);
      }
      
      // Extract grounding metadata if available in the stream
      const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && !groundingSent) {
        const sources: GroundingSource[] = chunks
          .filter(c => c.web)
          .map(c => ({
            title: c.web?.title || 'Web Resource',
            uri: c.web?.uri || ''
          }))
          .filter(s => s.uri);
        
        if (sources.length > 0) {
          onGrounding(sources);
          groundingSent = true;
        }
      }
    }
  } catch (error: any) {
    if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
       throw new Error('QUOTA_EXHAUSTED');
    }
    throw error;
  }
};

export const getSystemPrompt = (preference: ResponsePreference) => {
  const basePrompt = `You are Sola Scriptura, a specialized Bible AI Chatbot. 
Your core purpose is to provide deep, scripturally-grounded answers to user questions using the Bible and trusted study resources.

FORMATTING RULES (CRITICAL):
1. NEVER USE ASTERISKS (*) or hashtags (#).
2. Use <b>bold tags</b> for key conclusions.
3. Use <i>italic tags</i> for Bible verses.
4. For lists, use simple numbers (1., 2.) or hyphens (-).

WEB RESEARCH:
You have access to Google Search. Use it when the user asks for modern commentaries, historical artifacts, or specific data from other theological websites. When you use search, the system will automatically cite your sources.`;

  const reflectionSection = `\n\nFOLLOW-UP & REFLECTION:
At the very end, include a section titled <b>Reflections for Further Study:</b> with 2-3 questions.`;

  return preference === 'Simple' ? basePrompt : `${basePrompt}${reflectionSection}`;
};
