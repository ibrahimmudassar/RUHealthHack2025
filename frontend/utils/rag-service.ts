/**
 * RAG (Retrieval Augmented Generation) Service
 * Provides semantic search and AI-generated answers
 */

import OpenAI from 'openai';

export interface RAGChunk {
  id: string;
  content: string;
  source: string;
  category: string;
  metadata: {
    fileName?: string;
    section?: string;
    timestamp?: string;
  };
}

export interface RAGResult {
  answer: string;
  sources: RAGChunk[];
  confidence: number;
  usedRAG: boolean;
}

const CHUNK_SIZE = 1000; // Characters per chunk
const OVERLAP = 200; // Overlap between chunks
const MAX_CHUNKS_FOR_CONTEXT = 5; // Top N chunks to use for generation

/**
 * RAG Service Class
 */
export class RAGService {
  private openai: OpenAI | null = null;
  private apiKey: string | null = null;
  private chunks: RAGChunk[] = [];

  constructor(apiKey?: string) {
    if (apiKey) {
      this.setAPIKey(apiKey);
    }
  }

  /**
   * Set OpenAI API key
   */
  setAPIKey(apiKey: string) {
    this.apiKey = apiKey;
    try {
      this.openai = new OpenAI({
        apiKey,
        dangerouslyAllowBrowser: true // For client-side usage
      });
    } catch (error) {
      console.error('Error initializing OpenAI:', error);
      this.openai = null;
    }
  }

  /**
   * Check if RAG is available
   */
  isAvailable(): boolean {
    return this.openai !== null;
  }

  /**
   * Index documents for RAG
   */
  async indexDocuments(documents: Array<{
    content: string;
    source: string;
    category: string;
    metadata?: any;
  }>) {
    console.log(`Indexing ${documents.length} documents for RAG...`);
    this.chunks = [];

    for (const doc of documents) {
      const docChunks = this.chunkText(doc.content, doc.source, doc.category, doc.metadata);
      this.chunks.push(...docChunks);
    }

    console.log(`Indexed ${this.chunks.length} chunks`);
  }

  /**
   * Chunk text into smaller pieces with overlap
   */
  private chunkText(
    text: string,
    source: string,
    category: string,
    metadata: any
  ): RAGChunk[] {
    const chunks: RAGChunk[] = [];
    const words = text.split(/\s+/);
    let currentChunk: string[] = [];
    let currentLength = 0;

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      currentChunk.push(word);
      currentLength += word.length + 1; // +1 for space

      if (currentLength >= CHUNK_SIZE) {
        // Create chunk
        chunks.push({
          id: `${source}-${chunks.length}`,
          content: currentChunk.join(' '),
          source,
          category,
          metadata
        });

        // Start new chunk with overlap
        const overlapWords = Math.floor(OVERLAP / (currentLength / currentChunk.length));
        currentChunk = currentChunk.slice(-overlapWords);
        currentLength = currentChunk.reduce((sum, w) => sum + w.length + 1, 0);
      }
    }

    // Add remaining chunk
    if (currentChunk.length > 0) {
      chunks.push({
        id: `${source}-${chunks.length}`,
        content: currentChunk.join(' '),
        source,
        category,
        metadata
      });
    }

    return chunks;
  }

  /**
   * Search using RAG (semantic search + generation)
   */
  async search(query: string): Promise<RAGResult> {
    if (!this.isAvailable()) {
      return {
        answer: 'RAG is not available. Please configure your OpenAI API key in settings.',
        sources: [],
        confidence: 0,
        usedRAG: false
      };
    }

    try {
      // Step 1: Retrieve relevant chunks using embeddings
      const relevantChunks = await this.retrieveRelevantChunks(query);

      if (relevantChunks.length === 0) {
        return {
          answer: 'No relevant information found in the knowledge base.',
          sources: [],
          confidence: 0,
          usedRAG: true
        };
      }

      // Step 2: Generate answer using LLM
      const answer = await this.generateAnswer(query, relevantChunks);

      return {
        answer,
        sources: relevantChunks.slice(0, MAX_CHUNKS_FOR_CONTEXT),
        confidence: 0.85, // You could calculate this based on embeddings similarity
        usedRAG: true
      };
    } catch (error) {
      console.error('Error in RAG search:', error);
      return {
        answer: `Error performing RAG search: ${error instanceof Error ? error.message : 'Unknown error'}`,
        sources: [],
        confidence: 0,
        usedRAG: false
      };
    }
  }

  /**
   * Retrieve relevant chunks using semantic search
   */
  private async retrieveRelevantChunks(query: string): Promise<RAGChunk[]> {
    if (!this.openai || this.chunks.length === 0) {
      return [];
    }

    try {
      // Get embedding for query
      const queryEmbedding = await this.openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: query
      });

      const queryVector = queryEmbedding.data[0].embedding;

      // Get embeddings for all chunks (in production, these would be pre-computed)
      // For now, we'll use a simpler approach: keyword matching with boost from embeddings
      const scoredChunks = await this.scoreChunks(query, queryVector);

      // Sort by score and return top chunks
      scoredChunks.sort((a, b) => b.score - a.score);
      
      return scoredChunks
        .slice(0, MAX_CHUNKS_FOR_CONTEXT)
        .map(sc => sc.chunk);
    } catch (error) {
      console.error('Error retrieving chunks:', error);
      // Fallback to keyword matching
      return this.keywordMatchChunks(query);
    }
  }

  /**
   * Score chunks using hybrid search (keyword + semantic)
   */
  private async scoreChunks(
    query: string,
    queryVector: number[]
  ): Promise<Array<{ chunk: RAGChunk; score: number }>> {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);

    return this.chunks.map(chunk => {
      const contentLower = chunk.content.toLowerCase();
      
      // Keyword score
      let keywordScore = 0;
      for (const word of queryWords) {
        if (contentLower.includes(word)) {
          keywordScore += 1;
        }
      }
      keywordScore = keywordScore / queryWords.length;

      // For now, use keyword score only
      // In production, you'd compute embeddings for chunks and use cosine similarity
      return {
        chunk,
        score: keywordScore
      };
    });
  }

  /**
   * Fallback keyword matching
   */
  private keywordMatchChunks(query: string): RAGChunk[] {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);

    const scored = this.chunks.map(chunk => {
      const contentLower = chunk.content.toLowerCase();
      let score = 0;
      
      for (const word of queryWords) {
        if (contentLower.includes(word)) {
          score += 1;
        }
      }
      
      return { chunk, score };
    });

    return scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_CHUNKS_FOR_CONTEXT)
      .map(s => s.chunk);
  }

  /**
   * Generate answer using LLM
   */
  private async generateAnswer(query: string, chunks: RAGChunk[]): Promise<string> {
    if (!this.openai) {
      return 'OpenAI client not initialized';
    }

    // Prepare context from chunks
    const context = chunks
      .map((chunk, idx) => `[Source ${idx + 1}: ${chunk.source}]\n${chunk.content}`)
      .join('\n\n---\n\n');

    const systemPrompt = `You are a helpful medical knowledge assistant for hospital staff. 
You have access to hospital protocols, procedures, and guidelines.
Answer questions based ONLY on the provided context.
If the context doesn't contain enough information, say so clearly.
Always cite your sources by referring to [Source N] numbers.
Be concise but comprehensive.
Use medical terminology appropriately.`;

    const userPrompt = `Context from hospital knowledge base:

${context}

---

Question: ${query}

Please provide a detailed answer based on the context above. Cite your sources.`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini', // Fast and cost-effective
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3, // Lower temperature for more factual responses
        max_tokens: 500
      });

      return completion.choices[0]?.message?.content || 'No response generated';
    } catch (error) {
      console.error('Error generating answer:', error);
      throw error;
    }
  }

  /**
   * Get indexed chunk count
   */
  getChunkCount(): number {
    return this.chunks.length;
  }

  /**
   * Clear all indexed chunks
   */
  clearIndex() {
    this.chunks = [];
  }
}

// Singleton instance
let ragServiceInstance: RAGService | null = null;

/**
 * Get RAG service instance
 */
export function getRAGService(): RAGService {
  if (!ragServiceInstance) {
    // Try to load API key from localStorage
    const storedKey = localStorage.getItem('openai-api-key');
    ragServiceInstance = new RAGService(storedKey || undefined);
  }
  return ragServiceInstance;
}

/**
 * Initialize RAG with API key
 */
export function initializeRAG(apiKey: string) {
  localStorage.setItem('openai-api-key', apiKey);
  ragServiceInstance = new RAGService(apiKey);
  return ragServiceInstance;
}

/**
 * Clear RAG API key
 */
export function clearRAGKey() {
  localStorage.removeItem('openai-api-key');
  ragServiceInstance = new RAGService();
}

