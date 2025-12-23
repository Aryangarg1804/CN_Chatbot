/**
 * DATA INGESTION SCRIPT
 * 
 * This script:
 * 1. Reads data from multiple sources (PDF, TXT, JSON)
 * 2. Chunks the text into smaller pieces
 * 3. Generates embeddings for each chunk using OpenAI API
 * 4. Stores embeddings in the vector store
 * 
 * Run this script whenever you add new training data:
 * node ingestData.js
 */

require('dotenv').config({ path: '../.env' });
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const pdfParse = require('pdf-parse');
const VectorStore = require('./vectorStore');

// Initialize vector store
const vectorStore = new VectorStore();

/**
 * Generate embedding for a text using simple hash-based embedding
 * This is a FREE alternative that works offline without any API
 * For production, you can use Sentence Transformers or other local models
 */
function generateEmbedding(text) {
  // Simple but effective: create embedding from text features
  const embedding = new Array(384).fill(0); // 384-dimensional vector
  
  // Normalize text
  const normalized = text.toLowerCase().trim();
  
  // Generate features based on:
  // 1. Character distribution
  for (let i = 0; i < normalized.length; i++) {
    const charCode = normalized.charCodeAt(i);
    const index = charCode % 384;
    embedding[index] += 1;
  }
  
  // 2. Word patterns
  const words = normalized.split(/\s+/);
  words.forEach((word, idx) => {
    const hash = word.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hash % 384;
    embedding[index] += 2;
  });
  
  // 3. Bigrams
  for (let i = 0; i < normalized.length - 1; i++) {
    const bigram = normalized.substring(i, i + 2);
    const hash = bigram.charCodeAt(0) + bigram.charCodeAt(1);
    const index = hash % 384;
    embedding[index] += 0.5;
  }
  
  // Normalize the vector
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
}

/**
 * Split text into chunks of specified size with overlap
 * This ensures context is preserved across chunks
 */
function chunkText(text, chunkSize = 500, overlap = 50) {
  const chunks = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    const endIndex = Math.min(startIndex + chunkSize, text.length);
    const chunk = text.slice(startIndex, endIndex).trim();
    
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    
    startIndex += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Clean text by removing extra whitespace and special characters
 */
function cleanText(text) {
  return text
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/\n+/g, ' ') // Replace newlines with space
    .trim();
}

/**
 * Load and process PDF files
 */
async function loadPDFFiles(dataDir) {
  const pdfFiles = fs.readdirSync(dataDir).filter(file => file.endsWith('.pdf'));
  const documents = [];

  for (const file of pdfFiles) {
    try {
      console.log(`📄 Processing PDF: ${file}`);
      const filePath = path.join(dataDir, file);
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      
      const cleanedText = cleanText(pdfData.text);
      documents.push({
        text: cleanedText,
        source: file,
        type: 'pdf'
      });
      
      console.log(`✅ Loaded ${file} (${cleanedText.length} characters)`);
    } catch (error) {
      console.error(`❌ Error processing ${file}:`, error.message);
    }
  }

  return documents;
}

/**
 * Load and process TXT files
 */
function loadTXTFiles(dataDir) {
  const txtFiles = fs.readdirSync(dataDir).filter(file => file.endsWith('.txt'));
  const documents = [];

  for (const file of txtFiles) {
    try {
      console.log(`📄 Processing TXT: ${file}`);
      const filePath = path.join(dataDir, file);
      const text = fs.readFileSync(filePath, 'utf-8');
      
      const cleanedText = cleanText(text);
      documents.push({
        text: cleanedText,
        source: file,
        type: 'txt'
      });
      
      console.log(`✅ Loaded ${file} (${cleanedText.length} characters)`);
    } catch (error) {
      console.error(`❌ Error processing ${file}:`, error.message);
    }
  }

  return documents;
}

/**
 * Load and process JSON FAQ files
 * Expected format: [{ question: string, answer: string }]
 */
function loadJSONFiles(dataDir) {
  const jsonFiles = fs.readdirSync(dataDir).filter(file => file.endsWith('.json'));
  const documents = [];

  for (const file of jsonFiles) {
    try {
      console.log(`📄 Processing JSON: ${file}`);
      const filePath = path.join(dataDir, file);
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      
      // Handle FAQ format
      if (Array.isArray(data)) {
        data.forEach((item, index) => {
          if (item.question && item.answer) {
            const text = `Question: ${item.question}\nAnswer: ${item.answer}`;
            documents.push({
              text: cleanText(text),
              source: `${file} (Q&A #${index + 1})`,
              type: 'faq'
            });
          }
        });
      }
      
      console.log(`✅ Loaded ${file} (${data.length} Q&A pairs)`);
    } catch (error) {
      console.error(`❌ Error processing ${file}:`, error.message);
    }
  }

  return documents;
}

/**
 * Main ingestion function
 */
async function ingestData() {
  console.log('🚀 Starting data ingestion...\n');

  const dataDir = path.join(__dirname, 'data');

  // Create data directory if it doesn't exist
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
    console.log(`📁 Created data directory: ${dataDir}`);
    console.log('⚠️ Please add your training data files (PDF, TXT, JSON) to the data/ folder');
    console.log('Then run this script again: node ingestData.js\n');
    return;
  }

  // Check if API key is configured
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
    console.error('❌ Groq API key not configured!');
    console.error('Please set GROQ_API_KEY in your .env file');
    console.error('Get your FREE API key from: https://console.groq.com\n');
    return;
  }

  // Clear existing vector store
  vectorStore.clear();

  // Load all documents
  console.log('📚 Loading documents...\n');
  let allDocuments = [];
  
  allDocuments = allDocuments.concat(await loadPDFFiles(dataDir));
  allDocuments = allDocuments.concat(loadTXTFiles(dataDir));
  allDocuments = allDocuments.concat(loadJSONFiles(dataDir));

  if (allDocuments.length === 0) {
    console.log('⚠️ No documents found in data/ directory');
    console.log('Please add PDF, TXT, or JSON files to train the chatbot\n');
    return;
  }

  console.log(`\n📊 Total documents loaded: ${allDocuments.length}\n`);

  // Process each document: chunk and generate embeddings
  console.log('🔄 Generating embeddings...\n');
  let processedChunks = 0;

  for (const doc of allDocuments) {
    const chunks = chunkText(doc.text);
    console.log(`Processing ${chunks.length} chunks from ${doc.source}...`);

    for (let i = 0; i < chunks.length; i++) {
      try {
        const embedding = generateEmbedding(chunks[i]);
        vectorStore.addDocument(chunks[i], embedding, {
          source: doc.source,
          type: doc.type,
          chunkIndex: i
        });
        processedChunks++;
      } catch (error) {
        console.error(`❌ Failed to process chunk ${i + 1} from ${doc.source}`);
      }
    }
  }

  // Save vector store
  console.log(`\n✅ Successfully processed ${processedChunks} chunks`);
  vectorStore.save();
  
  console.log('\n🎉 Data ingestion complete!');
  console.log('Your chatbot is now trained on your custom data.\n');
}

// Run ingestion
ingestData().catch(error => {
  console.error('❌ Ingestion failed:', error.message);
  process.exit(1);
});
