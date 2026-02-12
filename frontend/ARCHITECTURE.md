```
╔════════════════════════════════════════════════════════════════════════════╗
║                     ZEN CITIZEN AI - SYSTEM ARCHITECTURE                  ║
╚════════════════════════════════════════════════════════════════════════════╝

                          FRONTEND (Port 8888)
                          ════════════════════
                          
    ┌─────────────────────────────────────────┐
    │                                         │
    │    HTML5 / CSS3 / Vanilla JavaScript   │
    │                                         │
    │  ┌──────────────────────────────────┐  │
    │  │  🏠 Landing Page (Hero Section)  │  │
    │  └──────────────────────────────────┘  │
    │                  ↓                      │
    │  ┌──────────────────────────────────┐  │
    │  │  📋 Service Browser (7 Services) │  │
    │  └──────────────────────────────────┘  │
    │                  ↓                      │
    │  ┌──────────────────────────────────┐  │
    │  │  💬 Chat Interface with Results  │  │
    │  └──────────────────────────────────┘  │
    │                  ↓                      │
    │         HTTP Request (Port 8000)       │
    │                                         │
    └─────────────────────────────────────────┘
                          │
              ┌───────────────────────┐
              │  BACKEND API (Node.js)│
              │    Port 8000          │
              ├───────────────────────┤
              │  Express.js Server    │
              │  Middleware: CORS/JSON│
              └───────────────────────┘
                          │
        ┌───────────────────┬──────────────────┐
        │                   │                  │
        ▼                   ▼                  ▼
    
    [POST /api/chat]           [POST /api/add-guide]    [Other Endpoints]
           │                           │
           └───────────────────────────┴────────────────────┐
                                                             │
                          GUIDANCE ENGINE
                          ═════════════════════
                          
    ┌─────────────────────────────────────────────────────┐
    │  Step 1: Search Service Registry                    │
    │  ├─ Parse user query                               │
    │  ├─ Find matching service by aliases               │
    │  └─ Return service slug & confidence               │
    └─────────────────────────────────────────────────────┘
                          ↓
    ┌─────────────────────────────────────────────────────┐
    │  Step 2: Check Internal Knowledge Base              │
    │  ├─ MongoDB query by category (slug)               │
    │  ├─ Score guide completeness                       │
    │  └─ Return if confidence >= 0.9                    │
    └─────────────────────────────────────────────────────┘
                          ↓
    ┌─────────────────────────────────────────────────────┐
    │  Step 3: Fetch Official Government Sources          │
    │  ├─ Query serviceRegistry.officialUrl               │
    │  ├─ Scrape with Cheerio/Axios                      │
    │  ├─ Extract paragraphs & content                   │
    │  └─ Score official domain (.gov.in)                │
    └─────────────────────────────────────────────────────┘
                          ↓
    ┌─────────────────────────────────────────────────────┐
    │  Step 4: Search Community Sources (Parallel)        │
    │  ├─ Reddit: Search r/India, r/indianlaw, etc.     │
    │  ├─ YouTube: Video metadata & transcripts          │
    │  ├─ Score by upvotes, comments, views             │
    │  └─ Return top 5 results with relevance scores     │
    └─────────────────────────────────────────────────────┘
                          ↓
    ┌─────────────────────────────────────────────────────┐
    │  Step 5: Fetch Verified Website Sources (Parallel) │
    │  ├─ Query verified websites list by service       │
    │  ├─ Domain verification (.gov.in, .nic.in, etc)   │
    │  ├─ Scrape verified content                        │
    │  └─ Return structured data                         │
    └─────────────────────────────────────────────────────┘
                          ↓
    ┌─────────────────────────────────────────────────────┐
    │  Step 6: Synthesize with ChatGPT                    │
    │  ├─ Aggregate all sources                          │
    │  ├─ Identify consensus & conflicts                 │
    │  ├─ Extract key facts                              │
    │  ├─ Verify facts against sources                   │
    │  └─ Return synthesis with confidence scores        │
    └─────────────────────────────────────────────────────┘
                          │
                          ▼
                CONFIDENCE SCORING
                ═══════════════════
    
    ┌────────────────────────────────────────┐
    │  scoreInternalGuide()                  │
    │  Base: 0.7 → Max: 1.0                  │
    │  ├─ Field completeness (+0.05 each)    │
    │  ├─ Recency bonus (+0.02-0.05)         │
    │  └─ Verification status                │
    └────────────────────────────────────────┘
    
    ┌────────────────────────────────────────┐
    │  scoreOfficialSource()                 │
    │  Base: 0.85 → Max: 1.0                 │
    │  ├─ Domain verification (.gov.in +0.1)│
    │  ├─ Content completeness               │
    │  └─ Official authority boost           │
    └────────────────────────────────────────┘
    
    ┌────────────────────────────────────────┐
    │  scoreMCPSource()                      │
    │  Base: 0.4 → Max: 1.0                  │
    │  ├─ Upvotes & comments                 │
    │  ├─ View count                         │
    │  ├─ Source verification                │
    │  └─ Community feedback                 │
    └────────────────────────────────────────┘
    
                          │
                          ▼
                    RESPONSE BUILDER
                    ════════════════════
    
    ┌──────────────────────────────────────────┐
    │  buildEnhancedResponse()                 │
    │                                          │
    │  {                                       │
    │    "source": "hybrid+verified+community" │
    │    "confidenceLevel": "High",            │
    │    "service": "Indian Passport",         │
    │    "state": "Maharashtra",               │
    │    "answer": "...",                      │
    │    "steps": [...],                       │
    │    "requiredDocuments": [...],           │
    │    "fees": "₹1500",                      │
    │    "processingTime": "7-14 days",        │
    │    "eligibility": "...",                 │
    │    "officialLinks": [...],               │
    │    "externalSources": [...],             │
    │    "confidenceScore": 0.95,              │
    │    "sourcesUsed": ["hybrid", ...],       │
    │    "synthesisAvailable": true,           │
    │    "synthesis": {...},                   │
    │    "lastVerified": "2026-02-12T..."      │
    │  }                                       │
    └──────────────────────────────────────────┘
                          │
                          ▼
                    JSON Response
                    Back to Frontend


╔════════════════════════════════════════════════════════════════════════════╗
║                            DATA SOURCES                                    ║
╚════════════════════════════════════════════════════════════════════════════╝

┌──────────────────────┐    ┌──────────────────────┐    ┌──────────────────┐
│  MONGODB            │    │  OFFICIAL WEBSITES   │    │  COMMUNITY SOURCES
│  (Internal Database)│    │  (.gov.in domains)   │    │  (Reddit/YouTube)
│                      │    │                      │    │
│ ├─ Passport Guide    │    │ ├─ passportindia.gov │    │ ├─ r/India
│ ├─ Voter ID Guide    │    │ ├─ parivahan.gov.in  │    │ ├─ r/indianlaw
│ ├─ Driver License    │    │ ├─ eci.gov.in        │    │ ├─ r/IndiaCare
│ └─ ... (user added)  │    │ ├─ uidai.gov.in      │    │ ├─ YouTube videos
│                      │    │ └─ nsdl.co.in        │    │ └─ Video comments
│ Confidence: 0.95     │    │                      │    │
│ (Highest)            │    │ Confidence: 0.85-0.9 │    │ Confidence: 0.4-0.6
│                      │    │ (High)                │    │ (Medium-Low)
└──────────────────────┘    └──────────────────────┘    └──────────────────┘

┌────────────────────────────────┐    ┌──────────────────────┐
│  VERIFIED WEBSITES              │    │  OPENAI / CHATGPT
│  (Trusted Private Orgs)         │    │
│                                  │    │ • Fact verification
│ ├─ NSDL (PAN)                   │    │ • Consensus analysis
│ ├─ IndiaStack                   │    │ • Conflict resolution
│ ├─ Wikipedia                    │    │ • Synthesis generation
│ ├─ News organizations           │    │ • Confidence scoring
│ └─ Professional bodies          │    │
│                                  │    │ Confidence: Variable
│ Confidence: 0.75-0.85           │    │ (Based on sources)
│ (Medium-High)                   │    │
└────────────────────────────────┘    └──────────────────────┘


╔════════════════════════════════════════════════════════════════════════════╗
║                        REQUEST/RESPONSE FLOW                               ║
╚════════════════════════════════════════════════════════════════════════════╝

USER TYPES QUESTION IN FRONTEND
        ↓
[Enters: "How do I apply for passport?"]
        ↓
Frontend sends POST /api/chat
        ↓
Backend receives question
        ↓
Guidance Engine executes 6 steps (parallel where possible)
        ↓
Scores from all sources combined
        ↓
ChatGPT synthesizes if multiple sources
        ↓
Response formatted with all metadata
        ↓
JSON returned to frontend
        ↓
Frontend displays results in modal
        ↓
User reads guidance with source verification
        ↓
Can click external links for more info


╔════════════════════════════════════════════════════════════════════════════╗
║                       KEY TECHNOLOGIES                                    ║
╚════════════════════════════════════════════════════════════════════════════╝

BACKEND
├─ Node.js / Express.js
├─ MongoDB / Mongoose
├─ OpenAI API (GPT-4o-mini)
├─ Axios (HTTP client)
├─ Cheerio (HTML parsing)
└─ dotenv (Environment variables)

FRONTEND
├─ HTML5
├─ CSS3 (Grid, Flexbox)
├─ Vanilla JavaScript (ES6+)
├─ LocalStorage (Recent searches)
├─ Fetch API (HTTP requests)
└─ Font Awesome Icons

DEPLOYMENT READY
├─ Heroku / Railway (Backend)
├─ GitHub Pages / Netlify (Frontend)
├─ MongoDB Atlas (Database)
├─ Environment variable support
└─ Docker ready (optional)


╔════════════════════════════════════════════════════════════════════════════╗
║                       CONFIDENCE LEVELS EXPLAINED                          ║
╚════════════════════════════════════════════════════════════════════════════╝

HIGH (85-100%)
├─ Internal database guides
├─ Official government (.gov.in) sources
├─ Recently verified information
└─ Strong consensus from multiple sources

MEDIUM (60-84%)
├─ Verified private websites
├─ Official content + verified sites
├─ Moderately sourced information
└─ Some conflicting data but consensus reached

LOW (1-59%)
├─ Community-only sources
├─ Limited source verification
├─ Potential conflicting information
└─ Use with caution, verify directly

NEVER DISPLAYED
- Uncertain/unverified information
- Data with low confidence
- Hallucinated information
```
