let currentUser = null;

const restaurants = [
    { id: 1, name: "הבית התאילנדי", cuisine: "תאילנדי", city: "תל אביב", rating: 4.8, available: true },
    { id: 2, name: "מחניודה", cuisine: "ישראלי מודרני", city: "ירושלים", rating: 4.9, available: false },
    { id: 3, name: "פופינה", cuisine: "צרפתי", city: "תל אביב", rating: 4.7, available: true },
    { id: 4, name: "טאיזו", cuisine: "אסייתי", city: "תל אביב", rating: 4.9, available: true },
    { id: 5, name: "משייה", cuisine: "ישראלי", city: "תל אביב", rating: 4.8, available: true },
    { id: 6, name: "רפאל", cuisine: "ים תיכוני", city: "תל אביב", rating: 4.6, available: true },
    { id: 7, name: "מנו וינו", cuisine: "איטלקי", city: "רמת גן", rating: 4.5, available: true },
    { id: 8, name: "המוציא", cuisine: "מרוקאי", city: "ירושלים", rating: 4.7, available: true },
    { id: 9, name: "סושי בר", cuisine: "יפני", city: "חיפה", rating: 4.4, available: true },
    { id: 10, name: "פסטה בסטה", cuisine: "איטלקי", city: "באר שבע", rating: 4.2, available: true },
    { id: 11, name: "המבורגר הדב", cuisine: "אמריקאי", city: "תל אביב", rating: 4.5, available: true },
    { id: 12, name: "פיצה פרסקה", cuisine: "איטלקי", city: "אשדוד", rating: 4.6, available: true }
];

async function sendMessage() {
    const userInput = document.getElementById('user-input');
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    userInput.value = '';

    const loadingId = 'loading-' + Date.now();
    addLoading(loadingId);

    try {
        // Try server first
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: text,
                userContext: { loggedIn: !!currentUser, userName: currentUser ? currentUser.name : null }
            })
        });

        if (!response.ok) throw new Error('Server not responding');
        const data = await response.json();
        removeLoading(loadingId);
        addMessage(data.reply, 'bot');
    } catch (error) {
        console.log('Falling back to local logic...');
        // Fallback for file:// or server issues
        setTimeout(() => {
            const reply = getLocalResponse(text);
            removeLoading(loadingId);
            addMessage(reply, 'bot');
        }, 1000);
    }
}

function getLocalResponse(message) {
    const lowerMsg = message.toLowerCase();
    const searchTerms = lowerMsg.split(' ').filter(word => word.length > 2);

    let matched = restaurants.filter(site => {
        return searchTerms.some(term =>
            site.name.toLowerCase().includes(term) ||
            site.city.toLowerCase().includes(term) ||
            site.cuisine.toLowerCase().includes(term)
        );
    });

    if (lowerMsg.includes("הזמן") || lowerMsg.includes("תור")) {
        return currentUser ? "בטח! לאיזו שעה ואיזו מסעדה?" : "בשביל להזמין תור צריך להתחבר קודם (למעלה בתפריט).";
    }

    if (matched.length > 0) {
        return `מצאתי כמה מסעדות בשבילך: ${matched.slice(0, 3).map(r => r.name).join(", ")}. איפה תרצי להזמין?`;
    }

    return "אני יכול לעזור לך למצוא מסעדות בערים שונות או לפי סוג אוכל. פשוט תכתבי לי מה את מחפשת!";
}

function addMessage(text, type) {
    const chatMessages = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type} glass animate-fade-in`;

    // Style adjustments for chat bubbles
    msgDiv.style.padding = '12px 18px';
    msgDiv.style.maxWidth = '80%';
    msgDiv.style.borderRadius = '15px';

    if (type === 'user') {
        msgDiv.style.alignSelf = 'flex-end';
        msgDiv.style.background = 'var(--primary)';
        msgDiv.style.color = '#000';
        msgDiv.style.borderBottomLeftRadius = '4px';
    } else {
        msgDiv.style.alignSelf = 'flex-start';
        msgDiv.style.borderBottomRightRadius = '4px';
    }

    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addLoading(id) {
    const chatMessages = document.getElementById('chat-messages');
    const loadDiv = document.createElement('div');
    loadDiv.id = id;
    loadDiv.className = 'message bot glass animate-fade-in';
    loadDiv.style.alignSelf = 'flex-start';
    loadDiv.style.padding = '12px 18px';
    loadDiv.innerHTML = '<span class="loading-dots">חושב...</span>';
    chatMessages.appendChild(loadDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeLoading(id) {
    const element = document.getElementById(id);
    if (element) element.remove();
}

// Handle Enter key
document.getElementById('user-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Auth Functions
function showLogin() {
    document.getElementById('login-modal').style.display = 'flex';
}

function hideLogin() {
    document.getElementById('login-modal').style.display = 'none';
}

function handleLogin() {
    const name = document.getElementById('login-name').value;
    const email = document.getElementById('login-email').value;

    if (!name || !email) {
        alert('אנא מלאו את כל הפרטים');
        return;
    }

    currentUser = { name, email };

    // Update UI
    document.getElementById('login-btn').style.display = 'none';
    const greeting = document.getElementById('user-greeting');
    greeting.textContent = `שלום, ${name}`;
    greeting.style.display = 'block';

    hideLogin();
    addMessage(`ברוכים הבאים, ${name}! עכשיו אפשר לבצע הזמנות ישירות דרך הצאט.`, 'bot');
}
