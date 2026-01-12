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
exports.handleBookingFlow = void 0;
const appontement_1 = __importDefault(require("../models/appontement"));
const handleBookingFlow = (conversation, userMessage) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // Detect Intent if not already in "booking" state
    if (!conversation.context.isBooking) {
        if (/book|appointment|schedule/i.test(userMessage)) {
            conversation.context.isBooking = true;
            conversation.context.bookingStep = 'ownerName';
            yield conversation.save();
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
                const newAppointment = new appontement_1.default(Object.assign(Object.assign({ sessionId: conversation.sessionId }, conversation.context.tempBooking), { preferredDateTime: new Date() }));
                yield newAppointment.save();
                conversation.context.isBooking = false;
                conversation.context.bookingStep = null;
                conversation.context.tempBooking = null;
                yield conversation.save();
                return "Success! Your appointment has been booked. Anything else I can help with?";
            }
            return "I didn't catch that. Please type 'Confirm' to finalize your booking.";
        default:
            return "Something went wrong. Let's start over.";
    }
    // Save changes after the switch logic
    conversation.markModified('context');
    yield conversation.save();
    // Return the appropriate next question
    const nextMessages = {
        petName: `Got it. And what is your pet's name?`,
        phone: `What is a good phone number to reach you at?`,
        dateTime: `Great. When would you like to visit? (e.g., Tomorrow at 2 PM)`,
        confirm: `Please confirm: Appointment for ${(_a = conversation.context.tempBooking) === null || _a === void 0 ? void 0 : _a.petName}. Reply "Confirm" to book!`
    };
    return nextMessages[conversation.context.bookingStep] || "Next step?";
});
exports.handleBookingFlow = handleBookingFlow;
