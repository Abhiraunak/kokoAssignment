import mongoose, { Schema, Document } from 'mongoose';


export interface Appointment extends Document {
  sessionId: string;
  petOwnerName: string;
  petName: string;
  phoneNumber: string;
  preferredDateTime: Date;
  status: 'pending' | 'confirmed';
  createdAt: Date;
}


const AppointmentSchema: Schema = new Schema({
  sessionId: { 
    type: String, 
    required: true 
  },
  petOwnerName: { type: String, required: true }, 
  petName: { type: String, required: true }, 
  phoneNumber: { type: String, required: true }, 
  preferredDateTime: { type: Date, required: true }, 
  status: { 
    type: String, 
    enum: ['pending', 'confirmed'], 
    default: 'pending' 
  },
  createdAt: { type: Date, default: Date.now } 
});


const Appointment = mongoose.model<Appointment>('Appointment', AppointmentSchema);
export default Appointment;