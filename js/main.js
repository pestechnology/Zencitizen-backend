// ============================================
// ZEN CITIZEN AI - MAIN JAVASCRIPT
// ============================================

const API_BASE = "http://localhost:8000";
let recentSearches = JSON.parse(localStorage.getItem("recentSearches")) || [];

// Services data
const services = [
    {
        slug: "passport",
        name: "Indian Passport",
        aliases: ["passport", "ppt", "travel"],
        category: "travel",
        icon: "fa-passport",
        description: "Apply for and manage your Indian passport"
    },
    {
        slug: "voter_id",
        name: "Voter ID (EPIC)",
        aliases: ["voter", "epic"],
        category: "identity",
        icon: "fa-id-card",
        description: "Register and apply for voter ID"
    },
    {
        slug: "driving_license",
        name: "Driving License",
        aliases: ["driving", "license", "dl"],
        category: "transport",
        icon: "fa-car",
        description: "Driving license application and renewal"
    },
    {
        slug: "aadhaar",
        name: "Aadhaar Card",
        aliases: ["aadhaar", "uid"],
        category: "identity",
        icon: "fa-fingerprint",
        description: "Apply for and update your Aadhaar"
    },
    {
        slug: "pan",
        name: "PAN Card",
        aliases: ["pan", "tax"],
        category: "tax",
        icon: "fa-receipt",
        description: "PAN card application and updates"
    },
    {
        slug: "ration_card",
        name: "Ration Card",
        aliases: ["ration", "food"],
        category: "welfare",
        icon: "fa-bowl-food",
        description: "Food security and ration card"
    },
    {
        slug: "property_registration",
        name: "Property Registration",
        aliases: ["property", "land"],
        category: "legal",
        icon: "fa-house",
        description: "Property registration and ownership"
    }
];

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
    loadServices();
    loadQuickServices();
    loadRecentSearches();
    setupNavigation();
});

// ============================================
// SERVICES LOADING
// ============================================

function loadServices() {
    const grid = document.getElementById("servicesGrid");
    
    services.forEach(service => {
        const card = document.createElement("div");
        card.className = "service-card";
        card.innerHTML = `
            <i class="fas ${service.icon} service-icon"></i>
            <h3 class="service-name">${service.name}</h3>
            <p class="service-desc">${service.description}</p>
            <span class="service-badge">${service.category}</span>
        `;
        card.addEventListener("click", () => {
            document.getElementById("chatInput").value = `Tell me about ${service.name}`;
            document.getElementById("chatInput").focus();
            smoothScroll("chat");
        });
        grid.appendChild(card);
    });
}

function loadQuickServices() {
    const container = document.getElementById("quickServices");
    if (!container) return;
    
    services.slice(0, 4).forEach(service => {
        const btn = document.createElement("button");
        btn.className = "quick-service-btn";
        btn.innerHTML = `<i class="fas ${service.icon}"></i> ${service.name}`;
        btn.addEventListener("click", () => {
            document.getElementById("chatInput").value = `How to apply for ${service.name}?`;
            sendQuestion();
        });
        container.appendChild(btn);
    });
}

function loadRecentSearches() {
    const container = document.getElementById("recentSearches");
    if (!container) return;
    
    if (recentSearches.length === 0) {
        container.innerHTML = '<p style="color: #999; font-size: 0.9rem;">Your searches will appear here</p>';
        return;
    }
    
    container.innerHTML = "";
    recentSearches.slice(0, 5).forEach(search => {
        const item = document.createElement("button");
        item.className = "recent-search-item";
        item.textContent = search;
        item.addEventListener("click", () => {
            document.getElementById("chatInput").value = search;
            sendQuestion();
        });
        container.appendChild(item);
    });
}

// ============================================
// NAVIGATION
// ============================================

function setupNavigation() {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const target = link.getAttribute("href");
            
            document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");
        });
    });
}

function smoothScroll(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: "smooth" });
    }
}

// ============================================
// CHAT FUNCTIONALITY
// ============================================

function sendQuestion() {
    const input = document.getElementById("chatInput");
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add to recent searches
    if (!recentSearches.includes(message)) {
        recentSearches.unshift(message);
        if (recentSearches.length > 10) recentSearches.pop();
        localStorage.setItem("recentSearches", JSON.stringify(recentSearches));
        loadRecentSearches();
    }
    
    // Display user message
    displayMessage(message, "user");
    input.value = "";
    
    // Show loading and fetch response
    showLoading();
    const timeoutId = setTimeout(() => {
        hideLoading();
        displayMessage("Request took too long. Please try asking something simpler (e.g., 'passport', 'voter id')", "ai");
    }, 25000); // 25 second hard timeout
    
    fetchAnswer(message, timeoutId);
}

function displayMessage(text, sender) {
    const container = document.getElementById("messagesContainer");
    
    // Remove system message if it exists
    const systemMsg = container.querySelector(".system-message");
    if (systemMsg) systemMsg.remove();
    
    const messageEl = document.createElement("div");
    messageEl.className = `message ${sender}`;
    
    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = text;
    
    messageEl.appendChild(bubble);
    container.appendChild(messageEl);
    
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

// ============================================
// API CALLS
// ============================================

async function fetchAnswer(question, timeoutId) {
    try {
        console.log("🔍 Fetching answer for:", question);
        
        const controller = new AbortController();
        
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question }),
            signal: controller.signal
        });
        
        clearTimeout(timeoutId); // Clear the hard timeout
        console.log("✅ Response received:", response.status);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("📊 Data received:", data);
        
        hideLoading();
        
        if (!data.answer) {
            displayMessage("No information found. Try another query.", "ai");
            return;
        }
        
        // Show full answer immediately
        displayMessage(data.answer, "ai");
        
        // Show modal with details
        setTimeout(() => showResults(data), 500);
        
    } catch (error) {
        clearTimeout(timeoutId);
        hideLoading();
        console.error("❌ Error:", error);
        
        if (error.name === "AbortError") {
            displayMessage("Request took too long. Try a simpler question like 'passport' or 'voter id'.", "ai");
        } else {
            displayMessage("Connection error. Please try again.", "ai");
        }
    }
}

// ============================================
// RESULTS DISPLAY
// ============================================

function showResults(data) {
    const modal = document.getElementById("resultsModal");
    const container = document.getElementById("resultsContainer");
    
    // Build results HTML
    let html = `
        <div class="result-header">
            <h2 class="result-title">${data.service || "Government Service"}</h2>
            <div class="result-meta">
                <div class="meta-item">
                    <strong>Source:</strong> ${formatSource(data.source || data.sourcesUsed?.join(", "))}
                </div>
                <div class="meta-item">
                    <span class="confidence-badge confidence-${data.confidenceLevel?.toLowerCase()}">
                        <span class="confidence-indicator"></span>
                        <strong>Confidence:</strong> ${data.confidenceLevel || "Unknown"}
                    </span>
                </div>
                ${data.state ? `<div class="meta-item"><strong>State:</strong> ${data.state}</div>` : ""}
            </div>
        </div>
    `;
    
    // Main answer
    if (data.answer) {
        html += `
            <div class="result-answer">
                <h3>Overview</h3>
                <p>${data.answer}</p>
            </div>
        `;
    }
    
    // Eligibility
    if (data.eligibility) {
        html += `
            <div class="result-section">
                <h4><i class="fas fa-check-circle"></i> Eligibility</h4>
                <p>${data.eligibility}</p>
            </div>
        `;
    }
    
    // Required Documents
    if (data.requiredDocuments && data.requiredDocuments.length > 0) {
        html += `
            <div class="result-section">
                <h4><i class="fas fa-file-alt"></i> Required Documents</h4>
                <ul>
                    ${data.requiredDocuments.map(doc => `<li>${doc}</li>`).join("")}
                </ul>
            </div>
        `;
    }
    
    // Steps
    if (data.steps && data.steps.length > 0) {
        html += `
            <div class="result-section">
                <h4><i class="fas fa-list-ol"></i> Steps</h4>
                <ul>
                    ${data.steps.map((step, i) => `<li>${i + 1}. ${step}</li>`).join("")}
                </ul>
            </div>
        `;
    }
    
    // Fees
    if (data.fees) {
        html += `
            <div class="result-section">
                <h4><i class="fas fa-rupee-sign"></i> Fees</h4>
                <p>${data.fees}</p>
            </div>
        `;
    }
    
    // Processing Time
    if (data.processingTime) {
        html += `
            <div class="result-section">
                <h4><i class="fas fa-clock"></i> Processing Time</h4>
                <p>${data.processingTime}</p>
            </div>
        `;
    }
    
    // Synthesis information (if AI synthesized multiple sources)
    if (data.synthesisAvailable && data.synthesis) {
        html += `
            <div class="result-section" style="background: #f9f9f9; padding: 1.5rem; border-radius: 12px; margin-top: 2rem;">
                <h4><i class="fas fa-brain"></i> AI-Verified Synthesis</h4>
                <p style="font-size: 0.9rem; color: #666; margin-bottom: 1rem;">Information synthesized from multiple verified sources</p>
                <pre style="background: #fff; padding: 1rem; border-radius: 8px; overflow-x: auto; font-size: 0.85rem;">${JSON.stringify(data.synthesis, null, 2)}</pre>
            </div>
        `;
    }
    
    // External Sources
    if (data.externalSources && data.externalSources.length > 0) {
        html += `
            <div class="sources-list">
                <h4><i class="fas fa-link"></i> Sources Used</h4>
                <ul>
                    ${data.externalSources.map(source => `
                        <li><a href="${source}" target="_blank" rel="noopener">${formatUrl(source)} <i class="fas fa-external-link-alt"></i></a></li>
                    `).join("")}
                </ul>
            </div>
        `;
    }
    
    // Metadata
    html += `
        <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid #eee; font-size: 0.85rem; color: #999;">
            <p>Confidence Score: ${(data.confidenceScore * 100).toFixed(0)}%</p>
            <p>Last Verified: ${new Date(data.lastVerified).toLocaleDateString()}</p>
            ${data.sourcesUsed ? `<p>Sources Used: ${data.sourcesUsed.join(", ")}</p>` : ""}
        </div>
    `;
    
    container.innerHTML = html;
    modal.classList.add("active");
}

function formatSource(source) {
    if (!source) return "Unknown";
    
    const sourceMap = {
        "internal": "Internal Database",
        "official": "Official Government Site",
        "official_enhanced": "Official Site + Verified",
        "verified": "Verified Sources",
        "verified_enhanced": "Verified + Community",
        "community": "Community Sources",
        "hybrid": "Internal + Official",
        "mcp": "MCP Sources"
    };
    
    return sourceMap[source] || source;
}

function formatUrl(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.hostname.replace("www.", "");
    } catch {
        return url;
    }
}

function closeResults() {
    document.getElementById("resultsModal").classList.remove("active");
}

// ============================================
// LOADING STATE
// ============================================

function showLoading() {
    const spinner = document.getElementById("loadingSpinner");
    if (spinner) {
        spinner.style.display = "flex";
        spinner.style.visibility = "visible";
        console.log("🔄 Loading started");
    }
}

function hideLoading() {
    const spinner = document.getElementById("loadingSpinner");
    if (spinner) {
        spinner.style.display = "none";
        spinner.style.visibility = "hidden";
        console.log("✅ Loading stopped");
    }
}

// ============================================
// HERO SEARCH
// ============================================

function searchFromHero() {
    const input = document.getElementById("heroSearchInput");
    const question = input.value.trim();
    
    if (question) {
        document.getElementById("chatInput").value = question;
        smoothScroll("chat");
        setTimeout(() => sendQuestion(), 500);
    }
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener("keydown", (e) => {
    // Ctrl+K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("chatInput").focus();
    }
    
    // Enter to send message
    if (e.key === "Enter" && e.target.id === "chatInput") {
        if (!e.shiftKey) {
            e.preventDefault();
            sendQuestion();
        }
    }
});

// ============================================
// MODAL CLOSE ON OUTSIDE CLICK
// ============================================

document.addEventListener("click", (e) => {
    const modal = document.getElementById("resultsModal");
    if (e.target === modal) {
        closeResults();
    }
});

// ============================================
// SMOOTH SCROLL FOR LINKS
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (href !== "#" && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});

// ============================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ============================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -100px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = "none";
            void entry.target.offsetWidth; // trigger reflow
            entry.target.style.animation = "";
        }
    });
}, observerOptions);

// Observe service cards
document.querySelectorAll(".service-card").forEach(card => {
    observer.observe(card);
});
