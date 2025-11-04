import React, { useState, useRef, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle } from "lucide-react";
import api from "../lib/api.js";

const QandA = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your Q&A assistant. Ask me anything and I'll provide detailed answers!", sender: "ai", timestamp: new Date() }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState("# Generated code will appear here\n# Ask me to generate any code in the chat!");

  // Create a ref for the messages container
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // API integration function for Q&A/Chat using the imported api
  const sendToQABackend = async (question) => {
    try {
      const response = await api.post("/api/agent/qna/", {
        query: question,
        context: "Your context here",
      });

      console.log("QnA Full Response:", response.data);

      // Extract actual text
      const answer =
        response.data.meta.response?.raw ||
        response.data.meta.response?.text ||
        response.data.meta.response?.answer ||
        "I couldn't process your question at the moment.";

      return answer;
    } catch (error) {
      console.error("Q&A API Error:", error.response?.data || error.message);
      return "Sorry, I'm experiencing technical difficulties. Please try again later.";
    }
  };

  // Code API call
  const sendToCodeBackend = async (prompt) => {
    try {
      const response = await api.post("api/agent/code/", {
        prompt,
      });

      return (
        response.data.code ||
        response.data.response ||
        response.data.text ||
        "I couldn't generate code at the moment."
      );
    } catch (error) {
      console.error("Code API Error:", error);
      return "Sorry, I'm experiencing technical difficulties with code generation. Please try again later.";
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
    setIsLoading(true);
    
    try {
      let aiResponse;
      
      if (activeTab === "Code") {
        aiResponse = await sendToCodeBackend(inputMessage);
        setGeneratedCode(aiResponse);
      } else {
        aiResponse = await sendToQABackend(inputMessage);
      }
      
      const aiMessage = {
        id: messages.length + 2,
        text: aiResponse,
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error while processing your request. Please try again.",
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }

    setInputMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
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
        height: "calc(100vh - 64px)", 
        padding: "20px", 
        background: "transparent",
    }}>
      <div style={{ flex: 1, display: "flex", gap: "20px" }}>
        {/* Main Content Container */}
        <div style={{ 
            flex: 2, 
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "24px", 
            display: "flex", 
            flexDirection: "column",
            border: "1px solid rgba(255, 255, 255, 0)",
            // backdropFilter: "blur(20px)",
            boxShadow: "0 8px 32px rgba(31, 38, 135, 0.0)",
            position: "relative",
            overflow: "hidden"
        }}>
          {/* Gradient Overlay */}
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "transparent",
            pointerEvents: "none"
          }} />
          
          <div style={{ display: "flex", gap: "15px", padding: "20px 20px 0 20px", position: "relative", zIndex: 1 }}>
            <button
              onClick={() => setActiveTab("Chat")}
              style={{
                background: activeTab === "Chat" ? "rgba(16, 185, 129, 0.8)" : "rgba(255, 255, 255, 0.1)",
                color: "#fff",
                padding: "12px 24px",
                borderRadius: "12px",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                backdropFilter: "blur(10px)",
                fontWeight: "600",
                fontSize: "14px"
              }}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab("Code")}
              style={{
                background: activeTab === "Code" ? "rgba(16, 185, 129, 0.8)" : "rgba(255, 255, 255, 0.1)",
                color: "#fff",
                padding: "12px 24px",
                borderRadius: "12px",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                backdropFilter: "blur(10px)",
                fontWeight: "600",
                fontSize: "14px"
              }}
            >
              Code
            </button>
          </div>

          <div style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column", minHeight: 0, position: "relative", zIndex: 1 }}>
            {activeTab === "Code" ? (
              <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                  <button
                    onClick={handleCopyCode}
                    style={{
                      background: copied ? "rgba(16, 185, 129, 0.8)" : "rgba(255, 255, 255, 0.1)",
                      color: "#fff",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      padding: "10px 16px",
                      borderRadius: "10px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "14px",
                      transition: "all 0.3s ease",
                      backdropFilter: "blur(10px)"
                    }}
                  >
                    {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
                <div style={{ flex: 1, overflow: "auto" }}>
                  <SyntaxHighlighter 
                    language="python"
                    style={vscDarkPlus}
                    customStyle={{
                      margin: 0,
                      borderRadius: "16px",
                      height: "100%",
                      background: "rgba(255, 255, 255, 0)",
                      border: "1px solid rgba(255, 255, 255, 0)",
                      // backdropFilter: "blur(20px)",
                      padding: "20px"
                    }}
                  >
                    {generatedCode}
                  </SyntaxHighlighter>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
                <div style={{ 
                  
                  flex: 1, 
                  overflowY: "auto", 
                  marginBottom: "20px",
                  marginLeft: "-17px",
                  border: "1px solid rgba(255, 255, 255, 0)",
                  borderRadius: "16px",
                  padding: "0px",
                  background: "rgba(255, 255, 255, 0)",
                  display: "flex",
                  flexDirection: "column",
                  // backdropFilter: "blur(20px)"
                }}>
                  <div style={{ overflowY: "auto", flex: 1 }}>
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: message.sender === "user" ? "flex-end" : "flex-start",
                          marginBottom: "16px"
                        }}
                      >
                        <div
                          style={{
                            maxWidth: "80%",
                            padding: "10px 18px",
                            borderRadius: "14px",
                            background: message.sender === "user" ? "rgba(16, 185, 129, 0.8)" : "rgba(255, 255, 255, 0.0)",
                            color: "#fff",
                            wordWrap: "break-word",
                            border: message.sender === "user" ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid rgba(255, 255, 255, 0.0)",
                            // backdropFilter: "blur(15px)",
                            boxShadow: message.sender === "user" ? "0 4px 20px rgba(16, 185, 129, 0.3)" : "0 4px 20px rgba(255, 255, 255, 0.0)"
                          }}
                        >
                          {message.text}
                        </div>
                        {/* <div
                          style={{
                            fontSize: "12px",
                            color: "rgba(255, 255, 255, 0.6)",
                            marginTop: "6px",
                            padding: "0 8px"
                          }}
                        >
                          {formatTime(message.timestamp)}
                        </div> */}
                      </div>
                    ))}
                    {isLoading && (
                      <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "16px" }}>
                        <div
                          style={{
                            padding: "14px 18px",
                            borderRadius: "20px",
                            background: "rgba(255, 255, 255, 0.1)",
                            color: "#fff",
                            border: "1px solid rgba(255, 255, 255, 0.3)",
                            backdropFilter: "blur(15px)",
                            boxShadow: "0 4px 20px rgba(255, 255, 255, 0.1)"
                          }}
                        >
                          {activeTab === "Code" ? "Generating code..." : "Thinking..."}
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "12px" }}>
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={activeTab === "Code" ? "Describe the code you need..." : "Ask me anything..."}
                    disabled={isLoading}
                    style={{
                      maxWidth: "100%",
                      flex: 1,
                      padding: "10px 20px",
                      borderRadius: "25px",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      background: "rgba(255, 255, 255, 0.05)",
                      color: "#fff",
                      outline: "none",
                      fontSize: "17px",
                      opacity: isLoading ? 0.6 : 1,
                      backdropFilter: "blur(15px)",
                      transition: "all 0.3s ease"
                    }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={inputMessage.trim() === "" || isLoading}
                    style={{
                      background: (inputMessage.trim() === "" || isLoading) ? "rgba(255, 255, 255, 0.1)" : "rgba(16, 185, 129, 0.8)",
                      color: "#fff",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "50%",
                      width: "50px",
                      height: "50px",
                      cursor: (inputMessage.trim() === "" || isLoading) ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.3s ease",
                      backdropFilter: "blur(15px)",
                      boxShadow: (inputMessage.trim() === "" || isLoading) ? "none" : "0 4px 20px rgba(16, 185, 129, 0.3)"
                    }}
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ 
          flex: 1, 
          background: "rgba(255, 255, 255, 0.05)",
          padding: "24px", 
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
          {/* Gradient Overlay */}
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%, rgba(255,255,255,0.05) 100%)",
            pointerEvents: "none"
          }} />
          
          <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column" }}>
            <h2 style={{ 
              color: "#10b981", 
              marginBottom: "24px", 
              fontSize: "28px", 
              fontWeight: "700",
              textAlign: "center",
              textShadow: "0 2px 10px rgba(16, 185, 129, 0.3)"
            }}>
              Q&A ASSISTANT
            </h2>
            
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: "24px" }}>
                <h3 style={{ 
                  color: "rgba(255, 255, 255, 0.9)", 
                  marginBottom: "12px", 
                  fontSize: "18px",
                  fontWeight: "600"
                }}>
                  About:
                </h3>
                <p style={{ 
                  lineHeight: "1.6", 
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "14px"
                }}>
                  An intelligent question-answering system that provides accurate and contextual responses to user queries.
                </p>
              </div>
              <div>
                <h3 style={{ 
                  color: "rgba(255, 255, 255, 0.9)", 
                  marginBottom: "12px", 
                  fontSize: "18px",
                  fontWeight: "600"
                }}>
                  Features:
                </h3>
                <ul style={{ 
                  color: "rgba(255, 255, 255, 0.8)", 
                  lineHeight: "1.8", 
                  paddingLeft: "20px",
                  fontSize: "14px"
                }}>
                  <li style={{ marginBottom: "8px" }}>Natural language understanding</li>
                  <li style={{ marginBottom: "8px" }}>Contextual answer generation</li>
                  <li style={{ marginBottom: "8px" }}>Multi-domain knowledge base</li>
                  <li style={{ marginBottom: "8px" }}>Real-time question processing</li>
                  <li>Code generation in multiple languages</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QandA;