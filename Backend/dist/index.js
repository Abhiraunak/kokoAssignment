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
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const chatController_1 = require("./controllers/chatController");
const appontement_1 = __importDefault(require("./models/appontement"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)()); // Allow cross-origin requests from your frontend
app.use(express_1.default.json()); // Parse incoming JSON payloads
// Database Connection 
const connectDB = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mongoURI = process.env.MONGO_URI || '';
        if (!mongoURI) {
            throw new Error("MONGO_URI is not defined in .env file");
        }
        yield mongoose_1.default.connect(mongoURI);
        console.log('MongoDB Connected Successfully');
    }
    catch (error) {
        console.error('MongoDB Connection Error:', error);
        process.exit(1); // Exit process with failure
    }
});
app.get('/', (req, res) => {
    res.send('Veterinary Chatbot API is running...');
});
// Primary Chat Route
// This handles both AI Q&A and the Booking Flow
app.post('/api/chat', chatController_1.handleChat);
// Optional: Admin Route to view booked appointments 
app.get('/api/appointments', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const appointments = yield appontement_1.default.find().sort({ createdAt: -1 });
        res.json(appointments);
    }
    catch (error) {
        res.status(500).json({ error: "Failed to fetch appointments" });
    }
}));
// Global Error Handling 
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong on the server!' });
});
// start Server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
