import { useState, useEffect } from 'react';
import axios from 'axios';

// Define the shape of a message
export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

// Define the shape of the global config 
interface VetChatbotConfig {
  userId?: string;
  userName?: string;
  petName?: string;
  source?: string;
}

declare global {
  interface Window {
    VetChatbotConfig?: VetChatbotConfig;
  }
}

export const useChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');

  // Initialize Session
  useEffect(() => {
    //  Check if we already have a session in LocalStorage (Persistence)
    let storedSession = localStorage.getItem('vet_chat_sessionId');
    if (!storedSession) {
      storedSession = 'sess_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('vet_chat_sessionId', storedSession);
    }
    setSessionId(storedSession);

    // Add a welcome message
    setMessages([
      {
        id: '1',
        sender: 'bot',
        text: "Hello! I'm your Veterinary Assistant. How can I help your pet today?",
        timestamp: new Date()
      }
    ]);
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add User Message immediately (Optimistic UI)
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    try {
      // Get Context from Window Object 
      const context = window.VetChatbotConfig || {};

      // Call your Backend API
      const response = await axios.post(`${API_URL}/api/chat`, {
        sessionId,
        message: text,
        context // Pass the context (userName, petName) to the backend
      });

      // Add Bot Response
      const botMsg: Message = {
        id: Date.now().toString() + '_bot',
        sender: 'bot',
        text: response.data.response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      console.error(error);
      // Add Error Message 
      const errorMsg: Message = {
        id: Date.now().toString() + '_err',
        sender: 'bot',
        text: "Sorry, I'm having trouble connecting right now. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isOpen,
    setIsOpen,
    messages,
    isLoading,
    sendMessage
  };
};