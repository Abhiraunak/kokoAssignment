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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleChat = void 0;
const conversation_1 = __importDefault(require("../models/conversation"));
const appointemntServices_1 = require("../services/appointemntServices");
const geminiServices_1 = require("../services/geminiServices");
// Helper: Convert MongoDB messages to Gemini "Content" format
const formatHistoryForGemini = (messages) => {
    return messages.map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'model', // Gemini uses 'model', not 'bot'
        parts: [{ text: msg.text }],
    }));
};
const handleChat = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { sessionId, message, context } = req.body;
        if (!sessionId || !message) {
            return res.status(400).json({ error: 'Session ID and message are required.' });
        }
        // 1. Find or Create Conversation [cite: 84, 88]
        let conversation = yield conversation_1.default.findOne({ sessionId });
        if (!conversation) {
            conversation = new conversation_1.default({
                sessionId,
                messages: [],
                context: {
                    // Initialize context if passed from SDK [cite: 31-36]
                    userId: context === null || context === void 0 ? void 0 : context.userId,
                    userName: context === null || context === void 0 ? void 0 : context.userName,
                    petName: context === null || context === void 0 ? void 0 : context.petName,
                    source: context === null || context === void 0 ? void 0 : context.source,
                    isBooking: false,
                    bookingStep: null,
                    tempBooking: null
                }
            });
        }
        // Store User Message 
        conversation.messages.push({
            sender: 'user',
            text: message,
            timestamp: new Date()
        });
        // Save immediately so we don't lose user input if AI fails
        yield conversation.save();
        // Determine Bot Response
        let botResponseText = null;
        // A. Check Booking Service first (State Machine) 
        // We pass the document itself so the service can modify 'context' directly
        const bookingResponse = yield (0, appointemntServices_1.handleBookingFlow)(conversation, message);
        if (bookingResponse) {
            // If the booking logic returned a string, use it
            botResponseText = bookingResponse;
        }
        else {
            // Fallback to Gemini AI 
            // Convert recent messages to Gemini history format
            // We take the last 10 messages to keep context window manageable
            const history = formatHistoryForGemini(conversation.messages.slice(-10));
            botResponseText = yield (0, geminiServices_1.getChatResponse)(message, history, {
                userName: conversation.context.userName,
                petName: conversation.context.petName
            });
        }
        // 4. Store Bot Message 
        conversation.messages.push({
            sender: 'bot',
            text: botResponseText || "Sorry, I encountered an error.",
            timestamp: new Date()
        });
        // Final Save (Updates messages and any context changes from booking flow)
        yield conversation.save();
        // 5. Send Response to Frontend
        return res.status(200).json({
            response: botResponseText,
            sessionId: conversation.sessionId
        });
    }
    catch (error) {
        console.error('Chat Handler Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});
exports.handleChat = handleChat;
