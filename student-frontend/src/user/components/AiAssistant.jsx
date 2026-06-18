import React, { useState, useEffect, useRef } from "react";
import API from "../../services/api";
import "./AiAssistant.css";

const parseMarkdown = (text) => {
  if (!text) return "";
  const lines = text.split("\n");
  let inCodeBlock = false;
  let codeContent = [];

  return lines.map((line, idx) => {
    // Check code blocks
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        inCodeBlock = false;
        const code = codeContent.join("\n");
        codeContent = [];
        return (
          <pre key={idx} className="ai-code-block">
            <code>{code}</code>
          </pre>
        );
      } else {
        inCodeBlock = true;
        return null;
      }
    }

    if (inCodeBlock) {
      codeContent.push(line);
      return null;
    }

    // Headings
    if (line.startsWith("### ")) {
      return <h3 key={idx} className="ai-h3">{line.replace("### ", "")}</h3>;
    }
    if (line.startsWith("#### ")) {
      return <h4 key={idx} className="ai-h4">{line.replace("#### ", "")}</h4>;
    }

    // Bullet points
    if (line.trim().startsWith("- ")) {
      const content = line.trim().replace("- ", "");
      return <li key={idx} className="ai-list-item">{formatInline(content)}</li>;
    }
    
    // Numbered lists
    if (/^\d+\.\s/.test(line.trim())) {
      const content = line.trim().replace(/^\d+\.\s/, "");
      return <li key={idx} className="ai-list-item-numbered">{formatInline(content)}</li>;
    }

    // Regular paragraph
    if (line.trim() === "") return <div key={idx} className="ai-spacing" />;

    return <p key={idx} className="ai-p">{formatInline(line)}</p>;
  }).filter(el => el !== null);
};

const formatInline = (text) => {
  const parts = [];
  let currentText = text;
  let index = 0;

  while (currentText.length > 0) {
    const boldIndex = currentText.indexOf("**");
    const codeIndex = currentText.indexOf("`");

    if (boldIndex === -1 && codeIndex === -1) {
      parts.push(<span key={index++}>{currentText}</span>);
      break;
    }

    if (boldIndex !== -1 && (codeIndex === -1 || boldIndex < codeIndex)) {
      if (boldIndex > 0) {
        parts.push(<span key={index++}>{currentText.substring(0, boldIndex)}</span>);
      }
      const nextBold = currentText.indexOf("**", boldIndex + 2);
      if (nextBold !== -1) {
        parts.push(<strong key={index++} className="ai-strong">{currentText.substring(boldIndex + 2, nextBold)}</strong>);
        currentText = currentText.substring(nextBold + 2);
      } else {
        parts.push(<span key={index++}>{currentText.substring(boldIndex)}</span>);
        break;
      }
    } else {
      if (codeIndex > 0) {
        parts.push(<span key={index++}>{currentText.substring(0, codeIndex)}</span>);
      }
      const nextCode = currentText.indexOf("`", codeIndex + 1);
      if (nextCode !== -1) {
        parts.push(<code key={index++} className="ai-inline-code">{currentText.substring(codeIndex + 1, nextCode)}</code>);
        currentText = currentText.substring(nextCode + 1);
      } else {
        parts.push(<span key={index++}>{currentText.substring(codeIndex)}</span>);
        break;
      }
    }
  }
  return parts;
};

function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! 👋 I am your built-in AI Coding Tutor. How can I help you learn today? You can ask me about Recursion, OOP, Stack, Queue, Arrays, or how to use the LMS!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || input;
    if (!textToSend.trim()) return;

    // Add user message
    setMessages((prev) => [...prev, { sender: "user", text: textToSend }]);
    if (!messageText) setInput("");
    setLoading(true);

    try {
      const res = await API.post("/user/ai/chat", { message: textToSend });
      const reply = res.data.reply || "Sorry, I am unable to answer right now. ❌";
      setMessages((prev) => [...prev, { sender: "ai", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Failed to connect to AI server. Please make sure the backend is running! 🌐" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (topic) => {
    handleSend(topic);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="ai-assistant-container">
      {/* Floating Action Button */}
      <button 
        className={`ai-fab ${isOpen ? "active" : ""}`} 
        onClick={() => setIsOpen(!isOpen)}
        title="AI Coding Assistant"
      >
        {isOpen ? "✕" : "🤖"}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className="ai-chat-window">
          <div className="ai-chat-header">
            <div className="ai-chat-title">
              <span className="ai-avatar-icon">🤖</span>
              <div>
                <h4>AI Coding Tutor</h4>
                <span className="ai-status">Online • Local AI Assistant</span>
              </div>
            </div>
            <button className="ai-close-btn" onClick={() => setIsOpen(false)}>✕</button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`ai-message-bubble ${msg.sender}`}>
                <div className="msg-content">
                  {msg.sender === "ai" ? parseMarkdown(msg.text) : msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="ai-message-bubble ai loading">
                <div className="ai-loader-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Prompt Suggestions */}
          {messages.length === 1 && (
            <div className="ai-suggestions">
              <button onClick={() => handleSuggestionClick("Explain Recursion")}>🔄 Recursion</button>
              <button onClick={() => handleSuggestionClick("Explain OOP pillars")}>🏛️ OOP pillars</button>
              <button onClick={() => handleSuggestionClick("What is Stack?")}>🥞 Stack</button>
              <button onClick={() => handleSuggestionClick("How to use LMS?")}>🏫 LMS Guide</button>
            </div>
          )}

          <div className="ai-chat-input-area">
            <textarea
              placeholder="Ask about programming or LMS..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              rows={1}
            />
            <button 
              className="ai-send-btn" 
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AiAssistant;
