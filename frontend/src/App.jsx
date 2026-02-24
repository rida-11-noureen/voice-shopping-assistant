import { useState } from "react";
function App() {
  const [list, setList] = useState([]);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const startListening = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech Recognition not supported in this browser");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";

  recognition.onresult = async (event) => {
    const spokenText = event.results[0][0].transcript;
    setInput(spokenText);

    const response = await fetch("http://127.0.0.1:8000/process", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: spokenText })
    });

    const data = await response.json();
    setList(data.list);
    setMessage(data.message);
  };

  recognition.start();
  };

  const sendCommand = async () => {
    if (!input) return;

    const response = await fetch("http://127.0.0.1:8000/process", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: input })
    });

    const data = await response.json();
    setList(data.list);
    setMessage(data.message);
    setInput("");
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Voice Shopping Assistant</h1>

      <input
        type="text"
        value={input}
        placeholder="Type: add milk"
        onChange={(e) => setInput(e.target.value)}
        style={{ padding: "10px", width: "300px" }}
      />

      <button
        onClick={sendCommand}
        style={{ padding: "10px", marginLeft: "10px" }}
      >
        Send
      </button>
      <button
       onClick={startListening}
       style={{ padding: "10px", marginLeft: "10px" }}
      >
       🎤 Speak
      </button>
      <p>{message}</p>

      <ul>
        {list.map((item, index) => (
         <li key={index}>
         <strong>{item.name}</strong> — 
          Quantity: {item.quantity} — 
          Category: {item.category}
         </li>
        ))}
      </ul>
    </div>
  );
}

export default App;