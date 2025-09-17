import { NewsArticle, SearchResult } from '../types';

interface VectorDocument {
  id: string;
  embedding: number[];
  metadata: Omit<NewsArticle, 'embedding'>;
}

class VectorStore {
  private documents: Map<string, VectorDocument> = new Map();

  async addDocuments(articles: NewsArticle[]): Promise<void> {
    for (const article of articles) {
      if (!article.embedding) {
        throw new Error(`Article ${article.id} is missing embedding`);
      }

      const doc: VectorDocument = {
        id: article.id,
        embedding: article.embedding,
        metadata: {
          id: article.id,
          title: article.title,
          content: article.content,
          url: article.url,
          publishedAt: article.publishedAt,
          source: article.source,
        },
      };

      this.documents.set(article.id, doc);
    }

    console.log(`Added ${articles.length} documents to vector store`);
  }

  async similaritySearch(queryEmbedding: number[], topK: number = 5): Promise<SearchResult[]> {
    const results: { doc: VectorDocument; similarity: number }[] = [];

    for (const doc of this.documents.values()) {
      const similarity = this.cosineSimilarity(queryEmbedding, doc.embedding);
      results.push({ doc, similarity });
    }

    // Sort by similarity (highest first) and take top K
    results.sort((a, b) => b.similarity - a.similarity);
    
    return results.slice(0, topK).map(({ doc, similarity }) => ({
      article: { ...doc.metadata, embedding: doc.embedding },
      similarity,
      relevantPassage: this.extractRelevantPassage(doc.metadata.content),
    }));
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  private extractRelevantPassage(content: string, maxLength: number = 300): string {
    // Simple passage extraction - in production, you'd use more sophisticated methods
    if (content.length <= maxLength) {
      return content;
    }

    const sentences = content.split('. ');
    let passage = '';
    
    for (const sentence of sentences) {
      if ((passage + sentence).length > maxLength) {
        break;
      }
      passage += sentence + '. ';
    }

    return passage.trim();
  }

  getStats(): { totalDocuments: number; totalEmbeddings: number } {
    return {
      totalDocuments: this.documents.size,
      totalEmbeddings: this.documents.size,
    };
  }
}

export const vectorStore = new VectorStore();