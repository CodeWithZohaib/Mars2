import React, { useState, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle } from "lucide-react";
import api from "../lib/api.js";

const DecisionSupport = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Welcome to Decision Support AI! I can help you analyze options, weigh pros and cons, and make informed decisions. What decision are you facing?", 
      sender: "ai", 
      timestamp: new Date() 
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [pythonCode, setPythonCode] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch sample code when component mounts or tab changes to Code
  useEffect(() => {
    if (activeTab === "Code" && !pythonCode) {
      fetchSampleCode();
    }
  }, [activeTab]);

  const fetchSampleCode = async () => {
    try {
      setLoading(true);
      const response = await api.get("/decision-support/code-sample");
      setPythonCode(response.data.code);
    } catch (error) {
      console.error("Failed to fetch code sample:", error);
      setPythonCode("Error loading code sample. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (inputMessage.trim() === "") return;

    const userMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    
    try {
      setLoading(true);
      const response = await api.post("/decision-support/chat", {
        message: inputMessage,
        conversationHistory: messages
      });

      const aiMessage = {
        id: messages.length + 2,
        text: response.data.reply,
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Failed to get AI response:", error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I'm having trouble processing your request. Please try again later.",
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(pythonCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

return (
  <div style={{ 
    display: "flex", 
    gap: "20px", 
    height: "100vh", 
    padding: "20px", 
    background: "transparent"
  }}>      
    <div style={{ flex: 1, display: "flex", gap: "20px" }}>
      {/* Main Content Container - Glassmorphism applied only to outer box */}
      <div style={{ 
        flex: 2, 
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "24px", 
        display: "flex", 
        flexDirection: "column",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Gradient Overlay for outer container */}
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%, rgba(255,255,255,0.05) 100%)",
          pointerEvents: "none"
        }} />
        
        {/* Inner content remains unchanged */}
        <div style={{ display: "flex", gap: "10px", padding: "20px 20px 0 20px", position: "relative", zIndex: 1 }}>
          <button
            onClick={() => setActiveTab("Chat")}
            style={{
              background: activeTab === "Chat" ? "#f59e0b" : "transparent",
              color: "#fff",
              padding: "10px 20px",
              borderRadius: "10px",
              border: "1px solid #555",
              cursor: "pointer",
              transition: "background 0.3s"
            }}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab("Code")}
            style={{
              background: activeTab === "Code" ? "#f59e0b" : "transparent",
              color: "#fff",
              padding: "10px 20px",
              borderRadius: "10px",
              border: "1px solid #555",
              cursor: "pointer",
              transition: "background 0.3s"
            }}
          >
            Code
          </button>
        </div>

        <div style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>
          {activeTab === "Code" ? (
            <div style={{ position: "relative", flex: 1 }}>
              <button
                onClick={handleCopyCode}
                disabled={!pythonCode || loading}
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: copied ? "#10b981" : "transparent",
                  color: "#fff",
                  border: "1px solid #555",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "12px",
                  zIndex: 10,
                  transition: "all 0.3s",
                  opacity: loading ? 0.7 : 1
                }}
              >
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <div style={{ height: "100%", overflow: "auto" }}>
                {loading ? (
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "center", 
                    alignItems: "center", 
                    height: "100%",
                    color: "#fff"
                  }}>
                    Loading code sample...
                  </div>
                ) : (
                  <SyntaxHighlighter 
                    language="python" 
                    style={vscDarkPlus}
                    customStyle={{
                      margin: 0,
                      borderRadius: "8px",
                      height: "100%",
                      background: "transparent"
                    }}
                  >
                    {pythonCode}
                  </SyntaxHighlighter>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div style={{ 
                flex: 1, 
                overflowY: "auto", 
                marginBottom: "20px",
                border: "1px solid #555",
                borderRadius: "8px",
                padding: "15px",
                background: "transparent"
              }}>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: message.sender === "user" ? "flex-end" : "flex-start",
                      marginBottom: "15px"
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "80%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        background: message.sender === "user" ? "#f59e0b" : "transparent",
                        color: "#fff",
                        wordWrap: "break-word",
                        border: message.sender === "user" ? "none" : "1px solid #555"
                      }}
                    >
                      {message.text}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#888",
                        marginTop: "4px"
                      }}
                    >
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    marginBottom: "15px"
                  }}>
                    <div
                      style={{
                        maxWidth: "80%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        background: "transparent",
                        color: "#fff",
                        wordWrap: "break-word",
                        border: "1px solid #555"
                      }}
                    >
                      Thinking...
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Describe your decision..."
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: "25px",
                    border: "1px solid #555",
                    background: "transparent",
                    color: "#fff",
                    outline: "none",
                    fontSize: "14px",
                    opacity: loading ? 0.7 : 1
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={inputMessage.trim() === "" || loading}
                  style={{
                    background: inputMessage.trim() === "" || loading ? "transparent" : "#f59e0b",
                    color: "#fff",
                    border: "1px solid #555",
                    borderRadius: "50%",
                    width: "45px",
                    height: "45px",
                    cursor: inputMessage.trim() === "" || loading ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s",
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Container - Glassmorphism applied only to outer box */}
      <div style={{ 
        flex: 1, 
        background: "rgba(255, 255, 255, 0.05)", 
        padding: "20px", 
        borderRadius: "24px", 
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Gradient Overlay for outer container */}
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%, rgba(255,255,255,0.05) 100%)",
          pointerEvents: "none"
        }} />
        
        {/* Inner sidebar content remains unchanged */}
        <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column" }}>
          <h2 style={{ color: "#f59e0b", marginBottom: "20px", fontSize: "24px" }}>DECISION SUPPORT</h2>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: "20px" }}>
              <h3 style={{ color: "#ccc", marginBottom: "10px" }}>About:</h3>
              <p style={{ lineHeight: "1.6", color: "#ddd" }}>
                An intelligent system that helps you make informed decisions by analyzing options, weighing criteria, and providing data-driven recommendations.
              </p>
            </div>
            <div>
              <h3 style={{ color: "#ccc", marginBottom: "10px" }}>Features:</h3>
              <ul style={{ color: "#ddd", lineHeight: "1.6", paddingLeft: "20px" }}>
                <li>Multi-criteria decision analysis</li>
                <li>Risk assessment and evaluation</li>
                <li>Weighted scoring algorithms</li>
                <li>Decision tree visualization</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default DecisionSupport;