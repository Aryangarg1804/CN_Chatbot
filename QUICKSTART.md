# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- Groq API key (100% FREE - no credit card!)

## Setup (5 minutes)

### 1. Configure API Key
```bash
# Copy example file
cp .env.example .env

# Edit .env and add your Groq API key
GROQ_API_KEY=gsk-your-key-here
```

**Get FREE Groq API key:**
1. Go to https://console.groq.com
2. Sign up (no credit card!)
3. Create API Key
4. Copy to .env file

### 2. Install Dependencies
```bash
# Install all dependencies at once
npm run install:all

# Or install separately:
cd backend && npm install
cd ../frontend && npm install
```

### 3. Train the Chatbot
```bash
cd backend
node ingestData.js
```

### 4. Start Backend
```bash
# From backend directory
node server.js
```

### 5. Start Frontend (new terminal)
```bash
cd frontend
npm run dev
```

### 6. Open Browser
Navigate to: http://localhost:3000

Click the chat button and start asking questions!

## Sample Questions to Try

✅ Questions that WILL work (trained data):
- "What courses does Coding Ninja offer?"
- "How much does it cost?"
- "Do you provide placement assistance?"
- "What is the refund policy?"
- "How long does a course take?"

❌ Questions that will be REFUSED (not trained):
- "What is the capital of France?"
- "How do I cook pasta?"
- "What's the weather today?"

## Customizing for Your Project

### 1. Replace Training Data
Delete existing files in `backend/data/` and add your own:
- PDF files (product docs, manuals)
- TXT files (company info, FAQs)  
- JSON files (Q&A pairs)

### 2. Re-train
```bash
cd backend
node ingestData.js
```

### 3. Restart Backend
```bash
node server.js
```

### 4. Update UI (optional)
Edit `frontend/app/page.tsx` to change:
- Company name
- Logo
- Colors
- Content

## Common Commands

```bash
# Train chatbot
npm run ingest

# Start backend only
npm run dev:backend

# Start frontend only  
npm run dev:frontend

# Both at once (use 2 terminals)
npm run dev:backend
npm run dev:frontend
```

## Troubleshooting

**Backend won't start?**
- Check if port 5000 is available
- Verify .env file has correct API key

**Frontend can't connect?**
- Make sure backend is running first
- Check browser console for errors
- Verify NEXT_PUBLIC_API_URL in frontend/.env.local

**Chatbot gives generic answers?**
- Training data might be insufficient
- Try asking questions more specifically
- Check backend logs for similarity scores

## Project Structure Overview

```
CN_Chatbot/
├── backend/              # API server
│   ├── server.js        # Main server
│   ├── ingestData.js    # Training script
│   ├── vectorStore.js   # Vector database
│   └── data/            # YOUR TRAINING DATA HERE
│
└── frontend/            # Web interface
    ├── app/page.tsx     # Landing page
    └── components/      # UI components
```

## Next Steps

1. ✅ Got it working? Great!
2. 📝 Replace training data with your own
3. 🎨 Customize the UI
4. 🚀 Deploy to production (see README.md)
5. 🎓 Add to your portfolio/resume

## Need Help?

Check the full README.md for:
- Detailed explanations
- Deployment guides
- Cost optimization
- Advanced features

---

**You're all set! Start chatting! 🚀**
