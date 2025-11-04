import React, { useState, useEffect, useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Send, CheckCircle, AlertCircle } from "lucide-react";
import api from "../lib/api.js";

const TalentSourcing = () => {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pythonCode, setPythonCode] = useState("");
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Set initial message and code example on component mount
  useEffect(() => {
    setMessages([{
      id: 1,
      text: "Welcome to Talent Sourcing AI! How can I help you find top talent today?",
      sender: "ai",
      timestamp: new Date()
    }]);
    
    setPythonCode(`import requests

url = "${api.defaults.baseURL || 'https://your-api-domain.com'}/api/agent/talent/"
headers = {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
}

payload = {
    "description": "Looking for Java developer in Bangalore"
}

try:
    response = requests.post(url, headers=headers, json=payload)
    response.raise_for_status()  # Raises an exception for 4xx/5xx errors
    data = response.json()
    
    # Extract the response text based on the actual backend format
    response_text = data.get('response', {}).get('result', {}).get('raw', "I understand your request. Let me help you with talent sourcing.")
    print("AI Response:", response_text)
    
    # You can also access other fields:
    job_description = data.get('response', {}).get('job_description', '')
    num_candidates = data.get('response', {}).get('num_candidates', 0)
    print(f"Job Description: {job_description}")
    print(f"Number of Candidates: {num_candidates}")
    
except requests.exceptions.RequestException as e:
    print("Request failed:", e)
except ValueError as e:
    print("Failed to parse JSON response:", e)`);
  }, []);

  const handleSendMessage = async () => {
    if (inputMessage.trim() === "") return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setError(null);
    
    try {
      setLoading(true);
      
      console.log("Sending request to:", "/api/agent/talent/");
      console.log("Payload:", { description: inputMessage });
      
      // Send message to API with the correct payload structure
      const response = await api.post("/api/agent/talent/", {
        description: inputMessage
      });

      console.log("Full Response received:", response);
      console.log("Response data:", response.data);
      
      // Extract response using the correct format based on your backend response
 let responseText = "I understand your request. Let me help you with talent sourcing.";

try {
  // Check if the expected nested properties exist
  if (response?.data?.meta?.response?.result?.raw) {
    // Try to parse the raw response if it's a JSON string
    try {
      const parsedRaw = JSON.parse(response.data.meta.response.result.raw);
      if (parsedRaw.profiles_with_email && parsedRaw.profiles_with_email.length > 0) {
        const totalCandidates = parsedRaw.profiles_with_email.length;
        responseText = `🎉 Found ${totalCandidates} candidates! Here are the detailed profiles:\n\n`;
        
        // Show all profiles with full details
        parsedRaw.profiles_with_email.forEach((profile, index) => {
          responseText += `👤 ${index + 1}. ${profile.name}\n`;
          responseText += `   🏢 Company: ${profile.company || 'Not specified'}\n`;
          responseText += `   📧 Email: ${profile.email || 'Not available'}\n`;
          responseText += `   📍 Location: ${profile.location || 'Not specified'}\n`;
          responseText += `   📝 Bio: ${profile.bio || 'No bio available'}\n`;
          responseText += `   🌐 Blog/Website: ${profile.blog || 'Not available'}\n`;
          responseText += `   📊 Public Repos: ${profile.public_repos || 0}\n`;
          responseText += `   💼 Hireable: ${profile.hireable !== null ? (profile.hireable ? 'Yes' : 'No') : 'Not specified'}\n`;
          responseText += `   ─────────────────────────\n\n`;
        });
      } else {
        responseText = response.data.meta.response.result.raw;
      }
    } catch (parseError) {
      console.log("Raw response is not JSON, using as text:", parseError);
      responseText = response.data.meta.response.result.raw;
    }
  } 
  // Check alternative response structures
  else if (response?.data?.meta?.response?.raw) {
    // Handle case where raw is directly under response
    try {
      const parsedRaw = JSON.parse(response.data.meta.response.raw);
      if (parsedRaw.profiles_with_email && parsedRaw.profiles_with_email.length > 0) {
        const totalCandidates = parsedRaw.profiles_with_email.length;
        responseText = `🎉 Found ${totalCandidates} candidates! Here are the detailed profiles:\n\n`;
        
        parsedRaw.profiles_with_email.forEach((profile, index) => {
          responseText += `👤 ${index + 1}. ${profile.name}\n`;
          responseText += `   🏢 Company: ${profile.company || 'Not specified'}\n`;
          responseText += `   📧 Email: ${profile.email || 'Not available'}\n`;
          responseText += `   📍 Location: ${profile.location || 'Not specified'}\n`;
          responseText += `   📝 Bio: ${profile.bio || 'No bio available'}\n`;
          responseText += `   🌐 Blog/Website: ${profile.blog || 'Not available'}\n`;
          responseText += `   📊 Public Repos: ${profile.public_repos || 0}\n`;
          responseText += `   💼 Hireable: ${profile.hireable !== null ? (profile.hireable ? 'Yes' : 'No') : 'Not specified'}\n`;
          responseText += `   ─────────────────────────\n\n`;
        });
      } else {
        responseText = response.data.meta.response.raw;
      }
    } catch (parseError) {
      console.log("Raw response is not JSON, using as text:", parseError);
      responseText = response.data.meta.response.raw;
    }
  }
  else if (response?.data?.response?.job_description) {
    // Fallback to job description if available
    responseText = `Job Description: ${response.data.response.job_description}\nNumber of candidates found: ${response.data.response.num_candidates || 0}`;
  } 
  else if (response?.data?.message) {
    responseText = response.data.message;
  } 
  else if (response?.data?.reply) {
    responseText = response.data.reply;
  }
  else {
    // Log the actual response structure for debugging
    console.log("Unexpected response structure:", JSON.stringify(response?.data, null, 2));
    responseText = "I received an unexpected response format from the talent sourcing service.";
  }
} catch (error) {
  console.error("Error processing response:", error);
  responseText = "I'm having trouble processing the response from the talent sourcing service. Please try again later.";
}
      
      const aiMessage = {
        id: messages.length + 2,
        text: responseText,
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
      
      // Clear any previous errors
      setError(null);
      
    } catch (error) {
      console.error("Error sending message:", error);
      console.error("Error response:", error.response?.data);
      
      let errorMessage = "Failed to connect to the server";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status) {
        errorMessage = `Server error: ${error.response.status} - ${error.response.statusText}`;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      
      // Fallback response if API fails
      const aiMessage = {
        id: messages.length + 2,
        text: `I'm having trouble connecting to the talent sourcing service: ${errorMessage}. Please try again later.`,
        sender: "ai",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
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
    gap: "14px", 
    height: "92vh", 
    maxHeight: "92vh",
    padding: "14px", 
    background: "transparent",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    boxSizing: "border-box"
  }}>
    {/* Main content */}
    <div style={{ flex: 1, display: "flex", gap: "14px", height: "100%" }}>
      {/* Left Panel */}
      <div style={{ 
        flex: 2, 
        background: "rgba(255, 255, 255, 0.05)", 
        borderRadius: "18px", 
        display: "flex", 
        flexDirection: "column", 
        position: "relative",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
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
        
        {/* Tabs */}
        <div style={{ display: "flex", gap: "6px", padding: "14px 14px 0 14px", position: "relative", zIndex: 1 }}>
          <button
            onClick={() => setActiveTab("Chat")}
            style={{
              background: activeTab === "Chat" ? "rgba(0, 122, 204, 0.8)" : "rgba(255, 255, 255, 0.1)",
              color: "#fff",
              padding: "9px 18px",
              borderRadius: "9px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontWeight: "600",
              backdropFilter: "blur(10px)",
              fontSize: "12px"
            }}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab("Code")}
            style={{
              background: activeTab === "Code" ? "rgba(0, 122, 204, 0.8)" : "rgba(255, 255, 255, 0.1)",
              color: "#fff",
              padding: "9px 18px",
              borderRadius: "9px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontWeight: "600",
              backdropFilter: "blur(10px)",
              fontSize: "12px"
            }}
          >
            Code
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            background: error.includes("successful") ? "rgba(34, 197, 94, 0.8)" : "rgba(255, 68, 68, 0.8)",
            color: "#fff",
            padding: "10px",
            margin: "10px 14px",
            borderRadius: "7px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            position: "relative",
            zIndex: 1,
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            fontSize: "12px"
          }}>
            {error.includes("successful") ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
            <span>{error}</span>
          </div>
        )}

        {/* Tab Content */}
        <div style={{ flex: 1, padding: "14px", display: "flex", flexDirection: "column", position: "relative", zIndex: 1, height: "calc(100% - 56px)" }}>
          {loading && (
            <div style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background: "rgba(0,0,0,0.7)",
              color: "#fff",
              padding: "12px 18px",
              borderRadius: "10px",
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              fontSize: "13px"
            }}>
              <div className="spinner" style={{
                width: "18px",
                height: "18px",
                border: "2px solid transparent",
                borderTop: "2px solid #fff",
                borderRadius: "50%",
                animation: "spin 1s linear infinite"
              }}></div>
              Loading...
            </div>
          )}
          
          {activeTab === "Code" ? (
            <div style={{ position: "relative", flex: 1 }}>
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
              <div style={{ height: "100%", overflow: "auto" }}>
                <SyntaxHighlighter 
                  language="python" 
                  style={vscDarkPlus}
                  customStyle={{
                    margin: 0,
                    borderRadius: "12px",
                    height: "100%",
                    padding: "14px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(20px)",
                    fontSize: "12px"
                  }}
                >
                  {pythonCode}
                </SyntaxHighlighter>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              {/* Chat Messages */}
              <div style={{ 
                flex: 1, 
                overflowY: "auto", 
                marginBottom: "14px",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "12px",
                padding: "14px",
                background: "rgba(255, 255, 255, 0.05)",
                height: "350px",
                maxHeight: "350px",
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
                        marginBottom: "12px"
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "85%",
                          minWidth: "0",
                          padding: "10px 14px",
                          borderRadius: message.sender === "user" ? "14px 14px 0 14px" : "14px 14px 14px 0",
                          background: message.sender === "user" ? "rgba(0, 122, 204, 0.8)" : "rgba(255, 255, 255, 0.1)",
                          color: "#fff",
                          wordWrap: "break-word",
                          wordBreak: "break-word",
                          whiteSpace: "pre-wrap",
                          overflowWrap: "break-word",
                          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
                          border: message.sender === "user" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                          backdropFilter: "blur(15px)",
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
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Chat Input */}
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    borderRadius: "20px",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    background: "rgba(255, 255, 255, 0.1)",
                    color: "#fff",
                    outline: "none",
                    fontSize: "12px",
                    backdropFilter: "blur(15px)",
                    transition: "all 0.3s ease"
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={inputMessage.trim() === "" || loading}
                  style={{
                    background: inputMessage.trim() === "" || loading ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 122, 204, 0.8)",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    borderRadius: "50%",
                    width: "40px",
                    height: "40px",
                    cursor: inputMessage.trim() === "" || loading ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s ease",
                    boxShadow: inputMessage.trim() === "" || loading ? "none" : "0 4px 20px rgba(0, 122, 204, 0.3)",
                    backdropFilter: "blur(15px)"
                  }}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ 
        flex: 1, 
        background: "rgba(255, 255, 255, 0.05)", 
        padding: "18px", 
        borderRadius: "18px", 
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.37)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(20px)",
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
            color: "#007acc", 
            marginBottom: "18px", 
            fontSize: "22px",
            textAlign: "center",
            fontWeight: "700",
            textShadow: "0 2px 10px rgba(0, 122, 204, 0.3)"
          }}>
            TALENT SOURCING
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
                An intelligent agent designed to identify and source top-tier talent from multiple platforms and databases.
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
                <li style={{ marginBottom: "6px" }}>Multi-platform talent sourcing</li>
                <li style={{ marginBottom: "6px" }}>AI-powered candidate matching</li>
                <li style={{ marginBottom: "6px" }}>Real-time chat interface</li>
                <li>Code integration and automation</li>
              </ul>
            </div>
            <div style={{ 
              marginTop: "14px", 
              padding: "14px", 
              background: "rgba(0, 122, 204, 0.1)", 
              borderRadius: "10px", 
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(15px)"
            }}>
              <h3 style={{ 
                color: "rgba(255, 255, 255, 0.9)", 
                marginBottom: "10px", 
                fontSize: "15px",
                fontWeight: "600"
              }}>Response Structure:</h3>
              <ul style={{ 
                color: "rgba(255, 255, 255, 0.8)", 
                lineHeight: "1.6", 
                paddingLeft: "16px",
                fontSize: "13px"
              }}>
                <li style={{ marginBottom: "6px" }}><code>response.result.raw</code> - AI response text</li>
                <li style={{ marginBottom: "6px" }}><code>response.job_description</code> - Processed job description</li>
                <li><code>response.num_candidates</code> - Number of candidates found</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <style>
      {`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        input::placeholder {
          color: rgba(255, 255, 255, 0.6);
        }
      `}
    </style>
  </div>
);
};

export default TalentSourcing;