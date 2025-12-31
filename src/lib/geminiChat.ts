import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" }); // Use 1.5-flash for faster web responses

export interface ChatMessage {
  role: "user" | "model"; // Gemini uses 'model', not 'assistant'
  content: string;
}

// Keep track of the actual session object
let chatSession: ChatSession | null = null;

export const initializeChat = (history: any[] = []) => {
  chatSession = model.startChat({
    history: history,
    generationConfig: {
      maxOutputTokens: 1000,
    },
  });
};

export const sendMessage = async (userMessage: string): Promise<string> => {
  try {
    // If session doesn't exist, start it
    if (!chatSession) {
      initializeChat();
    }

    // sendMessage automatically appends to the chatSession history
    const result = await chatSession!.sendMessage(userMessage);
    const response = await result.response;
    
    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to get response from AI");
  }
};

export const getConversationHistory = async () => {
  if (!chatSession) return [];
  // You can pull the history directly from the SDK's managed state
  return await chatSession.getHistory();
};