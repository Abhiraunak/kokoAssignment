# Veterinary Chatbot SDK (MERN + Gemini AI)

A website-integrable chatbot SDK designed to answer veterinary questions using Google Gemini AI and handle appointment bookings via a conversational flow. Built with the MERN stack (MongoDB, Express, React, Node.js) and TypeScript.

## Live Link :  
    https://koko-assignment.vercel.app/

## Features

* **Embeddable SDK:** A single script tag (`<script>`) adds the chatbot to any website.
* **AI-Powered:** Uses Google Gemini 1.5 Flash to answer generic pet care questions (e.g., nutrition, vaccination).
* **Domain Restricted:** Strictly adheres to veterinary topics and declines unrelated queries.
* **Appointment Booking:** Built-in deterministic state machine to collect owner details and schedule appointments.
* **Context Aware:** Can accept dynamic context (User Name, Pet Name) from the host website to personalize conversations.

---

## Tech Stack

* **Backend:** Node.js, Express, TypeScript
* **Database:** MongoDB (Mongoose)
* **AI Model:** Google Gemini 1.5 Flash (via Google Generative AI SDK)
* **Frontend:** React, Tailwind CSS, Lucide React
* **Build Tool:** Vite (Configured to bundle as a single `chatbot.js` file)

---

## Prerequisites

Before running the application, ensure you have:
1.  **Node.js** (v21 or higher) installed.
2.  **MongoDB** running locally or a MongoDB Atlas connection string.
3.  **Google Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/)).

---

## Installation & Setup

### 1. Backend Setup

The backend handles API requests, database storage, and AI communication.

1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  **Configuration:** Create a `.env` file in the `backend/` root directory and add the following:
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/vet-chatbot
    # Or your MongoDB Atlas URI
    GEMINI_API_KEY=your_google_gemini_api_key_here
    ```
4.  Start the Development Server:
    ```bash
    npm run dev
    ```
    > **Success Check:** You should see `MongoDB Connected Successfully` and `Server running on port 3000`.

### 2. Frontend / SDK Setup

The frontend is built as an SDK to be embedded in other sites.

1.  Open a new terminal and navigate to the frontend folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  **Build the SDK:** This compiles the React app into a single JavaScript file.
    ```bash
    npm run build
    ```
    > **Note:** The output files (`chatbot.js` and `chatbot.css`) will be generated in the `frontend/dist/` folder.

---

## How to Test the Application

### Method 1: The "Embed" Test (Browser)
This simulates a real client website (like a vet clinic) loading your chatbot.

1.  Ensure the **Backend** is running.
2.  Navigate to the **Project Root** directory.
3.  Locate the `test-client.html` file (create one if missing using the code below).
4.  Open `test-client.html` in your browser.
    * *Recommendation:* Use VS Code's "Live Server" extension to open it to avoid local file path issues.
5.  **Verify:**
    * Click the blue chat icon in the bottom right.
    * **Test AI:** Ask *"What should I feed my cat?"*
    * **Test Context:** If configured in HTML, ask *"Do you know my pet's name?"*
    * **Test Booking:** Say *"I want to book an appointment"* and follow the steps.

### Method 2: API Testing (Postman)
Use this to test the backend logic directly.

* **URL:** `POST http://localhost:3000/api/chat`
* **Headers:** `Content-Type: application/json`

**Scenario A: General Question**
```json
{
  "sessionId": "test-123",
  "message": "Why is my dog sneezing?",
  "context": { "petName": "Buddy" }
}