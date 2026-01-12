import mongoose, { Schema, Document, Model } from 'mongoose';

//  Define the Message Interface
interface IMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp?: Date;
}

// Define the Conversation Interface
export interface IConversation extends Document {
  sessionId: string;
  messages: IMessage[];
  context: {
    userId?: string;
    userName?: string;
    petName?: string;
    source?: string;
    // Adding the booking fields used in your service logic
    isBooking: boolean;
    bookingStep: 'ownerName' | 'petName' | 'phone' | 'dateTime' | 'confirm' | null;
    tempBooking: any; 
  };
  createdAt: Date;
}

// Define Schemas
const MessageSchema = new Schema<IMessage>({
  sender: { type: String, enum: ['user', 'bot'], required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const ConversationSchema = new Schema<IConversation>({
  sessionId: { type: String, required: true, unique: true },
  messages: [MessageSchema],
  context: {
    userId: String,
    userName: String,
    petName: String,
    source: String,
    // Ensure these match your service logic
    isBooking: { type: Boolean, default: false },
    bookingStep: { type: String, default: null },
    tempBooking: { type: Schema.Types.Mixed, default: null }
  },
  createdAt: { type: Date, default: Date.now }
});


const Conversation: Model<IConversation> = mongoose.models.Conversation || 
  mongoose.model<IConversation>('Conversation', ConversationSchema);

export default Conversation;