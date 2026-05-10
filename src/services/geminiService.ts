export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const getGeminiChatResponse = async (
  userMessage: string,
  history: ChatMessage[]
) => {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        history,
      }),
    });

    const data = await response.json();

    return data.reply || "AI response unavailable.";
  } catch (error) {
    console.error("Chat API Error:", error);
    return "AI response unavailable.";
  }
};