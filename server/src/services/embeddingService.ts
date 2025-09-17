import { EmbeddingResponse } from '../types';

class EmbeddingService {
  private readonly JINA_API_URL = 'https://api.jina.ai/v1/embeddings';
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.JINA_API_KEY || 'demo-key';
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      // For demo purposes, we'll use a mock embedding service
      // In production, you would use the actual Jina AI API
      return this.generateMockEmbeddings(texts);
    } catch (error) {
      console.error('Error generating embeddings:', error);
      throw new Error('Failed to generate embeddings');
    }
  }

  private async generateMockEmbeddings(texts: string[]): Promise<number[][]> {
    // Generate deterministic mock embeddings based on text content
    return texts.map(text => {
      const embedding = new Array(384).fill(0);
      
      // Simple hash-based embedding generation for consistent results
      for (let i = 0; i < text.length && i < 384; i++) {
        const char = text.charCodeAt(i);
        embedding[i % 384] += Math.sin(char * 0.01) * 0.1;
      }
      
      // Normalize the embedding
      const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
      return embedding.map(val => val / (magnitude || 1));
    });
  }

  private async callJinaAPI(texts: string[]): Promise<EmbeddingResponse> {
    const response = await fetch(this.JINA_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'jina-embeddings-v2-base-en',
        input: texts,
      }),
    });

    if (!response.ok) {
      throw new Error(`Jina API error: ${response.status}`);
    }

    return response.json();
  }
}

export const embeddingService = new EmbeddingService();