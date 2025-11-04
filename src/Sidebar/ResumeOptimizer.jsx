import React, { useState, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle, Upload, FileText } from "lucide-react";

import api from "../lib/api.js";

const ResumeOptimizer = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Welcome to Resume Optimizer! Upload your PDF resume and I'll help optimize it for ATS systems and job descriptions. You can also chat with me for resume advice!", 
      sender: "ai", 
      timestamp: new Date() 
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [codeContent, setCodeContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Fetch code content when Code tab is active
  useEffect(() => {
    if (activeTab === "Code" && !codeContent) {
      fetchCodeContent();
    }
  }, [activeTab]);

  const fetchCodeContent = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/resume-optimizer-code');
      setCodeContent(response.data.code);
    } catch (error) {
      console.error("Error fetching code:", error);
      setCodeContent("Error loading code content. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  // Modified function to handle resume upload with query
  const handleResumeUpload = async (file, query) => {
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file only');
      return;
    }

    try {
      setIsLoading(true);
      
      // Add upload message to chat
      const uploadMessage = {
        id: messages.length + 1,
        text: `📄 Uploaded resume: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
        sender: "user",
        timestamp: new Date()
      };
      
      // Add query message if provided
      let queryMessage = null;
      if (query && query.trim() !== "") {
        queryMessage = {
          id: messages.length + 2,
          text: query,
          sender: "user",
          timestamp: new Date()
        };
      }

      // Create FormData with the structure backend expects
      const formData = new FormData();
      formData.append("query", query || "Please analyze and optimize this resume"); // Use provided query or default
      formData.append("file", file); // The resume file

      // Make API call
      const response = await api.post("/api/agent/resume/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Upload success:", response.data);
      
      // Log the full response for debugging
      console.log("Full API response:", response.data);
      
      // Handle backend response - extract the markdown feedback
      let optimizedText = "";

      // Extract response data
      const responseData = response.data.meta.response?.raw;

      // SIMPLIFIED: CrewAI typically returns an array of task outputs in tasks_output
      if (responseData.tasks_output && Array.isArray(responseData.tasks_output)) {
        // Find the first task output that has a 'raw' property with content
        for (const taskOutput of responseData.tasks_output) {
          if (taskOutput && typeof taskOutput === 'object') {
            // Check if this task output has a raw property with string content
            if (taskOutput.raw && typeof taskOutput.raw === 'string') {
              optimizedText = taskOutput.raw;
              break; // Found what we need, exit loop
            }
            // Some versions might nest the content differently
            else if (taskOutput.result && typeof taskOutput.result === 'string') {
              optimizedText = taskOutput.result;
              break;
            }
          }
        }
      }

      // Fallback: if we couldn't extract from tasks_output, try other locations
      if (!optimizedText) {
        // Check if the response itself is a string (simple case)
        if (typeof responseData === 'string') {
          optimizedText = responseData;
        } 
        // Check if there's a direct response property
        else if (responseData.response && typeof responseData.response === 'string') {
          optimizedText = responseData.response;
        }
        // Check if there's a message property
        else if (responseData.message && typeof responseData.message === 'string') {
          optimizedText = responseData.message;
        }
        // Check if there's a direct output property
        else if (responseData.output && typeof responseData.output === 'string') {
          optimizedText = responseData.output;
        }
        // Ultimate fallback: show meaningful message with partial data
        else {
          optimizedText = "I've analyzed your resume. Here are my optimization suggestions:\n\n";
          
          // Try to extract any text content from the response
          if (responseData.tasks_output && Array.isArray(responseData.tasks_output)) {
            responseData.tasks_output.forEach((task, index) => {
              if (task && typeof task === 'object') {
                optimizedText += `Task ${index + 1}:\n`;
                Object.entries(task).forEach(([key, value]) => {
                  if (typeof value === 'string' && value.trim().length > 0) {
                    optimizedText += `${key}: ${value}\n\n`;
                  }
                });
              }
            });
          } else {
            optimizedText += "Please check the console for detailed response data.";
          }
        }
      }

      // Clean up the markdown if it contains code blocks
      if (optimizedText.startsWith("```markdown")) {
        optimizedText = optimizedText.replace("```markdown", "").replace("```", "").trim();
      }
      else if (optimizedText.startsWith("```")) {
        optimizedText = optimizedText.replace(/```/g, "").trim();
      }

      // Update messages with user messages first
      setMessages(prev => [...prev, uploadMessage]);
      if (queryMessage) {
        setMessages(prev => [...prev, queryMessage]);
      }
      
      // Add AI response with optimization results
      const aiMessage = {
        id: messages.length + (queryMessage ? 3 : 2),
        text: optimizedText,
        sender: "ai",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error("Resume upload error:", error);
      
      // Extract error message from different possible locations
      const errorText = error.response?.data?.response || 
                       error.response?.data?.error || 
                       error.response?.data?.message ||
                       error.message || 
                       "Unknown error processing your resume";
      
      const errorMessage = {
        id: messages.length + 2,
        text: `❌ Error: ${errorText}`,
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Modified send message function to handle both chat and resume upload
  const handleSendMessage = async () => {
    if (inputMessage.trim() === "" && !uploadedFile) return;

    // If there's a file uploaded, send it with the query
    if (uploadedFile) {
      await handleResumeUpload(uploadedFile, inputMessage);
      setInputMessage("");
      setUploadedFile(null); // Clear the file after sending
      return;
    }

    // Regular chat message
    const userMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    
    try {
      setIsLoading(true);
      const response = await api.post('/resume-optimizer-chat', {
        message: inputMessage
      });
      
      const aiMessage = {
        id: messages.length + 2,
        text: response.data.reply,
        sender: "ai",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error. Please try again.",
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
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
      await navigator.clipboard.writeText(codeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setUploadedFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files.length > 0) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

return (
  <div style={{ 
    display: "flex", 
    gap: "14px", 
    height: "92vh", 
    maxHeight: "92vh",
    padding: "14px", 
    background: "transparent",
    boxSizing: "border-box"
  }}>      
    <div style={{ flex: 1, display: "flex", gap: "14px", height: "100%" }}>
      <div style={{ 
        flex: 2, 
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "18px", 
        display: "flex", 
        flexDirection: "column", 
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        position: "relative",
        overflow: "hidden",
        height: "100%"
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
        
        <div style={{ display: "flex", gap: "6px", padding: "14px 14px 0 14px", position: "relative", zIndex: 1 }}>
          <button
            onClick={() => setActiveTab("Chat")}
            style={{
              background: activeTab === "Chat" ? "rgba(239, 68, 68, 0.8)" : "rgba(255, 255, 255, 0.1)",
              color: "#fff",
              padding: "9px 18px",
              borderRadius: "9px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              backdropFilter: "blur(10px)",
              fontWeight: "600",
              fontSize: "12px"
            }}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab("Code")}
            style={{
              background: activeTab === "Code" ? "rgba(239, 68, 68, 0.8)" : "rgba(255, 255, 255, 0.1)",
              color: "#fff",
              padding: "9px 18px",
              borderRadius: "9px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              backdropFilter: "blur(10px)",
              fontWeight: "600",
              fontSize: "12px"
            }}
          >
            Code
          </button>
        </div>

        <div style={{ flex: 1, padding: "14px", display: "flex", flexDirection: "column", position: "relative", zIndex: 1, height: "calc(100% - 56px)" }}>
          {activeTab === "Code" ? (
            <div style={{ position: "relative", flex: 1 }}>
              {codeContent && (
                <button
                  onClick={handleCopyCode}
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    background: copied ? "rgba(16, 185, 129, 0.8)" : "rgba(255, 255, 255, 0.1)",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                    zIndex: 10,
                    transition: "all 0.3s ease",
                    backdropFilter: "blur(10px)"
                  }}
                >
                  {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              )}
              <div style={{ height: "100%", overflow: "auto" }}>
                {isLoading ? (
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "center", 
                    alignItems: "center", 
                    height: "100%",
                    color: "#fff",
                    background: "rgba(255, 255, 255, 0.05)",
                    borderRadius: "12px",
                    backdropFilter: "blur(10px)",
                    fontSize: "13px"
                  }}>
                    Loading code...
                  </div>
                ) : (
                  <SyntaxHighlighter 
                    language="python" 
                    style={vscDarkPlus}
                    customStyle={{
                      margin: 0,
                      borderRadius: "12px",
                      height: "100%",
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      backdropFilter: "blur(20px)",
                      padding: "14px",
                      fontSize: "12px"
                    }}
                  >
                    {codeContent || "// Code will appear here"}
                  </SyntaxHighlighter>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              {/* PDF Upload Area */}
              <div 
                style={{ 
                  border: `2px dashed ${isDragOver ? "rgba(239, 68, 68, 0.8)" : "rgba(255, 255, 255, 0.3)"}`,
                  borderRadius: "12px",
                  padding: "18px",
                  textAlign: "center",
                  marginBottom: "14px",
                  background: isDragOver ? "rgba(239, 68, 68, 0.1)" : "rgba(255, 255, 255, 0.05)",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                  backdropFilter: "blur(15px)"
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('resume-upload').click()}
              >
                <Upload size={28} style={{ color: "#ef4444", marginBottom: "8px" }} />
                <p style={{ color: "#fff", margin: "0 0 8px 0", fontSize: "14px" }}>
                  {uploadedFile ? `📄 ${uploadedFile.name}` : "Drop your PDF resume here or click to browse"}
                </p>
                <p style={{ color: "rgba(255, 255, 255, 0.7)", fontSize: "12px", margin: "0" }}>
                  Supports PDF files only
                </p>
                <input
                  id="resume-upload"
                  type="file"
                  accept="application/pdf"
                  style={{ display: "none" }}
                  onChange={handleFileSelect}
                />
              </div>

              <div style={{ 
                flex: 1, 
                overflowY: "auto", 
                marginBottom: "14px",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "12px",
                padding: "14px",
                background: "rgba(255, 255, 255, 0.05)",
                minHeight: 0,
                height: "calc(100vh - 350px)",
                maxHeight: "calc(100vh - 350px)",
                overflowX: "hidden",
                backdropFilter: "blur(20px)"
              }}>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: message.sender === "user" ? "flex-end" : "flex-start",
                      marginBottom: "12px"
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "80%",
                        padding: "10px 14px",
                        borderRadius: "16px",
                        background: message.sender === "user" ? "rgba(239, 68, 68, 0.8)" : "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        wordWrap: "break-word",
                        whiteSpace: "pre-line",
                        border: message.sender === "user" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)",
                        boxShadow: message.sender === "user" ? "0 4px 20px rgba(239, 68, 68, 0.3)" : "0 4px 20px rgba(255, 255, 255, 0.1)",
                        fontSize: "13px"
                      }}
                    >
                      {message.text}
                    </div>
                    <div
                      style={{
                        fontSize: "10px",
                        color: "rgba(255, 255, 255, 0.6)",
                        marginTop: "4px",
                        padding: "0 6px"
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
                    marginBottom: "12px"
                  }}>
                    <div
                      style={{
                        maxWidth: "80%",
                        padding: "10px 14px",
                        borderRadius: "16px",
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        wordWrap: "break-word",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)",
                        fontSize: "13px"
                      }}
                    >
                      {uploadedFile ? "🔄 Processing your resume..." : "Thinking..."}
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
                  placeholder={uploadedFile ? "Add instructions for resume optimization..." : "Ask about resume optimization or share job description..."}
                  disabled={isLoading}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    borderRadius: "20px",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    background: "rgba(255, 255, 255, 0.1)",
                    color: "#fff",
                    outline: "none",
                    fontSize: "12px",
                    opacity: isLoading ? 0.6 : 1,
                    backdropFilter: "blur(15px)",
                    transition: "all 0.3s ease"
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={(inputMessage.trim() === "" && !uploadedFile) || isLoading}
                  style={{
                    background: (inputMessage.trim() === "" && !uploadedFile) || isLoading ? "rgba(255, 255, 255, 0.1)" : "rgba(239, 68, 68, 0.8)",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    borderRadius: "50%",
                    width: "40px",
                    height: "40px",
                    cursor: (inputMessage.trim() === "" && !uploadedFile) || isLoading ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s ease",
                    backdropFilter: "blur(15px)",
                    boxShadow: (inputMessage.trim() === "" && !uploadedFile) || isLoading ? "none" : "0 4px 20px rgba(239, 68, 68, 0.3)"
                  }}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ 
        flex: 1, 
        background: "rgba(255, 255, 255, 0.05)", 
        padding: "18px", 
        borderRadius: "18px", 
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        position: "relative",
        overflow: "hidden",
        height: "100%"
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
            color: "#ef4444", 
            marginBottom: "18px", 
            fontSize: "22px",
            fontWeight: "700",
            textAlign: "center",
            textShadow: "0 2px 10px rgba(239, 68, 68, 0.3)"
          }}>
            <FileText style={{ display: "inline", marginRight: "10px" }} />
            RESUME OPTIMIZER
          </h2>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: "18px" }}>
              <h3 style={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                marginBottom: "10px", 
                fontSize: "15px",
                fontWeight: "600"
              }}>About:</h3>
              <p style={{ 
                lineHeight: "1.5", 
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "13px"
              }}>
                AI-powered resume optimization tool that analyzes, improves, and tailors your resume for specific job opportunities and ATS systems. Upload your PDF resume to get started!
              </p>
            </div>
            
            <div style={{ marginBottom: "18px" }}>
              <h3 style={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                marginBottom: "10px", 
                fontSize: "15px",
                fontWeight: "600"
              }}>Features:</h3>
              <ul style={{ 
                color: "rgba(255, 255, 255, 0.8)", 
                lineHeight: "1.6", 
                paddingLeft: "16px",
                fontSize: "13px"
              }}>
                <li style={{ marginBottom: "6px" }}>📄 PDF resume upload & text extraction</li>
                <li style={{ marginBottom: "6px" }}>🎯 ATS keyword optimization</li>
                <li style={{ marginBottom: "6px" }}>📋 Job description alignment</li>
                <li style={{ marginBottom: "6px" }}>✨ Content & formatting suggestions</li>
                <li>💬 Interactive chat support</li>
              </ul>
            </div>

            {uploadedFile && (
              <div style={{ 
                background: "rgba(255, 255, 255, 0.05)", 
                padding: "12px", 
                borderRadius: "10px",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(15px)"
              }}>
                <h3 style={{ 
                  color: "#10b981", 
                  marginBottom: "8px", 
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  📄 Current File:
                </h3>
                <p style={{ color: "rgba(255, 255, 255, 0.8)", margin: "0", fontSize: "12px" }}>
                  {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)
                </p>
                <button
                  onClick={() => setUploadedFile(null)}
                  style={{
                    background: "rgba(239, 68, 68, 0.8)",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    padding: "6px 12px",
                    borderRadius: "7px",
                    cursor: "pointer",
                    marginTop: "10px",
                    fontSize: "12px",
                    backdropFilter: "blur(10px)",
                    transition: "all 0.3s ease"
                  }}
                >
                  Remove File
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default ResumeOptimizer;