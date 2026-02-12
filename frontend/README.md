# Zen Citizen AI - Frontend

A modern, professional web interface for the Zen Citizen AI government guidance assistant.

## Features

✨ **Modern Design**
- Clean, professional UI matching government portal standards
- Smooth animations and transitions
- Responsive design for all devices
- Accessibility-first approach

🎯 **Core Features**
- Search and browse government services
- Real-time chat interface with AI
- Multi-source verification display
- Confidence scoring visualization
- Recent search history (localStorage)
- Quick service shortcuts

🔗 **Backend Integration**
- Connected to Zen Citizen backend API
- Real-time response from multi-source guidance engine
- Displays synthesis confidence and source information
- Full results modal with detailed guidance

## Project Structure

```
zencitizen-frontend/
├── index.html          # Main HTML file
├── css/
│   ├── styles.css     # Main stylesheet
│   └── components.css # Component styles
├── js/
│   └── main.js        # Main JavaScript
├── README.md          # This file
└── assets/            # Images, icons (if needed)
```

## Setup Instructions

### 1. Static Server (Recommended)

The simplest way is to use Python's built-in server:

```bash
cd /Users/santu/Zencitizen-frontend

# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

Then open: http://localhost:3000

### 2. Using Node.js http-server

```bash
npm install -g http-server
cd /Users/santu/Zencitizen-frontend
http-server -p 3000
```

### 3. Using VS Code Live Server

1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

## Configuration

### Backend API

The frontend connects to the backend at `http://localhost:8000`.

To change the API endpoint, edit `js/main.js`:

```javascript
const API_BASE = "http://localhost:8000"; // Change this
```

## Usage

### Searching for Services

1. **Hero Search**: Use the search bar on the landing page
2. **Service Browse**: Click on service cards
3. **Quick Services**: Use sidebar quick service buttons
4. **Recent Searches**: Click previous searches

### Chat Interface

- Type your question about any government service
- Press Enter or click send button
- View detailed results in modal popup
- Results show sources, confidence, steps, fees, documents, etc.

### Keyboard Shortcuts

- `Ctrl+K` (Windows/Linux) or `Cmd+K` (Mac): Focus search
- `Enter`: Send message
- `Shift+Enter`: New line in chat

## Features Explained

### Confidence Levels

- **High** (✓): 85%-100% - Very reliable information
- **Medium** (◐): 60%-84% - Generally reliable
- **Low** (⚠): Below 60% - Use with caution

### Source Types

- **Internal**: Data from database (high confidence)
- **Official**: Government websites (high confidence)
- **Verified**: Trusted private sources (medium confidence)
- **Community**: Reddit/YouTube discussions (lower confidence)
- **Synthesis**: AI-verified synthesis (varies)

## Styling

The site uses a custom CSS framework with:

- CSS Variables for theming
- Flexbox and Grid layouts
- Mobile-first responsive design
- Smooth animations and transitions
- Accessibility features

### Color Scheme

- **Primary**: `#2ecc71` (Green) - Actions, highlights
- **Secondary**: `#3498db` (Blue) - Information
- **Dark**: `#2c3e50` - Text, backgrounds
- **Light**: `#ecf0f1` - Neutral backgrounds

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Single HTML file with external CSS/JS
- No build step required
- Lightweight (~50KB total assets)
- Optimized animations
- LocalStorage for offline search history

## Customization

### Adding Services

Edit the `services` array in `js/main.js`:

```javascript
const services = [
    {
        slug: "service-id",
        name: "Service Name",
        aliases: ["alias1", "alias2"],
        category: "category",
        icon: "fa-icon",
        description: "Description"
    },
    // ... more services
];
```

### Changing Colors

Edit CSS variables in `css/styles.css`:

```css
:root {
    --primary: #2ecc71;
    --secondary: #3498db;
    --dark: #2c3e50;
    /* ... more variables */
}
```

### Adding Dark Mode

Extend the CSS with dark mode variables and toggle in JavaScript.

## Troubleshooting

### API Connection Issues

1. Ensure backend is running: `npm start` in backend folder
2. Check API base URL in `js/main.js`
3. Check browser console for CORS errors
4. Verify firewall allows localhost:8000

### Styling Issues

1. Clear browser cache (Ctrl+Shift+Delete)
2. Check CSS files are loading (DevTools → Network)
3. Verify file paths are correct

### Chat Not Working

1. Check backend is responding to `/api/chat`
2. Test with curl: 
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question":"How do I get a passport?"}'
```

## Future Enhancements

- [ ] Multi-language support
- [ ] Dark mode
- [ ] Advanced filters (state-specific, fees range)
- [ ] Bookmarks/favorites
- [ ] Print/export results as PDF
- [ ] User feedback system
- [ ] Cached responses for offline use
- [ ] Service comparison tool
- [ ] Timeline feature for service updates
- [ ] Integration with government portals

## License

This project is part of Zen Citizen AI.

## Support

For issues or improvements, contact the development team.
