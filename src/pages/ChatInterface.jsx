import React, { useState, useRef } from "react";
import Navbar from '../components/Navbar';
import Sidebar from '../chat/Sidebar';
import ChatBody from '../chat/ChatBody';
import ChatInput from '../chat/ChatInput';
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
    { id: 1, title: 'Email Automation', date: 'Jan 10', description: 'A productivity-focused agent .......' },
    { id: 2, title: 'Decision support', date: 'Jan 7', description: 'A strategic agent designed to assist ......' },
    { id: 3, title: 'Data analyst', date: 'Jan 2', description: 'A powerful agent that transforms raw data ....' },
    { id: 4, title: 'Talent sourcing', date: 'Dec 18', description: 'The Talent Sourcing Agent is designed ......' },
    { id: 5, title: 'Info Retriever', date: 'Dec 4', description: 'An intelligent agent that quickly searches ......' },
    { id: 6, title: 'Resume Optimizer', date: 'Dec 1', description: 'A career-focused agent that ....' },
    { id: 7, title: 'Q & A', date: 'Nov 11', description: 'A smart conversational agent designed ......' },
    { id: 8, title: 'Sentiment Analysis', date: 'Nov 9', description: 'An intelligent agent that evaluates ....' }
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

    // ✅ Step 1: UI update instantly
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    setInputValue("");
    setSelectedFile(null);
    setIsLoading(true);

    try {
      // ✅ Step 2: Build formData for query + file
      const formData = new FormData();
      formData.append("conversation_id", currentChatId);
      formData.append("query", userMessage.text);
      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      //  Step 3: Send to backend
      const response = await api.post("/api/root-agent/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Full API Response:", response);

      //  Step 4: Bot reply extract
      const botMessage = {
        id: Date.now() + 1,
        text:
          response.data?.meta?.ai_reply ||
          response.data?.meta?.response?.result?.raw ||
          "I received your message. How can I help you further?",
        sender: "bot",
        agent: response.data?.meta?.used_agent || "Root Agent",
        timestamp: new Date().toISOString(),
      };

      // Update UI with bot reply
      setMessages([...updatedMessages, botMessage]);

      //  Step 5: Save chat to DB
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
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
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
    <div className="bg-gradient-to-br from-[#000] via-[#354C80] to-[#354C80]">
      <div className="flex h-screen bg-transparent backdrop-blur-2xl">
        <Navbar />

        {/* Sidebar */}
        <Sidebar
          isSidebarCollapsed={isSidebarCollapsed}
          toggleSidebar={toggleSidebar}
          handleNewChat={handleNewChat}
          chatHistory={chatHistory}
          selectedChat={selectedChat}
          handleChatSelect={handleChatSelect}
        />

        {/* Main Chat Area */}
        <div className="main-chat-area flex-1 flex flex-col">
          {/* Chat Messages Area */}
          <ChatBody
            messages={messages}
            isLoading={isLoading}
          />

          {/* Input Area */}
          <ChatInput
            inputValue={inputValue}
            setInputValue={setInputValue}
            isRecording={isRecording}
            isLoading={isLoading}
            fileInputRef={fileInputRef}
            handleMicClick={handleMicClick}
            handleFileUpload={handleFileUpload}
            handleSendMessage={handleSendMessage}
            handleKeyPress={handleKeyPress}
          />
        </div>
      </div>
    </div>
  );
}