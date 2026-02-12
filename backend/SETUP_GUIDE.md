# 🌿 Zen Citizen AI - Complete Setup Guide

Welcome to Zen Citizen AI! A government guidance assistant powered by AI and multi-source verification.

## 📁 Project Structure

```
Zencitizen-backend/          # Backend (Node.js + MongoDB)
├── server.js               # Main server
├── models/
│   └── Guide.js            # MongoDB schema
├── services/
│   ├── guidanceEngine.js   # Main orchestrator
│   ├── serviceRegistry.js  # Service definitions
│   ├── confidenceScorer.js # Confidence scoring
│   ├── chatgptSynthesis.js # AI synthesis
│   ├── mcpSources.js       # Reddit/YouTube
│   └── verifiedWebsites.js # Official sources
├── config/
│   └── services.js         # Service mappings
└── package.json

Zencitizen-frontend/         # Frontend (HTML/CSS/JS)
├── index.html              # Main page
├── css/
│   ├── styles.css          # Main styles
│   └── components.css      # Component styles
├── js/
│   └── main.js             # Functionality
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 14+ (for backend)
- npm (for backend)  
- MongoDB (local or Atlas connection)
- Python 3 (for frontend server)
- Modern browser (Chrome, Firefox, Safari, Edge)

### Step 1: Setup Backend

```bash
cd Zencitizen-backend

# Install dependencies
npm install

# Create .env file with:
# OPENAI_API_KEY=your_key_here
# MONGO_URI=your_mongodb_connection

# Start server
npm start
```

Backend runs on **http://localhost:8000**

### Step 2: Setup Frontend

```bash
cd Zencitizen-frontend

# Start simple HTTP server
python3 -m http.server 8888
```

Frontend accessible at **http://localhost:8888**

### Step 3: Test Integration

Visit http://localhost:8888 and try asking a question!

## 🔧 API Endpoints

### Chat Endpoint
```
POST /api/chat
{
  "question": "How do I apply for passport?",
  "state": "Maharashtra"  // Optional
}
```

### Add Guide (Admin)
```
POST /api/add-guide
{
  "title": "Passport Guide",
  "category": "passport",
  "overview": "...",
  "eligibility": "...",
  "documents": [],
  "steps": [],
  "fees": "...",
  "processingTime": "...",
  "officialLinks": [],
  "sourceUrl": "https://..."
}
```

### Fetch Raw Content
```
POST /api/fetch-raw
{ "url": "https://passportindia.gov.in/" }
```

### Structure Content
```
POST /api/structure-content
{
  "rawContent": "...",
  "category": "passport"
}
```

## 📊 Response Format

All chat responses follow this structure:

```json
{
  "source": "hybrid+verified_websites+community",
  "confidenceLevel": "High",
  "service": "Indian Passport",
  "state": "Maharashtra",
  "answer": "...",
  "steps": ["Step 1", "Step 2"],
  "requiredDocuments": ["Aadhaar", "Photo"],
  "fees": "₹1500",
  "processingTime": "7-14 days",
  "eligibility": "Indian citizens 18+",
  "officialLinks": ["https://..."],
  "externalSources": ["https://..."],
  "confidenceScore": 1.0,
  "sourcesUsed": ["hybrid", "verified_websites"],
  "synthesisAvailable": true,
  "lastVerified": "2026-02-12T09:54:43.498Z"
}
```

## 🎨 Frontend Features

### Landing Page
- Hero section with search
- Service stats
- Animated floating cards

### Services Section
- Browse all 7+ government services
- Quick service cards
- Category badges

### How It Works
- Visual workflow (4 steps)
- Information sources
- Multi-verification explanation

### Chat Interface
- Real-time messaging
- Quick service buttons
- Recent search history
- Loading indicators

### Results Modal
- Comprehensive guidance
- Source tracking
- Confidence scoring
- AI synthesis details

## 💡 Key Features

### Multi-Source Verification

1. **Internal Database** (Database MongoDB)
   - Pre-added guides
   - Highest confidence

2. **Official Government Sites** (gov.in domains)
   - Real-time content
   - High confidence

3. **Verified Websites**
   - Trusted private organizations
   - Medium-high confidence

4. **Community Sources**
   - Reddit (India, indianlaw, IndiaCare subreddits)
   - YouTube discussions
   - Medium confidence

5. **AI Synthesis** (ChatGPT)
   - Fact verification
   - Consensus identification
   - Conflict flagging

### Confidence Scoring

- **High** (85-100%): Very reliable
- **Medium** (60-84%): Generally reliable
- **Low** (0-59%): Use with caution

## 🛠️ Configuration

### Backend Environment (.env)

```env
# OpenAI API
OPENAI_API_KEY=sk-proj-xxxxx

# MongoDB
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/?appName=ClusterName
```

### Frontend API URL

Edit `js/main.js`:
```javascript
const API_BASE = "http://localhost:8000";
```

## 📈 Database Schema

### Guide Collection

```javascript
{
  _id: ObjectId,
  title: String,
  category: String (lowercase, unique),
  overview: String,
  eligibility: String,
  documents: [String],
  steps: [String],
  fees: String,
  processingTime: String,
  officialLinks: [String],
  sourceUrl: String (required),
  lastUpdated: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

### Test Backend

```bash
# Test chat endpoint
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question":"How do I apply for passport?"}'

# Add test guide
curl -X POST http://localhost:8000/api/add-guide \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Guide",
    "category": "passport",
    "overview": "Test overview",
    "sourceUrl": "https://test.gov.in/"
  }'

# View all guides
curl http://localhost:8000/debug-guides
```

### Test Frontend

1. Open http://localhost:8888
2. Try searching for different services
3. Check browser console for errors
4. Test with different screen sizes

## 🐛 Troubleshooting

### Backend Won't Start

```bash
# Check port 8000 is free
lsof -i :8000

# Kill process if needed
kill -9 <PID>

# Verify environment variables
echo $OPENAI_API_KEY
```

### MongoDB Connection Error

```bash
# Check MongoDB connection string
# Verify username/password are correct
# Ensure IP whitelist includes your machine
```

### Frontend Can't Connect to Backend

1. Check both servers are running
2. Verify API_BASE URL matches your backend
3. Check CORS is enabled (it is by default)
4. Check browser console for errors

### ChatGPT Synthesis Not Working

- Verify OPENAI_API_KEY is valid
- Check API usage quota
- Test with direct Python/Node call

## 📱 Supported Browsers

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🚦 Port Reference

- **8000**: Backend API
- **8888**: Frontend HTTP server
- **27017**: MongoDB (if local)

## 📚 Services Included

1. **Passport** - Travel documents
2. **Voter ID (EPIC)** - Electoral card
3. **Driving License** - Vehicle license
4. **Aadhaar** - National ID
5. **PAN** - Tax ID
6. **Ration Card** - Food security
7. **Property Registration** - Land registry

## 🔐 Security

- No sensitive data stored in frontend
- API calls verified with source checking
- Government domain validation
- Community source confidence weighting
- Never exposes internal system details

## 📖 Documentation

- See `Zencitizen-frontend/README.md` for frontend docs
- See individual service files for detailed comments
- Check response JSON examples above

## 🚀 Deployment

### Frontend

Deploy to:
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront

### Backend

Deploy to:
- Heroku
- AWS EC2
- DigitalOcean
- Railway
- Render

Set environment variables on hosting platform.

## 💬 Support

For issues or features:
1. Check console for error messages
2. Test API endpoints with curl
3. Verify all dependencies installed
4. Check environment variables set

## 📝 License

All rights reserved - Zen Citizen AI

---

**Enjoy your government guidance journey with Zen Citizen! 🌿**
