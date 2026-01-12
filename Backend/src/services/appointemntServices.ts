
import { Document } from 'mongoose';
import Appointment from "../models/appontement"


interface BookingData {
    petOwnerName?: string;
    petName?: string;
    phoneNumber?: string;
    preferredDateTime?: string;
}

interface IConversation extends Document {
    sessionId: string;
    context: {
        isBooking: boolean;
        bookingStep: 'ownerName' | 'petName' | 'phone' | 'dateTime' | 'confirm' | null;
        tempBooking: BookingData | null;
    };
}

export const handleBookingFlow = async (conversation: IConversation, userMessage: string): Promise<string | null> => {
    
    // Detect Intent if not already in "booking" state
    if (!conversation.context.isBooking) {
        if (/book|appointment|schedule/i.test(userMessage)) {
            conversation.context.isBooking = true;
            conversation.context.bookingStep = 'ownerName';
            await conversation.save();
            return "I can help with that! First, what is your full name?";
        }
        return null; 
    }

    const step = conversation.context.bookingStep;
    
    // Ensure tempBooking exists if we are in the flow
    if (!conversation.context.tempBooking && step !== 'ownerName') {
        conversation.context.tempBooking = {};
    }

    switch (step) {
        case 'ownerName':
            conversation.context.tempBooking = { petOwnerName: userMessage };
            conversation.context.bookingStep = 'petName';
            break;

        case 'petName':
            if (conversation.context.tempBooking) {
                conversation.context.tempBooking.petName = userMessage;
            }
            conversation.context.bookingStep = 'phone';
            break;

        case 'phone':
            if (!/^\d{10}$/.test(userMessage.replace(/\D/g, ''))) {
                return "Please provide a valid 10-digit phone number.";
            }
            if (conversation.context.tempBooking) {
                conversation.context.tempBooking.phoneNumber = userMessage;
            }
            conversation.context.bookingStep = 'dateTime';
            break;

        case 'dateTime':
            if (conversation.context.tempBooking) {
                conversation.context.tempBooking.preferredDateTime = userMessage;
            }
            conversation.context.bookingStep = 'confirm';
            break;

        case 'confirm':
            if (userMessage.toLowerCase().includes('confirm')) {
                const newAppointment = new Appointment({
                    sessionId: conversation.sessionId,
                    ...conversation.context.tempBooking,
                    preferredDateTime: new Date() 
                });
                await newAppointment.save();

                conversation.context.isBooking = false;
                conversation.context.bookingStep = null;
                conversation.context.tempBooking = null;
                await conversation.save();
                return "Success! Your appointment has been booked. Anything else I can help with?";
            }
            return "I didn't catch that. Please type 'Confirm' to finalize your booking.";

        default:
            return "Something went wrong. Let's start over.";
    }

    // Save changes after the switch logic
    conversation.markModified('context');
    await conversation.save();

    // Return the appropriate next question
    const nextMessages: Record<string, string> = {
        petName: `Got it. And what is your pet's name?`,
        phone: `What is a good phone number to reach you at?`,
        dateTime: `Great. When would you like to visit? (e.g., Tomorrow at 2 PM)`,
        confirm: `Please confirm: Appointment for ${conversation.context.tempBooking?.petName}. Reply "Confirm" to book!`
    };

    return nextMessages[conversation.context.bookingStep as string] || "Next step?";
};