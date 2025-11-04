import React, { useState, useRef, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle, Loader2, Play, Save, Upload, X } from "lucide-react";
import api from "../lib/api.js";

const EmailAutomation = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Hello! I'm your Email Automation assistant. I can help you create, schedule, and manage automated email campaigns. What would you like to automate?", 
      sender: "ai", 
      timestamp: new Date() 
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState("");
  const [codeExecutionResult, setCodeExecutionResult] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [pythonCode, setPythonCode] = useState("");
  
  // File upload states
  const [csvFile, setCsvFile] = useState(null);
  const [simpleFile, setSimpleFile] = useState(null);
  const csvFileInputRef = useRef(null);
  const simpleFileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const callChatAPI = async (message, csv, File) => {
    try {
      const formData = new FormData();
      formData.append("query", message);
      
      if (csv) {
        formData.append("csv", csv);
      }
      if (File) {
        formData.append("file", File);
      }
      const response = await api.post('/api/agent/auto/', formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // stop stop sotp stop stop stop sto pstop sotp stop 
      console.log("Watch here :",response.data)
      
      return  response.data.meta.response?.raw || "I understand your request. Let me help you with email automation.";
    } catch (error) {
      console.error('Chat API Error:', error);
      return "I'm having trouble connecting right now. Let me provide some general guidance on email automation.";
    }
  };

  const callCodeGenerationAPI = async (prompt) => {
    try {
      const response = await api.post('/generate-code', {
        prompt: prompt,
        language: 'python',
        framework: 'email_automation'
      });
      return response.data.code || response.data.generated_code || response.data.response || "";
    } catch (error) {
      console.error('Code Generation API Error:', error);
      return "";
    }
  };

  const executeCode = async (code) => {
    try {
      setIsExecuting(true);
      const response = await api.post('/execute-code', {
        code: code,
        language: 'python'
      });
      setCodeExecutionResult(response.data.output || response.data.result || response.data.response || "Code executed successfully!");
    } catch (error) {
      console.error('Code Execution API Error:', error);
      setCodeExecutionResult(`Error: ${error.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSendMessage = async () => {
    if (inputMessage.trim() === "" && !csvFile && !simpleFile) return;

    const userMessage = {
      id: messages.length + 1,
      text: inputMessage || (csvFile ? `Uploaded CSV: ${csvFile.name}` : '') + (simpleFile ? ` Uploaded file: ${simpleFile.name}` : ''),
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    try {
      const aiResponse = await callChatAPI(inputMessage, csvFile, simpleFile);
      const isCodeRequest = inputMessage.toLowerCase().includes('code') || 
                           inputMessage.toLowerCase().includes('generate') ||
                           inputMessage.toLowerCase().includes('create script') ||
                           inputMessage.toLowerCase().includes('automate') ||
                           inputMessage.toLowerCase().includes('write') ||
                           inputMessage.toLowerCase().includes('build');
      
      let generatedCodeResponse = "";
      
      if (isCodeRequest) {
        generatedCodeResponse = await callCodeGenerationAPI(inputMessage);
        if (generatedCodeResponse) {
          setGeneratedCode(generatedCodeResponse);
          setPythonCode(generatedCodeResponse);
        }
      }
      
      const aiMessage = {
        id: messages.length + 2,
        text: aiResponse,
        sender: "ai",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      if (isCodeRequest && generatedCodeResponse) {
        const codeMessage = {
          id: messages.length + 3,
          text: "I've generated the code for you! You can view it in the Code tab and execute it there.",
          sender: "ai",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, codeMessage]);
      }
    } catch (error) {
      console.error('Error handling message:', error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error. Please try again.",
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      // Clear files after sending
      setCsvFile(null);
      setSimpleFile(null);
    }

    setInputMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyCode = async () => {
    try {
      if (!pythonCode) {
        alert('No code to copy!');
        return;
      }
      await navigator.clipboard.writeText(pythonCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
      alert('Failed to copy code to clipboard');
    }
  };

  const handleExecuteCode = () => {
    if (!pythonCode.trim()) {
      setCodeExecutionResult("Error: No code to execute!");
      return;
    }
    executeCode(pythonCode);
  };

  const handleSaveCode = async () => {
    try {
      if (!pythonCode.trim()) {
        alert('No code to save!');
        return;
      }

      const response = await api.post('/save-code', {
        code: pythonCode,
        filename: `email_automation_${Date.now()}.py`
      });
      
      if (response.data.success) {
        alert('Code saved successfully!');
      } else {
        throw new Error('Save operation failed');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Error saving code');
    }
  };

  const handleCsvFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCsvFile(file);
    }
  };

  const handleSimpleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSimpleFile(file);
    }
  };

  const removeCsvFile = () => {
    setCsvFile(null);
    if (csvFileInputRef.current) {
      csvFileInputRef.current.value = "";
    }
  };

  const removeSimpleFile = () => {
    setSimpleFile(null);
    if (simpleFileInputRef.current) {
      simpleFileInputRef.current.value = "";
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
              background: activeTab === "Chat" ? "rgba(59, 130, 246, 0.8)" : "rgba(255, 255, 255, 0.1)",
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
              background: activeTab === "Code" ? "rgba(59, 130, 246, 0.8)" : "rgba(255, 255, 255, 0.1)",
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
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div style={{ 
                display: "flex", 
                gap: "12px", 
                marginBottom: "16px",
                padding: "16px",
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "12px",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(15px)"
              }}>
                <button
                  onClick={handleCopyCode}
                  disabled={!pythonCode}
                  style={{
                    background: copied ? "rgba(16, 185, 129, 0.8)" : (!pythonCode ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.1)"),
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    cursor: !pythonCode ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "14px",
                    transition: "all 0.3s ease",
                    opacity: !pythonCode ? 0.5 : 1,
                    backdropFilter: "blur(10px)"
                  }}
                >
                  {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                
                <button
                  onClick={handleExecuteCode}
                  disabled={isExecuting || !pythonCode}
                  style={{
                    background: !pythonCode ? "rgba(255, 255, 255, 0.1)" : "rgba(16, 185, 129, 0.8)",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    cursor: (isExecuting || !pythonCode) ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "14px",
                    opacity: (isExecuting || !pythonCode) ? 0.5 : 1,
                    backdropFilter: "blur(10px)",
                    transition: "all 0.3s ease"
                  }}
                >
                  {isExecuting ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Play size={16} />}
                  {isExecuting ? "Running..." : "Run Code"}
                </button>
                
                <button
                  onClick={handleSaveCode}
                  disabled={!pythonCode}
                  style={{
                    background: !pythonCode ? "rgba(255, 255, 255, 0.1)" : "rgba(139, 92, 246, 0.8)",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    cursor: !pythonCode ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "14px",
                    opacity: !pythonCode ? 0.5 : 1,
                    backdropFilter: "blur(10px)",
                    transition: "all 0.3s ease"
                  }}
                >
                  <Save size={16} />
                  Save
                </button>
              </div>

              <div style={{ position: "relative", flex: 1, marginBottom: "16px" }}>
                {pythonCode ? (
                  <div style={{ height: "100%", overflow: "auto" }}>
                    <SyntaxHighlighter 
                      language="python" 
                      style={vscDarkPlus}
                      customStyle={{
                        margin: 0,
                        borderRadius: "16px",
                        height: "100%",
                        fontSize: "14px",
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        backdropFilter: "blur(20px)",
                        padding: "20px"
                      }}
                    >
                      {pythonCode}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <div style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255, 255, 255, 0.05)",
                    borderRadius: "16px",
                    border: "2px dashed rgba(255, 255, 255, 0.2)",
                    color: "rgba(255, 255, 255, 0.7)",
                    fontSize: "16px",
                    textAlign: "center",
                    padding: "20px",
                    backdropFilter: "blur(10px)"
                  }}>
                    <div>
                      <p style={{ margin: "0 0 12px 0" }}>No code generated yet</p>
                      <p style={{ margin: 0, fontSize: "14px", color: "rgba(255, 255, 255, 0.6)" }}>
                        Go to the Chat tab and ask me to generate email automation code!
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {codeExecutionResult && (
                <div style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "12px",
                  padding: "16px",
                  maxHeight: "150px",
                  overflowY: "auto",
                  backdropFilter: "blur(15px)"
                }}>
                  <h4 style={{ color: "#fff", margin: "0 0 12px 0", fontSize: "14px", fontWeight: "600" }}>Output:</h4>
                  <pre style={{ 
                    color: codeExecutionResult.startsWith('Error:') ? "rgba(239, 68, 68, 0.9)" : "rgba(16, 185, 129, 0.9)", 
                    margin: 0, 
                    fontSize: "12px",
                    whiteSpace: "pre-wrap"
                  }}>
                    {codeExecutionResult}
                  </pre>
                </div>
              )}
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
                          background: message.sender === "user" ? "rgba(59, 130, 246, 0.8)" : "rgba(255, 255, 255, 0.1)",
                          color: "#fff",
                          wordWrap: "break-word",
                          border: message.sender === "user" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                          backdropFilter: "blur(15px)",
                          boxShadow: message.sender === "user" ? "0 4px 20px rgba(59, 130, 246, 0.3)" : "0 4px 20px rgba(255, 255, 255, 0.1)"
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
                      alignItems: "center", 
                      gap: "12px", 
                      color: "rgba(255, 255, 255, 0.7)", 
                      fontSize: "14px",
                      padding: "12px 0"
                    }}>
                      <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                      AI is thinking...
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", gap: "12px" }}>
                  <div style={{ flex: 1, position: "relative" }}>
                    <input
                      type="file"
                      ref={csvFileInputRef}
                      onChange={handleCsvFileChange}
                      accept=".csv"
                      style={{ display: "none" }}
                      id="csv-file-input"
                    />
                    <label
                      htmlFor="csv-file-input"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "12px 16px",
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "14px",
                        width: "100%",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)",
                        transition: "all 0.3s ease"
                      }}
                    >
                      <Upload size={18} />
                      {csvFile ? csvFile.name : "Upload CSV file"}
                    </label>
                    {csvFile && (
                      <button
                        onClick={removeCsvFile}
                        style={{
                          position: "absolute",
                          right: "8px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "transparent",
                          border: "none",
                          color: "#fff",
                          cursor: "pointer",
                          backdropFilter: "blur(10px)"
                        }}
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                  
                  <div style={{ flex: 1, position: "relative" }}>
                    <input
                      type="file"
                      ref={simpleFileInputRef}
                      onChange={handleSimpleFileChange}
                      style={{ display: "none" }}
                      id="simple-file-input"
                    />
                    <label
                      htmlFor="simple-file-input"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "12px 16px",
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#fff",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "14px",
                        width: "100%",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                        backdropFilter: "blur(15px)",
                        transition: "all 0.3s ease"
                      }}
                    >
                      <Upload size={18} />
                      {simpleFile ? simpleFile.name : "Upload other file"}
                    </label>
                    {simpleFile && (
                      <button
                        onClick={removeSimpleFile}
                        style={{
                          position: "absolute",
                          right: "8px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "transparent",
                          border: "none",
                          color: "#fff",
                          cursor: "pointer",
                          backdropFilter: "blur(10px)"
                        }}
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "12px" }}>
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Describe your email automation needs or upload files..."
                    disabled={isLoading}
                    style={{
                      flex: 1,
                      padding: "14px 20px",
                      borderRadius: "25px",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      background: "rgba(255, 255, 255, 0.1)",
                      color: "#fff",
                      outline: "none",
                      opacity: isLoading ? 0.6 : 1,
                      backdropFilter: "blur(15px)",
                      transition: "all 0.3s ease"
                    }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={isLoading || (inputMessage.trim() === "" && !csvFile && !simpleFile)}
                    style={{
                      background: (isLoading || (inputMessage.trim() === "" && !csvFile && !simpleFile)) ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.8)",
                      color: "#fff",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      borderRadius: "25px",
                      padding: "0 24px",
                      cursor: (isLoading || (inputMessage.trim() === "" && !csvFile && !simpleFile)) ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backdropFilter: "blur(15px)",
                      transition: "all 0.3s ease",
                      boxShadow: (isLoading || (inputMessage.trim() === "" && !csvFile && !simpleFile)) ? "none" : "0 4px 20px rgba(59, 130, 246, 0.3)"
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
        width: "350px",
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "24px",
        padding: "30px",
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
            color: "#3b82f6",
            fontSize: "28px",
            fontWeight: "bold",
            marginBottom: "30px",
            textAlign: "center",
            letterSpacing: "1px",
            textShadow: "0 2px 10px rgba(59, 130, 246, 0.3)"
          }}>
            EMAIL AUTOMATION
          </h2>

          <div style={{ marginBottom: "30px" }}>
            <h3 style={{ 
              color: "rgba(255, 255, 255, 0.9)", 
              marginBottom: "15px", 
              fontSize: "18px",
              fontWeight: "600"
            }}>
              About:
            </h3>
            <p style={{ 
              color: "rgba(255, 255, 255, 0.8)", 
              lineHeight: "1.6",
              fontSize: "16px",
              marginBottom: 0
            }}>
              An intelligent assistant for creating and managing automated email campaigns.
            </p>
          </div>
          
          <div>
            <h3 style={{ 
              color: "rgba(255, 255, 255, 0.9)", 
              marginBottom: "20px", 
              fontSize: "18px",
              fontWeight: "600"
            }}>
              Features:
            </h3>
            <div style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "16px", lineHeight: "1.8" }}>
              <div style={{ marginBottom: "12px", paddingLeft: "20px", position: "relative" }}>
                <span style={{ position: "absolute", left: "0", color: "#3b82f6" }}>•</span>
                AI-powered email automation
              </div>
              <div style={{ marginBottom: "12px", paddingLeft: "20px", position: "relative" }}>
                <span style={{ position: "absolute", left: "0", color: "#3b82f6" }}>•</span>
                CSV and file upload support
              </div>
              <div style={{ marginBottom: "12px", paddingLeft: "20px", position: "relative" }}>
                <span style={{ position: "absolute", left: "0", color: "#3b82f6" }}>•</span>
                Python code generation
              </div>
              <div style={{ marginBottom: "12px", paddingLeft: "20px", position: "relative" }}>
                <span style={{ position: "absolute", left: "0", color: "#3b82f6" }}>•</span>
                Real-time execution
              </div>
              <div style={{ marginBottom: "12px", paddingLeft: "20px", position: "relative" }}>
                <span style={{ position: "absolute", left: "0", color: "#3b82f6" }}>•</span>
                Interactive chat interface
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);


};

export default EmailAutomation;