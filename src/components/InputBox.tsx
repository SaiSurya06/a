import React, { useState, KeyboardEvent } from 'react';
import { Send, Mic, Paperclip, Smile } from 'lucide-react';

interface InputBoxProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const InputBox: React.FC<InputBoxProps> = ({ 
  onSendMessage, 
  disabled = false, 
  placeholder = "Type your message..." 
}) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/30 p-4">
      <div className="flex gap-3 items-end">
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className={`w-full px-4 py-3 pr-12 bg-gray-50/50 border-2 rounded-2xl resize-none focus:outline-none transition-all duration-200 disabled:opacity-50 ${
              isFocused 
                ? 'border-blue-400 bg-white shadow-sm' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            style={{ minHeight: '48px', maxHeight: '120px' }}
          />
          
          {/* Input actions */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Add emoji"
            >
              <Smile size={16} />
            </button>
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Attach file"
            >
              <Paperclip size={16} />
            </button>
          </div>
        </div>
        
        {/* Voice input button */}
        <button
          type="button"
          className="flex-shrink-0 w-12 h-12 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl flex items-center justify-center transition-colors"
          title="Voice input"
        >
          <Mic size={18} />
        </button>
        
        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!message.trim() || disabled}
          className={`flex-shrink-0 w-12 h-12 text-white rounded-2xl flex items-center justify-center transition-all duration-200 ${
            message.trim() && !disabled
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl hover:scale-105'
              : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
          <Send size={18} />
        </button>
      </div>
      
      {/* Typing indicator */}
      {disabled && (
        <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
          <div className="flex gap-1">
            <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></div>
            <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <span>AI is thinking...</span>
        </div>
      )}
    </div>
  );
};