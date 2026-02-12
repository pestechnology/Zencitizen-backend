// ============================================
// ZEN CITIZEN - FRONTEND JAVASCRIPT
// ============================================

const BACKEND_URL = 'http://localhost:8000';

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadAllGuides();
    setupEventListeners();
    loadRecentSearches();
});

function setupEventListeners() {
    // Chat input
    const chatInput = document.getElementById('chatInput');
    const searchInput = document.getElementById('searchInput');
    
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const question = searchInput.value.trim();
    
    if (question) {
        sendQuestion(question);
        searchInput.value = '';
    }
}

function sendQuestion(question) {
    if (!question) return;
    
    saveToRecentSearches(question);
    fetchAnswer(question);
    
    // Scroll to chat section
    document.getElementById('chat').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// CHAT FUNCTIONALITY
// ============================================

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const question = chatInput.value.trim();
    
    if (question) {
        addMessageToChat('user', question);
        chatInput.value = '';
        sendQuestion(question);
    }
}

function addMessageToChat(role, content) {
    const chatMessages = document.getElementById('chatMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = content;
    
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ============================================
// API CALLS
// ============================================

function fetchAnswer(question) {
    showLoadingState();
    
    fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: question })
    })
    .then(response => response.json())
    .then(data => {
        hideLoadingState();
        if (data.answer) {
            addMessageToChat('assistant', data.answer);
            displayResults(data);
        } else {
            addMessageToChat('assistant', 'I could not find information about that. Please try another question.');
        }
    })
    .catch(error => {
        hideLoadingState();
        console.error('Error:', error);
        addMessageToChat('assistant', 'Sorry, there was an error fetching the answer. Please try again.');
    });
}

function displayResults(data) {
    const resultsSection = document.getElementById('results');
    const resultsDisplay = document.getElementById('resultsDisplay');
    
    let html = `
        <div class="result-item">
            <h3>Answer</h3>
            <p>${data.answer || 'No answer available'}</p>
    `;
    
    if (data.sources && data.sources.length > 0) {
        html += `
            <h3>Sources</h3>
            <ul>
                ${data.sources.map(source => `<li>${source}</li>`).join('')}
            </ul>
        `;
    }
    
    html += '</div>';
    
    resultsDisplay.innerHTML = html;
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function loadAllGuides() {
    fetch(`${BACKEND_URL}/debug-guides`)
        .then(response => response.json())
        .then(guides => {
            displayGuides(guides);
        })
        .catch(error => {
            console.error('Error loading guides:', error);
            document.getElementById('guidesGrid').innerHTML = 
                '<p class="loading">Could not load guides. Please make sure the backend is running.</p>';
        });
}

function displayGuides(guides) {
    const guidesGrid = document.getElementById('guidesGrid');
    
    if (!guides || guides.length === 0) {
        guidesGrid.innerHTML = '<p class="loading">No guides available yet.</p>';
        return;
    }
    
    let html = '';
    guides.forEach((guide, index) => {
        const title = guide.title || guide.subject || guide.name || `Guide ${index + 1}`;
        const description = guide.description || guide.content || guide.body || 'Click to learn more';
        const excerpt = description.substring(0, 120) + (description.length > 120 ? '...' : '');
        
        html += `
            <div class="guide-card" onclick="showGuideDetail('${title.replace(/'/g, "\\'")}')">
                <h3>${title}</h3>
                <p>${excerpt}</p>
            </div>
        `;
    });
    
    guidesGrid.innerHTML = html;
}

function showGuideDetail(title) {
    sendQuestion(`Tell me more about ${title}`);
}

// ============================================
// RECENT SEARCHES
// ============================================

function saveToRecentSearches(question) {
    let searches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    
    // Remove if already exists
    searches = searches.filter(s => s !== question);
    
    // Add to beginning
    searches.unshift(question);
    
    // Keep only last 5
    searches = searches.slice(0, 5);
    
    localStorage.setItem('recentSearches', JSON.stringify(searches));
    loadRecentSearches();
}

function loadRecentSearches() {
    const searches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    const recentSearchesContainer = document.querySelector('.recent-searches');
    
    if (recentSearchesContainer) {
        if (searches.length === 0) {
            recentSearchesContainer.innerHTML = '<p style="color: #999; font-size: 0.9rem;">Your searches will appear here</p>';
        } else {
            recentSearchesContainer.innerHTML = searches
                .map(search => `<button class="recent-search-btn" onclick="sendQuestion('${search.replace(/'/g, "\\'")}')" style="display: block; width: 100%; text-align: left; padding: 8px 0; background: none; border: none; color: #0066cc; cursor: pointer; font-size: 13px; text-decoration: none;">• ${search}</button>`)
                .join('');
        }
    }
}

// ============================================
// MODAL FUNCTIONS
// ============================================

function openVolunteerForm(e) {
    e.preventDefault();
    const modal = document.getElementById('volunteerModal');
    modal.style.display = 'flex';
}

function closeVolunteerForm() {
    document.getElementById('volunteerModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('volunteerModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// ============================================
// LOADING STATE
// ============================================

function showLoadingState() {
    const chatMessages = document.getElementById('chatMessages');
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message assistant';
    loadingDiv.id = 'loading-message';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting answer...';
    
    loadingDiv.appendChild(messageContent);
    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideLoadingState() {
    const loadingMessage = document.getElementById('loading-message');
    if (loadingMessage) {
        loadingMessage.remove();
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function closeResults() {
    document.getElementById('results').style.display = 'none';
}
