# 🤖 Coding Ninja AI Chatbot

A production-ready AI chatbot trained ONLY on custom data using RAG (Retrieval-Augmented Generation). Built with Next.js, Express.js, and OpenAI API.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Adding New Training Data](#adding-new-training-data)
- [Anti-Hallucination](#anti-hallucination)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## ✨ Features

- ✅ **Custom Data Training**: Train ONLY on your own documents (PDF, TXT, JSON)
- ✅ **Anti-Hallucination**: Chatbot refuses to answer questions outside its knowledge base
- ✅ **Modern UI**: ChatGPT-like interface with floating button
- ✅ **Real-time Responses**: Instant AI-powered answers
- ✅ **Vector Search**: Semantic search using embeddings
- ✅ **Source Attribution**: Shows which documents were used to answer
- ✅ **Error Handling**: Graceful handling of API failures
- ✅ **Responsive Design**: Works on desktop and mobile

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**

### Backend
- **Node.js**
- **Express.js**
- **OpenAI API** (GPT-3.5-turbo + text-embedding-ada-002)

### AI/ML
- **Vector Store** (In-memory with cosine similarity)
- **RAG Architecture** (Retrieval-Augmented Generation)
- **Text Chunking** with overlap for context preservation

## 📁 Project Structure

```
CN_Chatbot/
├── frontend/                    # Next.js frontend
│   ├── app/
│   │   ├── page.tsx            # Main landing page
│   │   ├── layout.tsx          # Root layout
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── Chatbot.tsx         # Main chatbot component
│   │   └── MessageBubble.tsx   # Message UI component
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.local              # Frontend environment variables
│
├── backend/                     # Express.js backend
│   ├── server.js               # Main API server
│   ├── vectorStore.js          # Vector database implementation
│   ├── ingestData.js           # Data ingestion script
│   ├── data/                   # Training data folder
│   │   ├── faq.json           # Sample FAQ data
│   │   └── company_info.txt    # Sample company info
│   ├── package.json
│   └── vectorStore.json        # Generated embeddings (auto-created)
│
├── .env.example                 # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## 🧠 How It Works

### Training Process (Data Ingestion)

1. **Load Documents**: Read PDF, TXT, and JSON files from `backend/data/`
2. **Clean Text**: Remove extra whitespace and normalize formatting
3. **Chunk Text**: Split into 500-character chunks with 50-character overlap
4. **Generate Embeddings**: Convert each chunk to a 1536-dimensional vector using OpenAI's `text-embedding-ada-002`
5. **Store Vectors**: Save embeddings to `vectorStore.json`

```
Document → Clean → Chunk → Embed → Store
```

### Query Process (Chat)

1. **User Question**: User sends a message through the UI
2. **Embed Query**: Convert question to embedding vector
3. **Vector Search**: Find top 3 most similar document chunks using cosine similarity
4. **Relevance Check**: Filter results with similarity > 0.7 threshold
5. **Context Injection**: Combine relevant chunks as context
6. **LLM Generation**: Send context + question to GPT-3.5-turbo
7. **Return Answer**: Display response in UI with source attribution

```
Question → Embed → Search → Filter → Inject Context → Generate → Response
```

### Anti-Hallucination Mechanism

The system prevents hallucinations through multiple layers:

1. **Similarity Threshold**: Only use documents with >0.7 similarity
2. **System Prompt**: Explicit instructions to ONLY use provided context
3. **Temperature**: Set to 0.3 (lower = more focused on context)
4. **Refusal Response**: If no relevant context found, chatbot says "I don't have information about that"

## 📦 Installation

### Prerequisites

- **Node.js** 18+ and npm
- **Groq API Key** - 100% FREE! ([Get one here](https://console.groq.com)) - No credit card required!

### Step 1: Clone Repository

```bash
cd "F:\Coding Ninja\CN_Chatbot"
```

### Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 3: Configure Environment Variables

Create `.env` file in the root directory:

```bash
# Copy example file
cp .env.example .env
```

Edit `.env` and add your Groq API key:

```env
GROQ_API_KEY=gsk-your-actual-groq-api-key-here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

## ⚙️ Configuration

### Groq API Key (100% FREE!)

1. Go to [Groq Console](https://console.groq.com/)
2. Sign up with email (no credit card required!)
3. Click "API Keys" in left sidebar
4. Click "Create API Key"
5. Copy the key (starts with `gsk_`) to your `.env` file

**Cost: $0.00 FOREVER!**
- ✅ Embeddings: FREE (local, no API)
- ✅ LLM (Llama 3.3 70B): FREE via Groq
- ✅ Training: Instant (no API calls)
- ✅ Queries: Unlimited (free tier: 30/min, 14,400/day)
- ✅ No credit card needed

**FREE Tier Limits:**
- 30 requests/minute
- 14,400 requests/day
- 6,000 tokens/minute
- More than enough for college projects!

### Alternative: Even More FREE Options

For 100% offline/local:
- **Ollama** (fully local LLM)
- **Hugging Face** (1000 requests/day free)
- **LM Studio** (local models)

See `FREE_SETUP.md` for detailed guide!

## 🚀 Usage

### Step 1: Train the Chatbot

Add your training data to `backend/data/`:
- PDFs (product docs, manuals)
- TXT files (company info, policies)
- JSON (FAQs in format: `[{question, answer}]`)

Then run data ingestion:

```bash
cd backend
node ingestData.js
```

Output:
```
🚀 Starting data ingestion...
📚 Loading documents...
📄 Processing JSON: faq.json
✅ Loaded faq.json (8 Q&A pairs)
📄 Processing TXT: company_info.txt
✅ Loaded company_info.txt (2847 characters)

📊 Total documents loaded: 2

🔄 Generating embeddings...
Processing 8 chunks from faq.json...
Processing 6 chunks from company_info.txt...

✅ Successfully processed 14 chunks
✅ Vector store saved to vectorStore.json
📊 Total documents: 14

🎉 Data ingestion complete!
```

### Step 2: Start Backend Server

```bash
cd backend
node server.js
```

Output:
```
🚀 Server running on http://localhost:5000
📊 Vector store contains 14 document chunks
```

### Step 3: Start Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

Output:
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
- Network:      http://192.168.1.100:3000

✓ Ready in 2.5s
```

### Step 4: Open Browser

Navigate to `http://localhost:3000`

You'll see:
- Landing page with information about Coding Ninja
- Floating chat button in bottom-right corner
- Click to open chatbot
- Start asking questions!

## 📝 Adding New Training Data

### Method 1: Add Files

1. Add new files to `backend/data/`:
   ```bash
   backend/data/new-course-info.txt
   backend/data/pricing-guide.pdf
   backend/data/testimonials.json
   ```

2. Re-run ingestion:
   ```bash
   cd backend
   node ingestData.js
   ```

3. Restart server:
   ```bash
   node server.js
   ```

### Method 2: Update Existing Files

1. Edit files in `backend/data/`
2. Delete `backend/vectorStore.json`
3. Re-run ingestion
4. Restart server

### Supported File Formats

#### TXT Files
```txt
Any plain text content.
Works great for company info, policies, documentation.
```

#### JSON Files (FAQ Format)
```json
[
  {
    "question": "What is X?",
    "answer": "X is..."
  },
  {
    "question": "How do I Y?",
    "answer": "To do Y, you need to..."
  }
]
```

#### PDF Files
- Product manuals
- Course catalogs
- Documentation
- Reports

## 🛡️ Anti-Hallucination

This chatbot is designed to **NEVER hallucinate**. Here's how:

### 1. Similarity Threshold

```javascript
const SIMILARITY_THRESHOLD = 0.7;
```

Only uses documents with cosine similarity > 0.7. If no relevant match, refuses to answer.

### 2. System Prompt

```javascript
const systemPrompt = `
CRITICAL RULES:
1. You must ONLY use information from the context provided below
2. If the context doesn't contain the answer, you MUST say: 
   "I don't have information about that in my knowledge base."
3. DO NOT make up or infer information that isn't in the context
4. DO NOT use your general knowledge
`;
```

### 3. Low Temperature

```javascript
temperature: 0.3  // Lower = more focused on context
```

### 4. Testing Anti-Hallucination

Try asking:
- ❌ "What is the capital of France?" → Should refuse (not in training data)
- ❌ "Tell me about Python programming" → Should refuse (not in training data)
- ✅ "What courses does Coding Ninja offer?" → Should answer (in training data)
- ✅ "How much does Coding Ninja cost?" → Should answer (in training data)

## 🚢 Deployment

### Deploy Backend (Railway/Render/Heroku)

#### Option 1: Railway

1. Install Railway CLI:
   ```bash
   npm install -g @railway/cli
   ```

2. Login and deploy:
   ```bash
   cd backend
   railway login
   railway init
   railway up
   ```

3. Add environment variables in Railway dashboard:
   - `OPENAI_API_KEY`
   - `FRONTEND_URL` (your frontend URL)

#### Option 2: Render

1. Create `render.yaml`:
   ```yaml
   services:
     - type: web
       name: cn-chatbot-backend
       env: node
       buildCommand: npm install
       startCommand: node server.js
       envVars:
         - key: OPENAI_API_KEY
           sync: false
   ```

2. Connect GitHub repo to Render
3. Deploy automatically

### Deploy Frontend (Vercel)

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   cd frontend
   vercel
   ```

3. Add environment variable in Vercel dashboard:
   - `NEXT_PUBLIC_API_URL` = your backend URL

4. Redeploy:
   ```bash
   vercel --prod
   ```

### Alternative: Deploy Both on Single Server

1. Modify `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://your-server.com:5000
   ```

2. Build frontend:
   ```bash
   cd frontend
   npm run build
   ```

3. Use PM2 to manage processes:
   ```bash
   npm install -g pm2
   
   # Start backend
   cd backend
   pm2 start server.js --name "chatbot-backend"
   
   # Start frontend
   cd ../frontend
   pm2 start "npm start" --name "chatbot-frontend"
   
   # Save configuration
   pm2 save
   pm2 startup
   ```

## 🐛 Troubleshooting

### Issue: "OpenAI API key not configured"

**Solution**: Make sure `.env` file exists in root directory with valid API key:
```env
OPENAI_API_KEY=sk-your-key-here
```

### Issue: "No documents found in data/ directory"

**Solution**: Add training data files to `backend/data/` folder, then run:
```bash
cd backend
node ingestData.js
```

### Issue: "Failed to get response from server"

**Solution**: 
1. Check if backend is running: `http://localhost:5000/health`
2. Check CORS settings in `server.js`
3. Check browser console for errors

### Issue: Chatbot gives wrong/generic answers

**Solution**:
1. Check similarity threshold (increase if too many irrelevant results)
2. Re-train with better training data
3. Make training data more specific and detailed

### Issue: "Rate limit exceeded"

**Solution**:
1. Add delays between API calls in `ingestData.js`
2. Upgrade OpenAI plan
3. Use caching for embeddings

## 📊 Cost Optimization

### Reduce Embedding Costs

1. **Increase chunk size**: Fewer chunks = fewer embeddings
   ```javascript
   const chunks = chunkText(doc.text, 1000, 100); // Larger chunks
   ```

2. **Cache embeddings**: Don't regenerate for same text
   ```javascript
   // Check if embedding exists before generating
   ```

3. **Use local embeddings**: Ollama, sentence-transformers

### Reduce LLM Costs

1. **Shorter context**: Return fewer chunks
   ```javascript
   const searchResults = vectorStore.search(queryEmbedding, 2); // Reduce from 3
   ```

2. **Lower max_tokens**: Shorter responses
   ```javascript
   max_tokens: 300 // Reduce from 500
   ```

3. **Use GPT-3.5 instead of GPT-4**: 10x cheaper

## 📚 Learning Resources

### How RAG Works
- [RAG Explained](https://www.pinecone.io/learn/retrieval-augmented-generation/)
- [Vector Databases](https://www.pinecone.io/learn/vector-database/)
- [Embeddings Guide](https://platform.openai.com/docs/guides/embeddings)

### Next.js
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)

### Express.js
- [Express Documentation](https://expressjs.com/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

## 🤝 Contributing

This is a college project template. Feel free to:
- Fork and customize
- Add new features
- Improve documentation
- Share with others

## 📄 License

MIT License - Use freely for education and personal projects.

## 💡 Tips for Success

1. **Quality Training Data**: More specific = better answers
2. **Test Thoroughly**: Try edge cases and out-of-scope questions
3. **Monitor Costs**: Check OpenAI usage dashboard regularly
4. **Iterate**: Continuously improve training data based on user questions
5. **Document**: Keep track of what data is trained and when

## 🎓 Perfect for College Projects

This project demonstrates:
- ✅ Full-stack development (Frontend + Backend)
- ✅ AI/ML integration (LLMs, embeddings, RAG)
- ✅ Modern web technologies (Next.js, React, TypeScript)
- ✅ API development (REST, error handling)
- ✅ Database concepts (vector search, similarity)
- ✅ Production-ready code (error handling, documentation)

---

**Built with ❤️ for learning and education**

For questions or issues, check the troubleshooting section above!
