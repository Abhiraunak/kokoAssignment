import express, { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { handleChat } from './controllers/chatController';
import Appointment from './models/appontement';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL, // e.g., https://your-chatbot-ui.vercel.app
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json()); // Parse incoming JSON payloads

// Database Connection 
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || '';
    if (!mongoURI) {
      throw new Error("MONGO_URI is not defined in .env file");
    }
    
    await mongoose.connect(mongoURI);
    console.log('MongoDB Connected Successfully');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1); // Exit process with failure
  }
};


app.get('/', (req: Request, res: Response) => {
  res.send('Veterinary Chatbot API is running...');
});

// Primary Chat Route
// This handles both AI Q&A and the Booking Flow
app.post('/api/chat', handleChat);

// Optional: Admin Route to view booked appointments 
app.get('/api/appointments', async (req: Request, res: Response) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

// Global Error Handling 
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server!' });
});

// start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});