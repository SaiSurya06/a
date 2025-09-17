import React from 'react';
import { MessageSquare, RefreshCw, Wifi, WifiOff } from 'lucide-react';

interface ChatHeaderProps {
  sessionId: string;
  isConnected: boolean;
  onReset: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ sessionId, isConnected, onReset }) => {
  return (
    <div className="bg-white/80 backdrop-blur-md border-b border-white/20 px-6 py-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <MessageSquare size={24} className="text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
          </div>
          
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              AI News Assistant
            </h1>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {isConnected ? (
                <><Wifi size={14} className="text-green-500" /> Connected</>
              ) : (
                <><WifiOff size={14} className="text-red-500" /> Disconnected</>
              )}
              <span className="mx-1">•</span>
              <span>Session: {sessionId.slice(-8)}</span>
            </div>
          </div>
        </div>
        
        <button
          onClick={onReset}
          className="group flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-600 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-300" />
          <span className="text-sm font-medium">New Chat</span>
        </button>
      </div>
    </div>
  );
};