/**
 * EXPRESS SERVER
 * 
 * This is the main backend API server that:
 * 1. Receives chat messages from the frontend
 * 2. Converts the message to an embedding
 * 3. Searches the vector store for relevant context
 * 4. Sends the context + question to OpenAI
 * 5. Returns the AI response
 * 
 * ANTI-HALLUCINATION:
 * - Only uses information from the vector store
 * - If no relevant context found, refuses to answer
 */

require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const VectorStore = require('./vectorStore');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize vector store and load existing data
const vectorStore = new VectorStore();
vectorStore.load();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));
app.use(express.json());

/**
 * Generate embedding for text using simple hash-based embedding
 * This is a FREE alternative that works offline without any API
 */
function generateEmbedding(text) {
  // Simple but effective: create embedding from text features
  const embedding = new Array(384).fill(0);
  
  const normalized = text.toLowerCase().trim();
  
  // Character distribution
  for (let i = 0; i < normalized.length; i++) {
    const charCode = normalized.charCodeAt(i);
    const index = charCode % 384;
    embedding[index] += 1;
  }
  
  // Word patterns
  const words = normalized.split(/\s+/);
  words.forEach((word, idx) => {
    const hash = word.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hash % 384;
    embedding[index] += 2;
  });
  
  // Bigrams
  for (let i = 0; i < normalized.length - 1; i++) {
    const bigram = normalized.substring(i, i + 2);
    const hash = bigram.charCodeAt(0) + bigram.charCodeAt(1);
    const index = hash % 384;
    embedding[index] += 0.5;
  }
  
  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
}

/**
 * Generate chat completion using Groq API (FREE) with context
 */
async function generateChatCompletion(userMessage, context) {
  try {
    // Create system prompt with anti-hallucination instructions
    const systemPrompt = `You are a helpful assistant that answers questions ONLY based on the provided context.

CRITICAL RULES:
1. You must ONLY use information from the context provided below
2. If the context doesn't contain the answer, you MUST say: "I don't have information about that in my knowledge base."
3. DO NOT make up or infer information that isn't in the context
4. DO NOT use your general knowledge
5. Be concise and helpful

Context:
${context}`;

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile', // Fast and FREE model
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.3, // Lower temperature = more focused on context
        max_tokens: 500
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Error generating chat completion:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Main chat endpoint
 * POST /chat
 * Body: { message: string }
 * Returns: { reply: string, sources: array }
 */
app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    console.log(`\n💬 User: ${message}`);

    // Step 1: Convert user message to embedding
    console.log('🔄 Generating embedding for user message...');
    const queryEmbedding = generateEmbedding(message);

    // Step 2: Search vector store for relevant context
    console.log('🔍 Searching vector store...');
    const searchResults = vectorStore.search(queryEmbedding, 3);

    // Step 3: Check if we have relevant context (similarity threshold)
    const SIMILARITY_THRESHOLD = 0.7;
    const relevantResults = searchResults.filter(result => result.similarity > SIMILARITY_THRESHOLD);

    if (relevantResults.length === 0) {
      console.log('⚠️ No relevant context found');
      return res.json({
        reply: "I'm sorry, but I don't have information about that in my knowledge base. Please ask me something related to the topics I've been trained on.",
        sources: []
      });
    }

    // Step 4: Combine relevant chunks as context
    const context = relevantResults
      .map(result => result.text)
      .join('\n\n---\n\n');

    console.log(`✅ Found ${relevantResults.length} relevant chunks`);
    console.log(`📊 Similarity scores: ${relevantResults.map(r => r.similarity.toFixed(3)).join(', ')}`);

    // Step 5: Generate response using LLM with context
    console.log('🤖 Generating AI response...');
    const aiReply = await generateChatCompletion(message, context);

    console.log(`✅ Response: ${aiReply}\n`);

    // Return response with sources
    res.json({
      reply: aiReply,
      sources: relevantResults.map(r => ({
        source: r.metadata.source,
        similarity: r.similarity.toFixed(3)
      }))
    });

  } catch (error) {
    console.error('❌ Error in /chat endpoint:', error.message);
    res.status(500).json({ 
      error: 'Failed to process your message. Please try again.',
      details: error.message 
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  const stats = vectorStore.getStats();
  res.json({
    status: 'ok',
    vectorStore: {
      loaded: vectorStore.documents.length > 0,
      documentsCount: stats.totalDocuments
    }
  });
});

/**
 * Get vector store statistics
 */
app.get('/stats', (req, res) => {
  const stats = vectorStore.getStats();
  res.json(stats);
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Vector store contains ${vectorStore.documents.length} document chunks\n`);
  
  if (vectorStore.documents.length === 0) {
    console.log('⚠️ WARNING: Vector store is empty!');
    console.log('Please run: node ingestData.js\n');
  }
});
