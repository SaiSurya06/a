import { GoogleGenerativeAI } from '@google/generative-ai';
import { embeddingService } from './embeddingService';
import { vectorStore } from './vectorStore';
import { SearchResult } from '../types';

class RAGService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || 'demo-key';
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  async processQuery(query: string): Promise<{ response: string; sources: SearchResult[] }> {
    try {
      // Generate embedding for the query
      const queryEmbeddings = await embeddingService.generateEmbeddings([query]);
      const queryEmbedding = queryEmbeddings[0];

      // Search for relevant documents
      const searchResults = await vectorStore.similaritySearch(queryEmbedding, 5);

      // Generate response using RAG
      const response = await this.generateResponse(query, searchResults);

      return {
        response,
        sources: searchResults,
      };
    } catch (error) {
      console.error('Error processing query:', error);
      throw new Error('Failed to process query');
    }
  }

  private async generateResponse(query: string, sources: SearchResult[]): Promise<string> {
    try {
      if (sources.length === 0) {
        return "I couldn't find any relevant information in my news database to answer your query. Please try rephrasing your question or ask about more recent news topics.";
      }

      // Create context from search results
      const context = sources
        .map((result, index) => 
          `Source ${index + 1} (${result.article.source} - ${result.article.title}):\n${result.relevantPassage}\n`
        )
        .join('\n');

      const prompt = `You are a helpful news assistant. Based on the following news articles, please answer the user's question. Be accurate and cite your sources when possible.

Context from news articles:
${context}

User Question: ${query}

Please provide a comprehensive answer based on the provided context. If the context doesn't contain enough information to fully answer the question, please say so.`;

      // For demo purposes, generate a mock response
      // In production, you would call the actual Gemini API
      return await this.generateMockResponse(query, sources);
      
    } catch (error) {
      console.error('Error generating response:', error);
      return "I apologize, but I encountered an error while generating a response. Please try again.";
    }
  }

  private async generateMockResponse(query: string, sources: SearchResult[]): Promise<string> {
    // Enhanced mock response with better basic replies
    const queryLower = query.toLowerCase();
    
    // Handle basic greetings and common queries
    if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('hey')) {
      return "Hello! 👋 I'm your AI news assistant. I'm here to help you stay updated with the latest news across technology, science, climate, space exploration, and more. What would you like to know about today?";
    }
    
    if (queryLower.includes('how are you') || queryLower.includes('how do you do')) {
      return "I'm doing great, thank you for asking! 😊 I'm ready to help you explore the latest news and information. I have access to recent articles covering technology breakthroughs, climate updates, space discoveries, health news, and much more. What topic interests you most?";
    }
    
    if (queryLower.includes('what can you do') || queryLower.includes('help me') || queryLower.includes('capabilities')) {
      return "I can help you with a wide range of news-related queries! Here's what I can do:\n\n🔍 **Search & Analysis**: Find relevant news articles and provide detailed analysis\n📰 **Latest Updates**: Share breaking news and recent developments\n🔬 **Science & Tech**: Explain complex scientific breakthroughs and technology trends\n🌍 **Global Events**: Provide context on world events and their implications\n📊 **Data Insights**: Break down statistics and research findings\n\nJust ask me about any topic you're curious about!";
    }
    
    if (queryLower.includes('thank') || queryLower.includes('thanks')) {
      return "You're very welcome! 😊 I'm glad I could help. Feel free to ask me about any other news topics or current events you're interested in. I'm here whenever you need information!";
    }
    
    // Generate contextual response based on sources
    const sourceTitles = sources.slice(0, 3).map(s => s.article.title);
    
    if (sources.length === 0) {
      return `I couldn't find specific articles about "${query}" in my current news database, but I'd be happy to help you with related topics! 

You might want to try asking about:
• Recent technology developments
• Climate and environmental news  
• Space exploration updates
• Health and medical breakthroughs
• Renewable energy innovations

What specific aspect would you like to explore?`;
    }

    return `Based on my analysis of recent news articles, here's what I found about "${query}":

📰 **Key Findings from ${sources.length} relevant articles:**

${sources.slice(0, 3).map((source, index) => 
  `**${index + 1}. ${source.article.title}** (${source.article.source})
${source.relevantPassage.slice(0, 200)}...
`
).join('\n')}

💡 **Summary**: This topic appears to be gaining significant attention in the news. The articles discuss various aspects including recent developments, expert opinions, and potential implications.

🔍 **Relevance Score**: ${Math.round(sources[0]?.similarity * 100)}% match with your query

Would you like me to:
• Dive deeper into any specific aspect?
• Find more recent articles on this topic?
• Explore related news areas?

Just let me know what interests you most! 🚀`;
  }
}

export const ragService = new RAGService();

*Note: This response is generated from ${sources.length} news articles with relevance scores ranging from ${Math.round(sources[0]?.similarity * 100)}% to ${Math.round(sources[sources.length - 1]?.similarity * 100)}%.*`;
  }
}

export const ragService = new RAGService();