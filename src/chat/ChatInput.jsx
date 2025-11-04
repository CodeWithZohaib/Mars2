// ChatInput.jsx
import React, { useState } from 'react';
import { Mic, Paperclip, Send } from 'lucide-react';

const ChatInput = ({ onSendMessage }) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-6">
      <div className="bg-slate-800/40 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 flex items-center gap-3 max-w-4xl mx-auto">
        <button 
          type="button"
          className="text-white/70 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
        >
          <Mic className="w-5 h-5" />
        </button>
        <button 
          type="button"
          className="text-white/70 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-transparent text-white placeholder-white/40 outline-none text-sm"
        />
        <button 
          type="button"
          onClick={handleSend}
          disabled={!message.trim()}
          className={`transition-colors p-2 rounded-lg ${
            message.trim() 
              ? 'text-white hover:bg-white/5 cursor-pointer' 
              : 'text-white/30 cursor-not-allowed'
          }`}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatInput;