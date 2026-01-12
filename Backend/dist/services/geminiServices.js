"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChatResponse = void 0;
const generative_ai_1 = require("@google/generative-ai");
// 1. Remove the top-level check and client initialization.
// Instead, create a variable to hold the client later.
let genAI = null;
const SYSTEM_PROMPT = `
  You are a professional Veterinary Assistant AI.
  Your goal is to answer generic veterinary-related questions such as pet care, vaccinations, nutrition, and common illnesses.

  STRICT CONSTRAINTS:
  1. **Veterinary Only:** Only answer veterinary questions. If a user asks about non-veterinary topics (e.g., math, coding, movies), politely decline and remind them you are a vet assistant.
  2. **Booking Hand-off:** If the user expresses a clear intent to "book", "schedule", or "make an appointment", acknowledge it briefly and allow the system to handle the booking flow. Do not try to simulate a booking calendar yourself.
  3. **Tone:** Keep responses helpful, professional, and concise.
  4. **Safety:** Do not provide life-threatening medical diagnoses. Suggest visiting a clinic for serious emergencies.
`;
const getChatResponse = (userMessage_1, history_1, ...args_1) => __awaiter(void 0, [userMessage_1, history_1, ...args_1], void 0, function* (userMessage, history, context = {}) {
    try {
        // 2. Initialize the client HERE (Lazy Initialization)
        // This runs only when a user actually sends a message, ensuring .env is loaded.
        if (!genAI) {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
                throw new Error("Missing GEMINI_API_KEY in environment variables");
            }
            genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        }
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
        let contextIntro = "";
        if (context.userName) {
            contextIntro += `The user's name is ${context.userName}. `;
        }
        if (context.petName) {
            contextIntro += `They have a pet named ${context.petName}. `;
        }
        const chat = model.startChat({
            history: history,
            generationConfig: {
                maxOutputTokens: 500,
                temperature: 0.7
            },
        });
        const fullPrompt = `
      ${SYSTEM_PROMPT}
      
      CONTEXT INFORMATION:
      ${contextIntro}
      
      USER MESSAGE:
      ${userMessage}
    `;
        const result = yield chat.sendMessage(fullPrompt);
        const response = yield result.response;
        return response.text();
    }
    catch (error) {
        console.error("Gemini API Error:", error);
        return "I'm having trouble connecting to the veterinary database right now. Please try again later.";
    }
});
exports.getChatResponse = getChatResponse;
