import ChatWidget from "./components/chatWidget";


function App() {
  return (
    <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Veterinary Clinic Website</h1>
        <p className="text-gray-600">The chatbot widget should appear in the bottom right corner.</p>
        
        {/* Optional: Simulate the config object being set by the website owner */}
        <button 
          className="mt-8 px-4 py-2 bg-gray-800 text-white rounded"
          onClick={() => {
            window.VetChatbotConfig = { userName: "Abhishek", petName: "Rocky" };
            alert("Context Loaded! Open the chat to see the difference.");
          }}
        >
          Load Context (Simulate)
        </button>
      </div>

      {/* The Widget */}
      <ChatWidget />
    </div>
  );
}

export default App;