/**
 * VECTOR STORE MODULE
 * 
 * This module handles:
 * 1. Storing document embeddings in memory
 * 2. Searching for similar documents using cosine similarity
 * 3. Persisting and loading vector store from disk
 * 
 * How it works:
 * - Each document chunk is converted to a vector (embedding)
 * - When user asks a question, their question is also converted to a vector
 * - We find the most similar document vectors using cosine similarity
 * - Return the original text chunks of those similar documents
 */

const fs = require('fs');
const path = require('path');

class VectorStore {
  constructor() {
    this.documents = []; // Array of {text: string, embedding: number[], metadata: object}
    this.storePath = path.join(__dirname, 'vectorStore.json');
  }

  /**
   * Add a document with its embedding to the store
   */
  addDocument(text, embedding, metadata = {}) {
    this.documents.push({
      text,
      embedding,
      metadata
    });
  }

  /**
   * Calculate cosine similarity between two vectors
   * Returns a value between -1 and 1 (higher = more similar)
   */
  cosineSimilarity(vecA, vecB) {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  /**
   * Search for the most similar documents to a query embedding
   * Returns top K most similar documents
   */
  search(queryEmbedding, topK = 3) {
    if (this.documents.length === 0) {
      return [];
    }

    // Calculate similarity for each document
    const results = this.documents.map(doc => ({
      text: doc.text,
      metadata: doc.metadata,
      similarity: this.cosineSimilarity(queryEmbedding, doc.embedding)
    }));

    // Sort by similarity (highest first) and return top K
    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  /**
   * Save vector store to disk
   */
  save() {
    try {
      fs.writeFileSync(this.storePath, JSON.stringify(this.documents, null, 2));
      console.log(`✅ Vector store saved to ${this.storePath}`);
      console.log(`📊 Total documents: ${this.documents.length}`);
    } catch (error) {
      console.error('❌ Error saving vector store:', error.message);
    }
  }

  /**
   * Load vector store from disk
   */
  load() {
    try {
      if (fs.existsSync(this.storePath)) {
        const data = fs.readFileSync(this.storePath, 'utf-8');
        this.documents = JSON.parse(data);
        console.log(`✅ Vector store loaded from ${this.storePath}`);
        console.log(`📊 Total documents: ${this.documents.length}`);
        return true;
      } else {
        console.log('⚠️ No existing vector store found. Please run data ingestion first.');
        return false;
      }
    } catch (error) {
      console.error('❌ Error loading vector store:', error.message);
      return false;
    }
  }

  /**
   * Clear all documents from the store
   */
  clear() {
    this.documents = [];
    console.log('🗑️ Vector store cleared');
  }

  /**
   * Get statistics about the vector store
   */
  getStats() {
    return {
      totalDocuments: this.documents.length,
      averageTextLength: this.documents.length > 0
        ? this.documents.reduce((sum, doc) => sum + doc.text.length, 0) / this.documents.length
        : 0
    };
  }
}

module.exports = VectorStore;
