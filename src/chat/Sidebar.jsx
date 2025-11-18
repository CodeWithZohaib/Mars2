import React from 'react';
import { Plus, Clock, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext"; // Import useAuth hook

export default function Sidebar({
  isSidebarCollapsed,
  toggleSidebar,
  handleNewChat,
  chatHistory,
  selectedChat,
  handleChatSelect
}) {
  const navigate = useNavigate();
  const { logout } = useAuth(); // Use the useAuth hook

  const handleLogout = () => {
    // Remove both tokens from localStorage
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("token"); // Remove the token that AuthContext uses
    
    // Call the logout function from AuthContext
    logout();
    
    // Navigate to home page
    navigate("/");
  };

  return (
    <div
      className={`chat-inter-sidebar flex flex-col border-r border-[#dedede26] backdrop-blur-4xl 
      transition-all duration-300 ${isSidebarCollapsed ? 'w-14' : 'w-70'}`}
    >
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
          className={`new-chat-button px-4 py-2 bg-[#ffffff00] text-white rounded-lg hover:bg-[#ffffff30] 
          flex items-center gap-2 transition-all ${isSidebarCollapsed ? 'justify-center px-2' : ''}`}
        >
          <Plus className="w-4 h-4" />
          {!isSidebarCollapsed && <span className="text-sm">New chat</span>}
        </button>

        {!isSidebarCollapsed && (
          <div className="flex items-center justify-between text-white mt-4">
            <div className="history-text flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4" />
              <span>History</span>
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
            className={`mb-3 p-3 rounded-lg cursor-pointer transition-colors ${
              selectedChat === chat.id
                ? 'bg-[#ffffff13]'
                : 'hover:bg-[#ffffff2c]'
            } ${isSidebarCollapsed ? 'flex flex-col items-center text-center' : ''}`}
          >
            {isSidebarCollapsed ? (
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 bg-slate-600 rounded-full mb-1 flex items-center justify-center">
                  <span className="text-xs text-white">{chat.title.charAt(0)}</span>
                </div>
                <span className="text-xs text-slate-400 mt-1">{chat.date}</span>
              </div>
            ) : (
              <div className="chat-history flex items-start justify-between mb-1">
                <h3 className="text-white text-sm font-medium">{chat.title}</h3>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* LOGOUT BUTTON */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-2 text-white/80 hover:text-red-400 
          hover:bg-[#ffffff10] transition rounded-lg px-3 py-2 
          ${isSidebarCollapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-4 h-4" />
          {!isSidebarCollapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
}