const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Mock Restaurant Database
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

app.post('/api/chat', (req, res) => {
    const { message, userContext } = req.body;

    let response = "";
    const lowerMsg = message.toLowerCase();

    // 1. Intelligent Keyword Search
    const searchTerms = lowerMsg.split(' ').filter(word => word.length > 2);
    let matchedRestaurants = restaurants.filter(site => {
        return searchTerms.some(term =>
            site.name.toLowerCase().includes(term) ||
            site.city.toLowerCase().includes(term) ||
            site.cuisine.toLowerCase().includes(term)
        );
    });

    // If no direct keyword match, try exact matching for city/cuisine
    if (matchedRestaurants.length === 0) {
        const cities = [...new Set(restaurants.map(r => r.city))];
        const foundCity = cities.find(city => lowerMsg.includes(city));
        const cuisines = [...new Set(restaurants.map(r => r.cuisine))];
        const foundCuisine = cuisines.find(cuisine => lowerMsg.includes(cuisine));

        if (foundCity || foundCuisine) {
            matchedRestaurants = restaurants.filter(r =>
                (foundCity ? r.city === foundCity : true) &&
                (foundCuisine ? r.cuisine === foundCuisine : true)
            );
        }
    }

    // 2. Response Logic
    if (lowerMsg.includes("הזמן") || lowerMsg.includes("book") || lowerMsg.includes("תור")) {
        if (!userContext || !userContext.loggedIn) {
            response = "כדי לבצע הזמנה, אנא התחברו למערכת (לחצו על כפתור ההתחברות למעלה).";
        } else {
            response = "נשמח לקבוע לכם תור! באיזה תאריך ובאיזו שעה תרצו להגיע? ואל תשכחו לציין את שם המסעדה.";
        }
    } else if (matchedRestaurants.length > 0) {
        const names = matchedRestaurants.slice(0, 4).map(r => r.name).join(", ");
        response = `מצאתי כמה מסעדות רלוונטיות עבורכם: ${names}. במי מהן תרצו להזמין מקום?`;
    } else if (lowerMsg.length < 5) {
        response = "היי! איך אוכל לעזור לכם היום? אני יכול למצוא לכם מסעדות ולהזמין תורים במהירות.";
    } else {
        response = "אשמח לעזור לכם למצוא משהו טעים. פשוט תכתבו לי איזה סוג אוכל אתם מחפשים או באיזו עיר.";
    }

    // Simulate AI delay
    setTimeout(() => {
        res.json({ reply: response });
    }, 600);
});

// Mock Booking Endpoint
app.post('/api/book', (req, res) => {
    const { restaurantId, date, time, partySize, user } = req.body;
    res.json({
        success: true,
        message: `תודה ${user.name}! ההזמנה שלך בוצעה בהצלחה.`
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Also accessible via your local IP address.`);
});
