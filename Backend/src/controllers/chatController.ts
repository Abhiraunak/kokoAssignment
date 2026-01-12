import { Request, Response } from 'express';

import { Content } from '@google/generative-ai';
import Conversation from '../models/conversation';
import { handleBookingFlow } from '../services/appointemntServices';
import { getChatResponse } from '../services/geminiServices';

// Helper: Convert MongoDB messages to Gemini "Content" format
const formatHistoryForGemini = (messages: any[]): Content[] => {
  return messages.map((msg) => ({
    role: msg.sender === 'user' ? 'user' : 'model', // Gemini uses 'model', not 'bot'
    parts: [{ text: msg.text }],
  }));
};

export const handleChat = async (req: Request, res: Response) => {
  try {
    const { sessionId, message, context } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'Session ID and message are required.' });
    }

    // 1. Find or Create Conversation [cite: 84, 88]
    let conversation = await Conversation.findOne({ sessionId });

    if (!conversation) {
      conversation = new Conversation({
        sessionId,
        messages: [],
        context: {
          // Initialize context if passed from SDK [cite: 31-36]
          userId: context?.userId,
          userName: context?.userName,
          petName: context?.petName,
          source: context?.source,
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
    await conversation.save(); 

    // Determine Bot Response
    let botResponseText: string | null = null;

    // A. Check Booking Service first (State Machine) 
    // We pass the document itself so the service can modify 'context' directly
    const bookingResponse = await handleBookingFlow(conversation, message);

    if (bookingResponse) {
      // If the booking logic returned a string, use it
      botResponseText = bookingResponse;
    } else {
      // Fallback to Gemini AI 
      // Convert recent messages to Gemini history format
      // We take the last 10 messages to keep context window manageable
      const history = formatHistoryForGemini(conversation.messages.slice(-10));
      
      botResponseText = await getChatResponse(
        message, 
        history, 
        { 
          userName: conversation.context.userName, 
          petName: conversation.context.petName 
        }
      );
    }

    // 4. Store Bot Message 
    conversation.messages.push({
      sender: 'bot',
      text: botResponseText || "Sorry, I encountered an error.",
      timestamp: new Date()
    });

    // Final Save (Updates messages and any context changes from booking flow)
    await conversation.save();

    // 5. Send Response to Frontend
    return res.status(200).json({ 
      response: botResponseText,
      sessionId: conversation.sessionId 
    });

  } catch (error) {
    console.error('Chat Handler Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};