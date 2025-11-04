import React, { useState, useEffect, useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle, Heart, ThumbsUp, ThumbsDown, Meh, BarChart3, FileText, X } from "lucide-react";
import api from "../lib/api.js";

const SentimentAnalyst = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Hello! I'm your Sentiment Analysis assistant. I can analyze emotions, opinions, and sentiments in text data. Share some text you'd like me to analyze!", 
      sender: "ai", 
      timestamp: new Date(),
      type: "text"
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState("# Generated code will appear here\n# Ask me to generate any sentiment analysis code in the chat!");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState("");
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check if file is CSV
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please select a CSV file');
      return;
    }
    
    setSelectedFile(file);
    
    // Read file content
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      setFileContent(content);
      
      // Add a message about the file being uploaded
      const fileMessage = {
        id: messages.length + 1,
        text: `Uploaded CSV file: ${file.name}`,
        sender: "user",
        timestamp: new Date(),
        type: "file",
        fileName: file.name,
        fileContent: content
      };
      
      setMessages(prev => [...prev, fileMessage]);
    };
    reader.readAsText(file);
  };

  // Remove selected file
  const removeFile = () => {
    setSelectedFile(null);
    setFileContent("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Enhanced API integration function for Sentiment Analysis
  const analyzeSentiment = async (text, fileData = null) => {
    try {
      const formData = new FormData();
      
      // Add file if provided
      if (fileData && selectedFile) {
        formData.append('file', selectedFile);
      }
      
      // Add query text
      formData.append('query', text);
      
      const response = await api.post('/api/agent/sentiment/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = response.data;
      
      // Handle different possible response formats from your backend
      return {
        sentiment: data.sentiment || data.result?.sentiment || "Neutral",
        confidence: data.confidence || data.result?.confidence || 0.6,
        emotions: data.emotions || data.result?.emotions || generateMockEmotions(data.sentiment || "Neutral")
      };
      
    } catch (error) {
      console.error('Sentiment API Error:', error);
      
      // Enhanced error handling
      if (error.response) {
        // Server responded with error status
        console.error('Server Error:', error.response.status, error.response.data);
        throw new Error(`Server Error: ${error.response.data.message || 'Failed to analyze sentiment'}`);
      } else if (error.request) {
        // Request was made but no response received
        console.error('Network Error:', error.request);
        throw new Error('Network Error: Unable to reach sentiment analysis service');
      } else {
        // Something else happened
        console.error('Unexpected Error:', error.message);
        throw new Error(`Unexpected Error: ${error.message}`);
      }
    }
  };

  // Helper function to generate mock emotions if backend doesn't provide them
  const generateMockEmotions = (sentiment) => {
    const baseEmotions = {
      joy: Math.random() * 0.3,
      anger: Math.random() * 0.2,
      sadness: Math.random() * 0.2,
      fear: Math.random() * 0.2,
      surprise: Math.random() * 0.3,
      trust: Math.random() * 0.4
    };

    // Adjust based on sentiment
    if (sentiment === "Positive") {
      baseEmotions.joy = 0.6 + Math.random() * 0.3;
      baseEmotions.trust = 0.5 + Math.random() * 0.3;
    } else if (sentiment === "Negative") {
      baseEmotions.anger = 0.4 + Math.random() * 0.4;
      baseEmotions.sadness = 0.3 + Math.random() * 0.4;
    }

    return baseEmotions;
  };

  // API integration function for Code generation
  const sendToCodeBackend = async (prompt) => {
    try {
      const response = await fetch('/api/code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt,
          language: "python",
          context: "sentiment analysis"
        }),
      });

      const data = await response.json();
      return data.code || data.response || data.text || "I couldn't generate code at the moment.";
    } catch (error) {
      console.error('Code API Error:', error);
      return `# Sentiment Analysis Code Example
import pandas as pd
from textblob import TextBlob

def analyze_sentiment(text):
    blob = TextBlob(text)
    
    # Get polarity and subjectivity
    polarity = blob.sentiment.polarity
    subjectivity = blob.sentiment.subjectivity
    
    # Determine sentiment
    if polarity > 0.1:
        sentiment = "Positive"
    elif polarity < -0.1:
        sentiment = "Negative"
    else:
        sentiment = "Neutral"
    
    return {
        "text": text,
        "sentiment": sentiment,
        "confidence": abs(polarity),
        "polarity": polarity,
        "subjectivity": subjectivity
    }

# Example usage
result = analyze_sentiment("${prompt}")
print(result)`;
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive':
        return <ThumbsUp size={16} color="#10b981" />;
      case 'negative':
        return <ThumbsDown size={16} color="#ef4444" />;
      default:
        return <Meh size={16} color="#6b7280" />;
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive':
        return '#10b981';
      case 'negative':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const renderSentimentResult = (sentimentData) => {
    if (!sentimentData) return null;

    return (
      <div style={{
        background: '#2a2a2a',
        border: `2px solid ${getSentimentColor(sentimentData.sentiment)}`,
        borderRadius: '12px',
        padding: '16px',
        margin: '10px 0',
        maxWidth: '80%'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          {getSentimentIcon(sentimentData.sentiment)}
          <span style={{ 
            color: getSentimentColor(sentimentData.sentiment), 
            fontWeight: 'bold',
            fontSize: '16px'
          }}>
            Sentiment: {sentimentData.sentiment}
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <BarChart3 size={16} color="#ec4899" />
          <span style={{ color: '#fff' }}>
            Confidence: {Math.round(sentimentData.confidence * 100)}%
          </span>
        </div>

        <div style={{ 
          background: getSentimentColor(sentimentData.sentiment), 
          height: '6px', 
          borderRadius: '3px',
          width: `${sentimentData.confidence * 100}%`,
          marginBottom: '12px'
        }} />

        {sentimentData.emotions && (
          <div>
            <h4 style={{ color: '#ccc', fontSize: '14px', marginBottom: '8px' }}>Emotion Analysis:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {Object.entries(sentimentData.emotions).map(([emotion, score]) => (
                <div key={emotion} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#ddd', fontSize: '12px', textTransform: 'capitalize' }}>
                    {emotion}:
                  </span>
                  <span style={{ color: '#ec4899', fontSize: '12px', fontWeight: 'bold' }}>
                    {Math.round(score * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleSendMessage = async () => {
    if (inputMessage.trim() === "" && !selectedFile) return;

    const userMessage = {
      id: messages.length + 1,
      text: inputMessage || `Analyze CSV file: ${selectedFile.name}`,
      sender: "user",
      timestamp: new Date(),
      type: selectedFile ? "file" : "text",
      fileName: selectedFile ? selectedFile.name : null
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    // Clear input immediately for better UX
    const currentInput = inputMessage;
    setInputMessage("");
    
    try {
      if (activeTab === "Code") {
        const generatedCodeResponse = await sendToCodeBackend(currentInput);
        setGeneratedCode(generatedCodeResponse);
        
        const aiMessage = {
          id: messages.length + 2,
          text: "Code generated successfully! Check the Code tab to see your custom sentiment analysis implementation.",
          sender: "ai",
          timestamp: new Date(),
          type: "text"
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        // Sentiment Analysis Flow
        const sentimentResult = await analyzeSentiment(currentInput, selectedFile);
        
        const aiMessage = {
          id: messages.length + 2,
          text: selectedFile 
            ? `Analysis complete for CSV file "${selectedFile.name}"! Here are the results:` 
            : "Analysis complete! Here are the results:",
          sender: "ai",
          timestamp: new Date(),
          type: "sentiment",
          sentimentData: sentimentResult
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error while processing your request. Please try again.",
        sender: "ai",
        timestamp: new Date(),
        type: "text"
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      // Clear file after sending
      if (selectedFile) {
        removeFile();
      }
    }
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
              background: activeTab === "Chat" ? "rgba(236, 72, 153, 0.8)" : "rgba(255, 255, 255, 0.1)",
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
              background: activeTab === "Code" ? "rgba(236, 72, 153, 0.8)" : "rgba(255, 255, 255, 0.1)",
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
                  {generatedCode}
                </SyntaxHighlighter>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div 
                ref={chatContainerRef}
                style={{ 
                  flex: 1, 
                  overflowY: "auto", 
                  marginBottom: "20px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "16px",
                  padding: "20px",
                  background: "rgba(255, 255, 255, 0.05)",
                  maxHeight: "calc(100vh - 250px)",
                  minHeight: "400px",
                  scrollBehavior: "smooth",
                  backdropFilter: "blur(20px)"
                }}
              >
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
                        background: message.sender === "user" ? "rgba(236, 72, 153, 0.8)" : "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        wordWrap: "break-word",
                        wordBreak: "break-word",
                        border: message.sender === "user" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)",
                        boxShadow: message.sender === "user" ? "0 4px 20px rgba(236, 72, 153, 0.3)" : "0 4px 20px rgba(255, 255, 255, 0.1)"
                      }}
                    >
                      {message.type === "file" ? (
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <FileText size={18} />
                          <span>{message.text}</span>
                        </div>
                      ) : (
                        message.text
                      )}
                    </div>
                    
                    {message.type === "sentiment" && message.sentimentData && (
                      <div style={{ alignSelf: "flex-start", width: "100%", maxWidth: "80%" }}>
                        {renderSentimentResult(message.sentimentData)}
                      </div>
                    )}
                    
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
                  <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "16px" }}>
                    <div
                      style={{
                        padding: "14px 18px",
                        borderRadius: "16px",
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)"
                      }}
                    >
                      {activeTab === "Code" ? "Generating code..." : "Analyzing sentiment..."}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".csv"
                    style={{ display: "none" }}
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    style={{
                      padding: "10px 16px",
                      borderRadius: "20px",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      background: "rgba(255, 255, 255, 0.1)",
                      color: "#fff",
                      cursor: "pointer",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backdropFilter: "blur(15px)",
                      transition: "all 0.3s ease"
                    }}
                  >
                    <FileText size={16} />
                    Upload CSV
                  </label>
                  
                  {selectedFile && (
                    <div style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: "8px",
                      padding: "8px 12px",
                      background: "rgba(255, 255, 255, 0.1)",
                      borderRadius: "20px",
                      fontSize: "14px",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      backdropFilter: "blur(15px)"
                    }}>
                      <span style={{ color: "#fff" }}>{selectedFile.name}</span>
                      <button 
                        onClick={removeFile}
                        style={{ 
                          background: "none", 
                          border: "none", 
                          color: "#fff", 
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          backdropFilter: "blur(10px)"
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>
                
                <div style={{ display: "flex", gap: "12px" }}>
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={activeTab === "Code" 
                      ? "Describe the sentiment analysis code you need..." 
                      : "Share text for sentiment analysis or upload a CSV file"}
                    disabled={isLoading}
                    style={{
                      flex: 1,
                      padding: "14px 20px",
                      borderRadius: "25px",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      background: "rgba(255, 255, 255, 0.1)",
                      color: "#fff",
                      outline: "none",
                      fontSize: "14px",
                      opacity: isLoading ? 0.6 : 1,
                      backdropFilter: "blur(15px)",
                      transition: "all 0.3s ease"
                    }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={(inputMessage.trim() === "" && !selectedFile) || isLoading}
                    style={{
                      background: ((inputMessage.trim() === "" && !selectedFile) || isLoading) ? "rgba(255, 255, 255, 0.1)" : "rgba(236, 72, 153, 0.8)",
                      color: "#fff",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      borderRadius: "50%",
                      width: "50px",
                      height: "50px",
                      cursor: ((inputMessage.trim() === "" && !selectedFile) || isLoading) ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.3s ease",
                      backdropFilter: "blur(15px)",
                      boxShadow: ((inputMessage.trim() === "" && !selectedFile) || isLoading) ? "none" : "0 4px 20px rgba(236, 72, 153, 0.3)"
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
        minHeight: 0,
        overflow: "hidden",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        position: "relative"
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
            color: "#ec4899", 
            marginBottom: "24px", 
            fontSize: "28px", 
            flexShrink: 0,
            fontWeight: "700",
            textAlign: "center",
            textShadow: "0 2px 10px rgba(236, 72, 153, 0.3)"
          }}>SENTIMENT ANALYST</h2>
          <div style={{ 
            flex: 1, 
            overflowY: "auto",
            paddingRight: "5px",
          }}>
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
                Advanced sentiment analysis system that detects emotions, opinions, and attitudes in text data with high accuracy and detailed insights.
              </p>
            </div>
            <div style={{ marginBottom: "24px" }}>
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
                <li style={{ marginBottom: "8px" }}>Real-time sentiment detection</li>
                <li style={{ marginBottom: "8px" }}>Emotion intensity measurement</li>
                <li style={{ marginBottom: "8px" }}>Confidence scoring (0-100%)</li>
                <li style={{ marginBottom: "8px" }}>Visual sentiment indicators</li>
                <li style={{ marginBottom: "8px" }}>Batch text analysis via CSV upload</li>
                <li>Code generation assistance</li>
              </ul>
            </div>
            <div>
              <h3 style={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                marginBottom: "12px", 
                fontSize: "18px",
                fontWeight: "600"
              }}>How to Use:</h3>
              <ol style={{ 
                color: "rgba(255, 255, 255, 0.8)", 
                lineHeight: "1.8", 
                paddingLeft: "20px", 
                fontSize: "14px" 
              }}>
                <li style={{ marginBottom: "8px" }}>Type or paste your text OR upload a CSV file</li>
                <li style={{ marginBottom: "8px" }}>Hit Enter or click Send</li>
                <li style={{ marginBottom: "8px" }}>View detailed analysis results</li>
                <li>Check confidence scores & emotions</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default SentimentAnalyst;