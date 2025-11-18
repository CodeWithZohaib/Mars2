import React from 'react';

export default function ChatBody({ messages, isLoading }) {
  return (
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
                <div className="bg-[#0000] backdrop-blur-sm text-white px-4 py-3">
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
  );
}