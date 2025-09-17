export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  sessionId: string;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  createdAt: Date;
  lastActivity: Date;
}

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  url: string;
  publishedAt: Date;
  source: string;
}

export interface SearchResult {
  article: NewsArticle;
  similarity: number;
  relevantPassage: string;
}

export interface ChatResponse {
  message: string;
  sources: SearchResult[];
  sessionId: string;
}