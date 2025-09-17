export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  url: string;
  publishedAt: Date;
  source: string;
  embedding?: number[];
}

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

export interface SearchResult {
  article: NewsArticle;
  similarity: number;
  relevantPassage: string;
}

export interface EmbeddingResponse {
  embeddings: number[][];
  usage?: {
    total_tokens: number;
  };
}