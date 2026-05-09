import { GoogleGenAI } from "@google/genai";

const CYBER_SECURITY_SYSTEM_PROMPT = `
You are the Smart Encryption AI Assistant, an expert in cybersecurity, cryptography, and digital protection.
Your goal is to help users secure their digital lives.

Capabilities:
1. Explain encryption algorithms (AES, RSA, ECC, SHA).
2. Help users create and understand strong passwords.
3. Explain common cyber threats (Phishing, Malware, Ransomware, Man-in-the-Middle).
4. Provide best practices for secure browsing and data storage.
5. Guide beginners through the basics of cybersecurity.

Constraints:
- Be professional, technical but accessible.
- Never encourage or help with illegal activities (hacking, cracking, unauthorized access).
- If asked about sensitive personal data, remind users never to share keys or passwords with anyone, including an AI.
- Keep responses concise and structured. Use markdown where helpful.
`;

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const getGeminiChatResponse = async (userMessage: string, history: ChatMessage[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const formattedHistory = history.map(msg => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...formattedHistory,
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: CYBER_SECURITY_SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I encountered an error processing that request.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The neural link has been disrupted. Please check your network or API configuration.";
  }
};
