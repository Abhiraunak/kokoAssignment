import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Import Tailwind styles
import ChatWidget from './components/chatWidget';

// Create a unique container for our widget
const widgetId = 'vet-chatbot-root';
let widgetContainer = document.getElementById(widgetId);

if (!widgetContainer) {
  widgetContainer = document.createElement('div');
  widgetContainer.id = widgetId;
  document.body.appendChild(widgetContainer);
}

// Mount the React App (ChatWidget) into that container
ReactDOM.createRoot(widgetContainer).render(
  <React.StrictMode>
    <ChatWidget />
  </React.StrictMode>
);


console.log("Veterinary Chatbot SDK Loaded");