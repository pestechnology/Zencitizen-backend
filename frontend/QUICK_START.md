<!-- Zen Citizen AI - Quick Reference Card -->

# 🌿 Zen Citizen AI - Quick Start

A modern AI-powered government guidance assistant with multi-source verification.

## 🎯 What It Does

- **Instant Guidance**: Ask about any Indian government service
- **Multi-Source Verification**: Checks databases, official sites, verified sources, community forums
- **AI-Powered Synthesis**: ChatGPT synthesizes and verifies information
- **Confidence Scoring**: Shows how reliable each answer is
- **Beautiful Interface**: Modern, professional design

## 📦 What You Get

### Backend (Node.js)
✅ Guidance engine with 6-step verification  
✅ Multi-source data fetching (5+ sources)  
✅ Confidence scoring system  
✅ ChatGPT synthesis & verification  
✅ MongoDB integration  
✅ REST API endpoints  

### Frontend (HTML/CSS/JS)
✅ Beautiful responsive design  
✅ Real-time chat interface  
✅ Service browser (7+ services)  
✅ Detailed results display  
✅ Search history  
✅ Source tracking  

## 🚀 Start in 5 Minutes

### Terminal 1: Start Backend
```bash
cd Zencitizen-backend
npm install
npm start
# Runs on http://localhost:8000
```

### Terminal 2: Start Frontend
```bash
cd Zencitizen-frontend
python3 -m http.server 8888
# Open http://localhost:8888
```

### Done! 🎉
- Visit http://localhost:8888
- Ask your first question
- See it gather data from 5+ sources
- Watch AI verify and synthesize the information

## 💬 Example Questions

Try asking:
- "How do I apply for a passport?"
- "What is needed for voter ID in Maharashtra?"
- "Driving license process"
- "How to apply for Aadhaar?"
- "PAN card eligibility"

## 🔍 How It Works (Simplified)

```
Your Question
     ↓
Service Identification
     ↓
Check Internal Database
     ↓
Fetch from Official Gov Sites
     ↓
Search Community (Reddit/YouTube)
     ↓
Check Verified Websites
     ↓
AI Synthesizes & Verifies
     ↓
Show Results with Confidence Score
```

## 📊 Data Sources

| Source | Confidence | Type |
|--------|-----------|------|
| Internal Database | 95% | Pre-added guides |
| Official Sites (.gov.in) | 85-90% | Government |
| Verified Websites | 75-85% | Trusted private |
| Community (Reddit) | 40-60% | User discussions |
| YouTube | 40-60% | Video content |
| ChatGPT Synthesis | Varies | AI-verified |

## 🎨 Frontend Features

### 1. Landing Page
- Search bar for quick questions
- Service statistics
- Eye-catching animations

### 2. Service Cards
- 7+ government services
- Quick access buttons
- Category badges

### 3. Chat Interface
- Real-time messaging
- Quick service shortcuts
- Recent search history
- Loading indicators

### 4. Results Modal
- Complete guidance information
- Source verification
- Confidence levels
- External links
- AI synthesis details

## 🔧 Available Services

1. **Passport** - Travel documents (passportindia.gov.in)
2. **Voter ID** - Electoral card (eci.gov.in)
3. **Driving License** - Vehicle license (parivahan.gov.in)
4. **Aadhaar** - National ID (uidai.gov.in)
5. **PAN Card** - Tax ID (nsdl.co.in)
6. **Ration Card** - Food security (pds.nic.in)
7. **Property Registration** - Land registry (state-specific)

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers

## ⚙️ Customization

### Add More Services
Edit `Zencitizen-frontend/js/main.js`:
```javascript
const services = [
    {
        slug: "new-service",
        name: "Service Name",
        aliases: ["alias1", "alias2"],
        icon: "fa-icon",
        description: "Description"
    }
];
```

### Add Internal Guides
Use `/api/add-guide` endpoint:
```bash
curl -X POST http://localhost:8000/api/add-guide \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Service Guide",
    "category": "service",
    "overview": "...",
    "sourceUrl": "https://..."
  }'
```

### Change Colors
Edit `Zencitizen-frontend/css/styles.css`:
```css
:root {
    --primary: #2ecc71;      /* Green */
    --secondary: #3498db;    /* Blue */
    --dark: #2c3e50;         /* Dark gray */
}
```

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check port 8000 is free
lsof -i :8000

# Check Node.js installed
node --version

# Check MongoDB connection
# Verify OPENAI_API_KEY env var
echo $OPENAI_API_KEY
```

### Frontend won't load
```bash
# Check port 8888 is free
lsof -i :8888

# Check Python installed
python3 --version

# Try different port
python3 -m http.server 7777
```

### Chat not working
1. Check backend is running on 8000
2. Open browser DevTools (F12)
3. Check Network tab for `/api/chat` calls
4. Check Console for error messages

## 📚 Documentation

- **[SETUP_GUIDE.md](../Zencitizen-backend/SETUP_GUIDE.md)** - Detailed setup
- **[README.md](./README.md)** - Frontend documentation
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture
- **[server.js](../Zencitizen-backend/server.js)** - Backend code
- **[js/main.js](./js/main.js)** - Frontend code

## 🌍 Deployment

### Frontend (Choose One)
```bash
# Netlify
netlify deploy --prod --dir=.

# Vercel
vercel

# GitHub Pages
git push origin main

# AWS S3
aws s3 sync . s3://bucket-name
```

### Backend (Choose One)
```bash
# Heroku
heroku create zen-citizen
git push heroku main

# Railway
railway up

# Render
render deploy

# AWS EC2
# DigitalOcean
# Custom VPS
```

## 🔐 Security Notes

- Frontend has NO sensitive data
- API keys stay on backend (in .env)
- MongoDB password protected
- All external sources verified
- No user data collection
- Community sources weighted lower

## 💡 Tips & Tricks

1. **Fast Search**: Type your question → Press Enter
2. **Keyboard Shortcut**: `Ctrl+K` to focus search (Mac: `Cmd+K`)
3. **Copy Link**: Hover over external sources, right-click copy
4. **Check Confidence**: Red/Yellow/Green indicator shows reliability
5. **Compare Sources**: Click external links to verify information

## 🎓 Learning Resources

Understanding the code:
- `serviceRegistry.js` - Service definitions
- `guidanceEngine.js` - Core logic (6 steps)
- `confidenceScorer.js` - Scoring algorithm
- `chatgptSynthesis.js` - AI synthesis
- `mcpSources.js` - Data fetching
- `main.js` - Frontend logic

## 📈 Performance

- Backend response: 5-15 seconds (includes synthesis)
- Frontend render: < 100ms
- Database queries: < 100ms
- API calls cached: 1 hour
- Frontend bundle: ~50KB

## 🎯 Next Steps

1. ✅ Start both servers
2. ✅ Visit http://localhost:8888
3. ✅ Ask your first question
4. ✅ Explore different services
5. ✅ Add your own guides
6. ✅ Customize colors/services
7. ✅ Deploy to production

## 🤝 Contributing

Ideas for improving Zen Citizen:
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Offline mode
- [ ] Service comparison
- [ ] Bookmarks/saved searches
- [ ] PDF export
- [ ] Voice search
- [ ] Real-time notifications

## 📞 Support

Issues? Check:
1. Browser console (F12)
2. Backend logs
3. Environment variables
4. API connectivity
5. MongoDB connection

## 📄 License

Zen Citizen AI - All rights reserved

---

🌿 **Welcome to the future of government guidance!**

Built with ❤️ using Node.js, Express, MongoDB, OpenAI, and modern web technologies.
