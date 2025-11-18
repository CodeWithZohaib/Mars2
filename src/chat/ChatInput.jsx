import React from 'react';
import { Mic, Paperclip, Send } from 'lucide-react';

export default function ChatInput({
  inputValue,
  setInputValue,
  isRecording,
  isLoading,
  fileInputRef,
  handleMicClick,
  handleFileUpload,
  handleSendMessage,
  handleKeyPress
}) {
  return (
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
            onKeyPress={handleKeyPress}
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
  );
}