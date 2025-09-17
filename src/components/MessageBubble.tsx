import React from 'react';
import { Message } from '../types';
import { Bot, User, Copy, ThumbsUp, ThumbsDown } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  isTyping?: boolean;
  isLatest?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isTyping, isLatest }) => {
  const isBot = message.sender === 'bot';
  
  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
  };
  
  return (
    <div className={`group flex items-start gap-3 mb-6 ${isBot ? 'justify-start' : 'justify-end'} ${isLatest ? 'animate-fadeIn' : ''}`}>
      {isBot && (
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
          <Bot size={18} className="text-white" />
        </div>
      )}
      
      <div className="flex flex-col max-w-xs lg:max-w-2xl">
        <div
          className={`px-5 py-3 rounded-2xl shadow-sm ${
            isBot
              ? 'bg-white/80 backdrop-blur-sm text-gray-800 border border-white/30'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
          } ${isTyping ? 'animate-pulse' : ''}`}
        >
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            {isTyping ? (
              <div className="flex gap-1 py-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            ) : (
              message.content
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-2 px-1">
          <div className="text-xs text-gray-500">
            {!isTyping && new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          
          {isBot && !isTyping && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                onClick={handleCopy}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Copy message"
              >
                <Copy size={12} />
              </button>
              <button
                className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                title="Good response"
              >
                <ThumbsUp size={12} />
              </button>
              <button
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Poor response"
              >
                <ThumbsDown size={12} />
              </button>
            </div>
          )}
        </div>
      </div>
      
      {!isBot && (
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-xl flex items-center justify-center shadow-md">
          <User size={18} className="text-white" />
        </div>
      )}
    </div>
  );
};