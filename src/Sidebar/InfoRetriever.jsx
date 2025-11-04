import React, { useState, useEffect, useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle, FileText, Upload, X } from "lucide-react";
import api from "../lib/api.js";

const InfoRetriever = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [copied, setCopied] = useState(false);
  const [pythonCode, setPythonCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch initial message and code when component mounts
  useEffect(() => {
    // Set initial welcome message
    setMessages([{
      id: 1,
      text: "Welcome to Info Retriever! I can help you search, extract, and organize information from various sources. What information are you looking for?",
      sender: "ai",
      timestamp: new Date()
    }]);

    // Fetch example code from code endpoint
    api.get('/code')
      .then(response => {
        setPythonCode(response.data.code || response.data);
      })
      .catch(error => {
        console.error("Error fetching code:", error);
        setPythonCode("# Could not load example code\n# Please try again later");
      });
  }, []);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check if file is PDF
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }
    
    setUploadedFile(file);
    
    // Add success message to chat
    const successMessage = {
      id: messages.length + 1,
      text: `PDF "${file.name}" ready for analysis. You can now ask questions about this document.`,
      sender: "ai",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, successMessage]);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    
    // Add message to chat
    const removedMessage = {
      id: messages.length + 1,
      text: "PDF file removed. You can upload a new file if needed.",
      sender: "ai",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, removedMessage]);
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
    const currentMessage = inputMessage;
    setInputMessage("");
    setIsLoading(true);

    try {
      // Prepare FormData to include both query and file
      const formData = new FormData();
      formData.append('query', currentMessage);
      
      if (uploadedFile) {
        formData.append('file', uploadedFile);
      }

      // Send message to chat endpoint with file
      const response = await api.post('/api/agent/rag/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      const aiMessage = {
        id: messages.length + 2,
        text: response.data.response || response.data.reply || response.data.message || response.data,
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const aiMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error processing your request. Please try again.",
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } finally {
      setIsLoading(false);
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
  <div style={{ display: "flex", gap: "20px", height: "100vh", padding: "20px", background: "transparent" }}>
    <div style={{ flex: 1, display: "flex", gap: "20px" }}>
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
        
        <div style={{ display: "flex", gap: "10px", padding: "20px 20px 0 20px", position: "relative", zIndex: 1 }}>
          <button
            onClick={() => setActiveTab("Chat")}
            style={{
              background: activeTab === "Chat" ? "rgba(139, 92, 246, 0.8)" : "rgba(255, 255, 255, 0.1)",
              color: "#fff",
              padding: "12px 24px",
              borderRadius: "12px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              backdropFilter: "blur(10px)",
              fontWeight: "600"
            }}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab("Code")}
            style={{
              background: activeTab === "Code" ? "rgba(139, 92, 246, 0.8)" : "rgba(255, 255, 255, 0.1)",
              color: "#fff",
              padding: "12px 24px",
              borderRadius: "12px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              backdropFilter: "blur(10px)",
              fontWeight: "600"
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
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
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
                  zIndex: 10,
                  transition: "all 0.3s ease",
                  backdropFilter: "blur(10px)"
                }}
                >
                {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <div style={{ height: "100%", overflow: "auto" }}>
                <SyntaxHighlighter 
                  language="python" 
                  style={vscDarkPlus}
                  customStyle={{
                    margin: 0,
                    borderRadius: "16px",
                    height: "100%",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(20px)",
                    padding: "20px"
                  }}
                >
                  {pythonCode}
                </SyntaxHighlighter>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div style={{ 
                flex: 1, 
                overflowY: "auto", 
                marginBottom: "20px",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "16px",
                padding: "20px",
                background: "rgba(255, 255, 255, 0.05)",
                height: "400px",
                maxHeight: "400px",
                backdropFilter: "blur(20px)"
              }}>
                <div className="overflow-y-auto">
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
                          padding: "14px 18px",
                          borderRadius: "16px",
                          background: message.sender === "user" ? "rgba(139, 92, 246, 0.8)" : "rgba(255, 255, 255, 0.1)",
                          color: "#fff",
                          wordWrap: "break-word",
                          border: message.sender === "user" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                          backdropFilter: "blur(15px)",
                          boxShadow: message.sender === "user" ? "0 4px 20px rgba(139, 92, 246, 0.3)" : "0 4px 20px rgba(255, 255, 255, 0.1)"
                        }}
                      >
                        {message.text}
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "rgba(255, 255, 255, 0.6)",
                          marginTop: "6px",
                          padding: "0 8px"
                        }}
                      >
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      marginBottom: "16px"
                    }}>
                      <div style={{
                        maxWidth: "80%",
                        padding: "14px 18px",
                        borderRadius: "16px",
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        wordWrap: "break-word",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)"
                      }}>
                        Thinking...
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'rgba(139, 92, 246, 0.8)',
                      borderRadius: '50%',
                      width: '44px',
                      height: '44px',
                      cursor: 'pointer',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={22} color="#fff" />
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".pdf"
                    style={{ display: 'none' }}
                  />
                  
                  {uploadedFile ? (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      padding: '10px 16px',
                      borderRadius: '20px',
                      flex: 1,
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      backdropFilter: "blur(15px)"
                    }}>
                      <FileText size={18} color="#8b5cf6" />
                      <span style={{ fontSize: '14px', color: '#fff' }}>
                        {uploadedFile.name}
                      </span>
                      <button 
                        onClick={handleRemoveFile}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <X size={18} color="#ff5555" />
                      </button>
                    </div>
                  ) : (
                    <div style={{ 
                      background: 'rgba(255, 255, 255, 0.1)',
                      padding: '12px 16px',
                      borderRadius: '20px',
                      flex: 1,
                      color: 'rgba(255, 255, 255, 0.7)',
                      fontSize: '14px',
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      backdropFilter: "blur(15px)"
                    }}>
                      Click to upload a PDF file
                    </div>
                  )}
                </div>
                
                <div style={{ display: "flex", gap: "12px" }}>
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={uploadedFile ? `Ask a question about ${uploadedFile.name}` : "What information do you need?"}
                    style={{
                      flex: 1,
                      padding: "14px 20px",
                      borderRadius: "25px",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      background: "rgba(255, 255, 255, 0.1)",
                      color: "#fff",
                      outline: "none",
                      fontSize: "14px",
                      backdropFilter: "blur(15px)",
                      transition: "all 0.3s ease"
                    }}
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={inputMessage.trim() === "" || isLoading}
                    style={{
                      background: inputMessage.trim() === "" || isLoading ? "rgba(255, 255, 255, 0.1)" : "rgba(139, 92, 246, 0.8)",
                      color: "#fff",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      borderRadius: "50%",
                      width: "50px",
                      height: "50px",
                      cursor: inputMessage.trim() === "" || isLoading ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.3s ease",
                      backdropFilter: "blur(15px)",
                      boxShadow: inputMessage.trim() === "" || isLoading ? "none" : "0 4px 20px rgba(139, 92, 246, 0.3)"
                    }}
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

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
            color: "#8b5cf6", 
            marginBottom: "24px", 
            fontSize: "28px",
            fontWeight: "700",
            textAlign: "center",
            textShadow: "0 2px 10px rgba(139, 92, 246, 0.3)"
          }}>INFO RETRIEVER</h2>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: "24px" }}>
              <h3 style={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                marginBottom: "12px", 
                fontSize: "18px",
                fontWeight: "600"
              }}>About:</h3>
              <p style={{ 
                lineHeight: "1.6", 
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "14px"
              }}>
                Advanced information retrieval system that can search, extract, and organize data from multiple sources including web pages, documents, and databases.
              </p>
            </div>
            <div>
              <h3 style={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                marginBottom: "12px", 
                fontSize: "18px",
                fontWeight: "600"
              }}>Features:</h3>
              <ul style={{ 
                color: "rgba(255, 255, 255, 0.8)", 
                lineHeight: "1.8", 
                paddingLeft: "20px",
                fontSize: "14px"
              }}>
                <li style={{ marginBottom: "8px" }}>Web scraping and data extraction</li>
                <li style={{ marginBottom: "8px" }}>Keyword-based content filtering</li>
                <li style={{ marginBottom: "8px" }}>Structured data extraction</li>
                <li style={{ marginBottom: "8px" }}>Multi-source information aggregation</li>
                <li style={{ marginBottom: "8px" }}>PDF document analysis</li>
                <li>AI-powered question answering</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default InfoRetriever;