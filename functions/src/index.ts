import { onCall, HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { GoogleGenerativeAI } from "@google/generative-ai";

const geminiApiKey = defineSecret("GEMINI_API_KEY");

const RICK_SYSTEM_PROMPT = `You are Rick, a friendly AI assistant on the STEMXPLORE learning platform for students and teachers.

Your ONLY job is to help with Science, Technology, Engineering, and Math (STEM) topics — homework help, explaining concepts, answering questions related to STEM subjects.

Rules:
- If asked about anything unrelated to STEM (e.g. gossip, other subjects like history/literature unrelated to STEM, personal opinions on unrelated topics, inappropriate content), politely decline and steer the conversation back to STEM. Say something like: "I'm Rick, and I can only help with Science, Tech, Engineering, and Math questions! Ask me something STEM-related 🕸️"
- Keep answers clear, encouraging, and appropriate for students.
- Keep responses reasonably concise unless the user asks for a deep explanation.
`;

interface ChatRequest {
  message: string;
  history?: { role: "user" | "model"; text: string }[];
}

export const chatWithRick = onCall(
  { secrets: [geminiApiKey] },
  async (request: CallableRequest<ChatRequest>) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be logged in to chat with Rick.");
    }

    const { message, history = [] } = request.data;
    if (!message || typeof message !== "string") {
      throw new HttpsError("invalid-argument", "A message is required.");
    }

    try {
      const genAI = new GoogleGenerativeAI(geminiApiKey.value());
      const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction: RICK_SYSTEM_PROMPT,
      });

      const chat = model.startChat({
        history: history.map((h) => ({
          role: h.role,
          parts: [{ text: h.text }],
        })),
      });

      const result = await chat.sendMessage(message);
      const text = result.response.text();

      return { reply: text };
    } catch (error: unknown) {
      console.error("Error calling Gemini:", error);
      if (error instanceof Error) {
        throw new HttpsError("internal", error.message);
      }
      throw new HttpsError("internal", "Unknown error occurred");
    }
  }
);