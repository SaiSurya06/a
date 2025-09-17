import React, { useState, useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { InputBox } from './InputBox';
import { QuickActions } from './QuickActions';
import { ChatHeader } from './ChatHeader';
import { Message } from '../types';
import { apiService } from '../services/api';
import { Sparkles } from 'lucide-react';

export const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    initializeSession();
  }, []);

  const initializeSession = async () => {
    try {
      const newSessionId = await apiService.createSession();
      setSessionId(newSessionId);
      
      // Add welcome message
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        content: "👋 Hello! I'm your intelligent news assistant powered by AI. I can help you with:\n\n• Latest news updates and analysis\n• Technology and science breakthroughs\n• Climate and environmental news\n• Space exploration updates\n• Health and medical discoveries\n\nWhat would you like to know about today?",
        sender: 'bot',
        timestamp: new Date(),
        sessionId: newSessionId,
      };
      setMessages([welcomeMessage]);
      setIsConnected(true);
    } catch (error) {
      console.error('Error initializing session:', error);
      setIsConnected(false);
    }
  };

  const handleQuickAction = (query: string) => {
    handleSendMessage(query);
  };

  const handleSendMessage = async (content: string) => {
    if (!sessionId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
      sessionId,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await apiService.sendMessage(sessionId, content);
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let botResponseContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  botResponseContent += data.content;
                  
                  // Update the typing message with current content
                  setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    
                    if (lastMessage && lastMessage.sender === 'bot' && lastMessage.id === 'typing') {
                      lastMessage.content = botResponseContent;
                    } else {
                      newMessages.push({
                        id: 'typing',
                        content: botResponseContent,
                        sender: 'bot',
                        timestamp: new Date(),
                        sessionId,
                      });
                    }
                    
                    return newMessages;
                  });
                }
                
                if (data.done) {
                  // Finalize the message
                  setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage && lastMessage.id === 'typing') {
                      lastMessage.id = Date.now().toString();
                    }
                    return newMessages;
                  });
                  setIsTyping(false);
                  break;
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
        sessionId,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  const handleResetSession = async () => {
    if (!sessionId) return;
    
    try {
      await apiService.clearSession(sessionId);
      await initializeSession();
    } catch (error) {
      console.error('Error resetting session:', error);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <ChatHeader 
        sessionId={sessionId}
        isConnected={isConnected}
        onReset={handleResetSession}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 relative">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-400 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-4xl mx-auto">
          {messages.length === 1 && (
            <div className="mb-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-white/20">
                  <Sparkles size={16} className="text-blue-500" />
                  <span className="text-sm font-medium text-gray-700">Try asking about these topics</span>
                </div>
              </div>
              <QuickActions onActionClick={handleQuickAction} />
            </div>
          )}
          
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isTyping={message.id === 'typing' && isTyping}
              isLatest={index === messages.length - 1}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="max-w-4xl mx-auto w-full px-4 pb-4">
        <InputBox
          onSendMessage={handleSendMessage}
          disabled={isLoading}
          placeholder={isLoading ? "AI is thinking..." : "Ask me about recent news, technology, science..."}
        />
      </div>
    </div>
  );
};