import { NewsArticle } from '../types';
import { embeddingService } from '../services/embeddingService';
import { vectorStore } from '../services/vectorStore';

class NewsIngestionService {
  private articles: NewsArticle[] = [];

  async ingestSampleNews(): Promise<void> {
    console.log('Starting news ingestion...');
    
    // Generate sample news articles for demonstration
    const sampleArticles = this.generateSampleArticles();
    
    // Generate embeddings for all articles
    const texts = sampleArticles.map(article => `${article.title} ${article.content}`);
    const embeddings = await embeddingService.generateEmbeddings(texts);
    
    // Add embeddings to articles
    const articlesWithEmbeddings = sampleArticles.map((article, index) => ({
      ...article,
      embedding: embeddings[index],
    }));
    
    // Store in vector database
    await vectorStore.addDocuments(articlesWithEmbeddings);
    
    this.articles = articlesWithEmbeddings;
    console.log(`Successfully ingested ${articlesWithEmbeddings.length} news articles`);
  }

  private generateSampleArticles(): NewsArticle[] {
    const sampleNews = [
      {
        title: "Breakthrough in Renewable Energy Technology",
        content: "Scientists have developed a new solar panel technology that increases efficiency by 40%. The breakthrough involves advanced perovskite materials that can capture more sunlight and convert it to electricity more effectively than traditional silicon panels. This development could significantly reduce the cost of solar energy and accelerate the transition to renewable energy sources worldwide.",
        source: "Tech News Daily",
      },
      {
        title: "Global Climate Summit Reaches Historic Agreement",
        content: "World leaders have agreed to ambitious new climate targets at the international summit. The agreement includes commitments to reduce greenhouse gas emissions by 50% within the next decade and establish a global carbon pricing mechanism. Developing nations will receive $100 billion annually to support their transition to clean energy technologies.",
        source: "Environmental Times",
      },
      {
        title: "AI Revolutionizes Medical Diagnosis",
        content: "A new artificial intelligence system has demonstrated remarkable accuracy in diagnosing rare diseases. The AI model, trained on millions of medical records, can identify conditions that often take doctors months to diagnose. Clinical trials show 95% accuracy rates, potentially saving thousands of lives through early detection and treatment.",
        source: "Medical Journal",
      },
      {
        title: "Space Mission Discovers Water on Mars",
        content: "NASA's latest Mars rover has confirmed the presence of liquid water beneath the planet's surface. The discovery was made using advanced ground-penetrating radar technology. Scientists believe this finding significantly increases the likelihood of finding microbial life on Mars and could support future human missions to the red planet.",
        source: "Space News Network",
      },
      {
        title: "Quantum Computing Achieves Major Milestone",
        content: "Researchers have successfully demonstrated quantum supremacy with a 1000-qubit processor. The quantum computer solved a complex optimization problem in minutes that would take traditional supercomputers years to complete. This breakthrough brings quantum computing closer to practical applications in cryptography, drug discovery, and financial modeling.",
        source: "Quantum Today",
      },
      {
        title: "Electric Vehicle Sales Surge Globally",
        content: "Electric vehicle sales have increased by 200% this year, driven by government incentives and improving battery technology. Major automakers are investing billions in EV infrastructure and production. The average range of new electric vehicles now exceeds 400 miles, addressing consumer concerns about charging availability and distance limitations.",
        source: "Auto Industry Report",
      },
      {
        title: "Ocean Cleanup Project Shows Promising Results",
        content: "The Great Pacific Garbage Patch cleanup initiative has collected over 50 tons of plastic waste in its first operational year. Advanced filtering systems allow marine life to pass through while capturing plastic debris. The project aims to remove 90% of floating plastic pollution from the world's oceans within the next two decades.",
        source: "Ocean Conservation News",
      },
      {
        title: "Gene Therapy Breakthrough for Rare Diseases",
        content: "Clinical trials for a revolutionary gene therapy have shown remarkable success in treating inherited blindness. The treatment uses CRISPR technology to correct genetic mutations directly in patients' retinal cells. Early results indicate that 80% of patients experienced significant vision improvement, offering hope for millions affected by genetic eye disorders.",
        source: "Biotech Weekly",
      },
      {
        title: "Sustainable Agriculture Innovations",
        content: "Vertical farming technology has achieved unprecedented crop yields while using 95% less water than traditional agriculture. Indoor farms equipped with LED lighting and automated systems can produce food year-round regardless of weather conditions. This innovation could help address global food security challenges as the world population continues to grow.",
        source: "Agricultural Sciences",
      },
      {
        title: "Breakthrough in Alzheimer's Research",
        content: "Scientists have identified a new drug that appears to slow cognitive decline in Alzheimer's patients by 35%. The medication targets amyloid plaques in the brain and has shown promising results in phase III clinical trials. If approved, it could be the first effective treatment to slow the progression of this devastating disease.",
        source: "Neuroscience Today",
      },
    ];

    return sampleNews.map((news, index) => ({
      id: `article-${index + 1}`,
      title: news.title,
      content: news.content,
      url: `https://example.com/news/${index + 1}`,
      publishedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      source: news.source,
    }));
  }

  getArticleCount(): number {
    return this.articles.length;
  }
}

export const newsIngestionService = new NewsIngestionService();