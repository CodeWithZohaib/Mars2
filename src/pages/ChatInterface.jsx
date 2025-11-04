import React, { useState, useRef, useEffect } from "react";
import Navbar from '../components/Navbar';
import { Menu, Plus, Clock, Mic, Paperclip, Send, ChevronLeft, ChevronRight } from 'lucide-react';
import api from "@/lib/api";

export default function ChatInterface() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! how can i help you today and What's on the agenda today?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentChatId, setCurrentChatId] = useState("default-chat-id");

  const [chatHistory, setChatHistory] = useState([
    // { id: 1, title: 'Email Automation', date: 'Jan 10', description: 'A productivity-focused agent .......' },
    // { id: 2, title: 'Decision support', date: 'Jan 7', description: 'A strategic agent designed to assist ......' },
    // { id: 3, title: 'Data analyst', date: 'Jan 2', description: 'A powerful agent that transforms raw data ....' },
    // { id: 4, title: 'Talent sourcing', date: 'Dec 18', description: 'The Talent Sourcing Agent is designed ......' },
    // { id: 5, title: 'Info Retriever', date: 'Dec 4', description: 'An intelligent agent that quickly searches ......' },
    // { id: 6, title: 'Resume Optimizer', date: 'Dec 1', description: 'A career-focused agent that ....' },
    // { id: 7, title: 'Q & A', date: 'Nov 11', description: 'A smart conversational agent designed ......' },
    // { id: 8, title: 'Sentiment Analysis', date: 'Nov 9', description: 'An intelligent agent that evaluates ....' }
  ]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const fileInputRef = useRef(null);

  // Generate a unique ID for new chats
  const generateChatId = () => {
    return Date.now();
  };

  // Save current chat to history before starting a new one
  const saveCurrentChatToHistory = () => {
    if (messages.length > 1 || (messages.length === 1 && !messages[0].isBot)) {
      const lastUserMessage = messages.filter(msg => !msg.isBot).pop();
      const chatTitle = lastUserMessage ?
        lastUserMessage.text.length > 20 ?
          lastUserMessage.text.substring(0, 20) + '...' :
          lastUserMessage.text
        : 'New Chat';

      const newChat = {
        id: currentChatId || generateChatId(),
        title: chatTitle,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        description: lastUserMessage ? lastUserMessage.text : 'New conversation started',
        messages: [...messages]
      };

      // Check if this chat already exists in history
      const existingChatIndex = chatHistory.findIndex(chat => chat.id === newChat.id);

      if (existingChatIndex >= 0) {
        // Update existing chat
        const updatedHistory = [...chatHistory];
        updatedHistory[existingChatIndex] = newChat;
        setChatHistory(updatedHistory);
      } else {
        // Add new chat to history (at the beginning)
        setChatHistory(prev => [newChat, ...prev]);
      }
    }
  };

  // Your integrated handleSendMessage function
  const handleSendMessage = async () => {
    if ((!inputValue.trim() && !selectedFile) || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue.trim(),
      sender: "user",
      timestamp: new Date().toISOString(),
      file: selectedFile
        ? {
          name: selectedFile.name,
          size: selectedFile.size,
          type: selectedFile.type,
        }
        : null,
    };

    // ✅ Step 1: UI update instantly - FIXED: Use setMessages instead of onUpdateMessages
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages); // Changed from onUpdateMessages to setMessages

    setInputValue("");
    setSelectedFile(null);
    setIsLoading(true);

    try {
      // ✅ Step 2: Build formData for query + file
      const formData = new FormData();
      formData.append("conversation_id", currentChatId); // required for backend
      formData.append("query", userMessage.text);
      if (selectedFile) {
        formData.append("file", selectedFile); // 🟢 file included
      }

      // ✅ Step 3: Send to backend
      const response = await api.post("/api/root-agent/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Full API Response:", response);

      // ✅ Step 4: Bot reply extract (backend ke according)
      const botMessage = {
        id: Date.now() + 1,
        text:
          response.data?.meta?.ai_reply || // 🟢 new backend format
          response.data?.meta?.response?.result?.raw ||
          "I received your message. How can I help you further?",
        sender: "bot",
        agent: response.data?.meta?.used_agent || "Root Agent",
        timestamp: new Date().toISOString(),
      };

      // Update UI with bot reply - FIXED: Use setMessages instead of onUpdateMessages
      setMessages([...updatedMessages, botMessage]); // Changed from onUpdateMessages to setMessages

      // ✅ Step 5: Save chat to DB
      try {
        await api.post("/api/save-chat/", {
          conversation_id: currentChatId,
          message: userMessage.text,
          response: botMessage.text,
        });
      } catch (err) {
        console.error("Failed to save chat:", err);
      }
    } catch (error) {
      console.error("API Error:", error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "⚠️ Sorry, I'm having trouble connecting right now. Please try again later.",
        sender: "bot",
        timestamp: new Date().toISOString(),
        isError: true,
      };
      // FIXED: Use setMessages instead of onUpdateMessages
      setMessages([...updatedMessages, errorMessage]); // Changed from onUpdateMessages to setMessages
    } finally {
      setIsLoading(false); // 🟢 reset loading fast
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleMicClick = () => {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser. Try Chrome!");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    if (!isRecording) {
      setIsRecording(true);
      recognition.start();
      console.log("🎤 Listening...");

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        console.log("🗣️ Recognized:", transcript);

        setInputValue(transcript);
        setIsRecording(false);

        // Auto-send message after recognition
        setTimeout(() => {
          handleSendMessage();
        }, 300);
      };

      recognition.onerror = (err) => {
        console.error("Speech recognition error:", err);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
    } else {
      recognition.stop();
      setIsRecording(false);
      console.log("🛑 Stopped listening.");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const fileMessage = {
        id: Date.now(),
        text: `📎 Uploaded file: ${file.name}`,
        isBot: false,
        timestamp: new Date(),
        file: {
          name: file.name,
          size: file.size,
          type: file.type,
        }
      };
      setMessages([...messages, fileMessage]);
    }
  };

  const handleNewChat = () => {
    // Save current chat to history before creating new one
    saveCurrentChatToHistory();

    // Create new chat with initial bot message
    const newChatId = generateChatId();
    const newMessages = [
      {
        id: 1,
        text: "Hello! how can i help you today and What's on the agenda today?",
        isBot: true,
        timestamp: new Date()
      }
    ];

    setMessages(newMessages);
    setCurrentChatId(newChatId);
    setSelectedChat(null);
    setSelectedFile(null);
  };

  const handleChatSelect = (chat) => {
    // Save current chat to history before switching
    saveCurrentChatToHistory();

    setSelectedChat(chat.id);
    setMessages([
      {
        id: 1,
        text: `Loaded conversation: ${chat.title}`,
        isBot: true,
        timestamp: new Date()
      }
    ]);
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className=" bg-gradient-to-br from-[#000] via-[#354C80] to-[#354C80]">
      <div className="flex h-screen bg-transparent backdrop-blur-2xl">
        <Navbar />

        {/* Sidebar */}
        <div className={`chat-inter-sidebar flex flex-col border-r border-[#dedede26] backdrop-blur-4xl transition-all duration-300 ${isSidebarCollapsed ? 'w-14' : 'w-70'}`}>
          {/* Header */}
          <div className="p-4 border-b border-slate-700 relative">
            {/* Toggle Button */}
            <button
              onClick={toggleSidebar}
              className="absolute -right-3 top-4 bg-slate-700 hover:bg-slate-600 rounded-full p-1 transition-colors z-10"
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="w-4 h-4 text-white" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-white" />
              )}
            </button>

            <button
              onClick={handleNewChat}
              className={`new-chat-button px-4 py-2 bg-[#ffffff00] text-white rounded-lg  hover:bg-[#ffffff30] flex items-center gap-2 transition-all ${isSidebarCollapsed ? 'justify-center px-2' : ''}`}
            >
              <Plus className="w-4 h-4" />
              {!isSidebarCollapsed && <span className="text-sm">New chat</span>}
            </button>

            {!isSidebarCollapsed && (
              <div className="flex items-center justify-between text-white mt-4">
                <div className="history-text flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4" />
                  <span>  History</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-3">
            {chatHistory.map((chat) => (
              <div
                key={chat.id}
                onClick={() => handleChatSelect(chat)}
                className={`mb-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedChat === chat.id
                  ? 'bg-[#ffffff13] '
                  : 'hover:bg-[#ffffff2c] '
                  } ${isSidebarCollapsed ? 'flex flex-col items-center text-center' : ''}`}
              >
                {isSidebarCollapsed ? (
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 bg-slate-600 rounded-full mb-1 flex items-center justify-center">
                      <span className="text-xs text-white">{chat.title.charAt(0)}</span>
                    </div>
                    <span className="text-xs text-slate-400 mt-1">
                      {chat.date}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="chat-history flex items-start justify-between mb-1">
                      <h3 className="text-white text-sm font-medium">{chat.title}</h3>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="main-chat-area flex-1 flex flex-col">
          {/* Chat Messages Area */}
          <div className="chat-inter-messages flex-1 overflow-y-auto p-6">
            <div className="max-w-5xl mx-auto">
              {/* MARS AI Logo */}
              <div className="text-center mb-8">
                <h1 className="chat-marsai-text text-6xl font-bold text-[#ffffff39] opacity-30 tracking-wider">
                  MARS AI
                </h1>
              </div>

              {/* Messages */}
              {messages.map((message) => (
                <div key={message.id} className="chat-inter-messages mb-4">
                  {message.isBot ? (
                    <div className="flex gap-3">
                      <div className="bg-[#0000]  backdrop-blur-sm text-white px-4 py-3  ">
                        {message.text}
                        {message.agent && (
                          <div className="text-xs text-slate-400 mt-1">
                            Agent: {message.agent}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-end">
                      <div className={`chat-messages border backdrop-blur-sm text-white px-4 py-3 max-w-xl break-words ${message.text.split("\n").length > 1 ? "rounded-4xl" : "rounded-2xl"}`}>
                        {message.text}
                        {message.file && (
                          <div className="text-xs text-slate-300 mt-1">
                            File: {message.file.name}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="bg-[#0000] backdrop-blur-sm text-white px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Action Button */}
              {messages.length === 1 && (
                <div className="flex justify-end mt-4">
                  <button className="chat-query bg-[#00000] border backdrop-blur-sm rounded-4xl text-white px-5 py-3 hover:bg-opacity-50 transition-all">
                    Show me today's tasks.
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="p-6">
            <div className="max-w-3xl mx-auto">
              <div className="chat-input-area bg-opacity-50 backdrop-blur-sm rounded-4xl border border-white flex items-center px-4 py-3">

                {/* 🎤 Mic Button */}
                <button
                  onClick={handleMicClick}
                  className={`p-2 rounded-lg transition-colors ${isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'hover:bg-slate-600 text-slate-300'
                    }`}
                >
                  <Mic className="w-5 h-5" />
                </button>

                {/* 📎 File Upload */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                {/* 💬 Message Input */}
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent border-none outline-none text-white px-4 placeholder-slate-400 resize-none max-h-40"
                  rows={1}
                  disabled={isLoading}
                />

                {/* 🚀 Send Button */}
                <button
                  onClick={handleSendMessage}
                  disabled={isLoading}
                  className="p-2 bg-[#fff0] hover:bg-[#ffffff5d] rounded-lg text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}