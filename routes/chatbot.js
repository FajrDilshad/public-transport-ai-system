import express from 'express';
import { query } from '../database/db.js';

const router = express.Router();

// NEXUS AI Chatbot
router.post('/chat', async (req, res) => {
  try {
    const { message, userId } = req.body;
    
    // Simple AI response logic (can be enhanced with actual AI API)
    let response = await generateAIResponse(message);
    
    // Save chat history
    if (userId) {
      query(
        'INSERT INTO chat_history (user_id, message, response) VALUES (?, ?, ?)',
        [userId, message, response]
      );
    }
    
    res.json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get chat history
router.get('/history/:userId', async (req, res) => {
  try {
    const result = query(
      'SELECT * FROM chat_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.params.userId]
    );
    res.json({ success: true, history: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

async function generateAIResponse(message) {
  const lowerMsg = message.toLowerCase();
  
  // Urdu/Pakistan greetings
  if (lowerMsg.includes('salam') || lowerMsg.includes('assalam')) {
    return 'Walaikum Assalam! Main NEXUS hoon, aapka AI transport assistant. Main aapki madad kar sakta hoon routes, timings, aur safety ke baare mein. Kya madad chahiye?';
  }
  
  // Route queries
  if (lowerMsg.includes('route') || lowerMsg.includes('bus') || lowerMsg.includes('saddar') || lowerMsg.includes('clifton')) {
    const routes = query('SELECT route_number, route_name, fare_pkr FROM routes LIMIT 3');
    return `Yeh hain kuch popular routes:\n${routes.rows.map(r => `🚌 ${r.route_number} (${r.route_name}) - Rs. ${r.fare_pkr}`).join('\n')}\n\nKonsa route chahiye?`;
  }
  
  // Fare queries
  if (lowerMsg.includes('fare') || lowerMsg.includes('price') || lowerMsg.includes('kitna') || lowerMsg.includes('qeemat')) {
    return 'Bus fares typically range from Rs. 30 to Rs. 60 depending on distance. Enter your route for exact fare. Metro fares start from Rs. 20.';
  }
  
  // Safety queries
  if (lowerMsg.includes('safe') || lowerMsg.includes('security') || lowerMsg.includes('women')) {
    return '🛡️ Safety is our top priority! All monitored routes have:\n✅ CCTV cameras\n✅ GPS tracking\n✅ Emergency SOS button\n✅ Women-safe mode available\n\nEnable Women-Safe Mode in settings for extra security.';
  }
  
  // Carbon tracking
  if (lowerMsg.includes('carbon') || lowerMsg.includes('environment') || lowerMsg.includes('pollution')) {
    return '🌱 Great question! Public transport reduces carbon emissions by 45% compared to private cars. Using bus instead of car for 10km saves approximately 0.7 kg CO2. Check your Carbon Tracker!';
  }
  
  // Schedule/timing queries
  if (lowerMsg.includes('schedule') || lowerMsg.includes('time') || lowerMsg.includes('kab') || lowerMsg.includes('timing')) {
    return '⏰ Peak hours: 7-10 AM and 5-8 PM\nBuses run every 10-15 minutes during peak hours and 20-30 minutes off-peak. Check the map for real-time locations!';
  }
  
  // Crowd queries
  if (lowerMsg.includes('crowd') || lowerMsg.includes('rush') || lowerMsg.includes('bheed')) {
    return '👥 Current crowd levels:\n🟢 Low: Routes 202, 505\n🟡 Medium: Routes 101, 606\n🔴 High: Routes 303, 404\n\nBest time to travel: 11 AM - 3 PM';
  }
  
  // Emergency
  if (lowerMsg.includes('emergency') || lowerMsg.includes('help') || lowerMsg.includes('sos')) {
    return '🚨 For emergencies:\n1. Press the SOS button in Emergency tab\n2. Your location will be sent to authorities\n3. Call 15 (Police) or 1122 (Rescue)\n\nStay safe!';
  }
  
  // Offline mode
  if (lowerMsg.includes('offline') || lowerMsg.includes('internet')) {
    return '📱 Offline Mode available! Save your favorite routes in Settings. You can view schedules and route info without internet. Real-time tracking requires connection.';
  }
  
  // Default response
  return 'Hello! Main NEXUS hoon, aapka AI transport assistant. 🚍\n\nMain madad kar sakta hoon:\n✅ Routes aur timings\n✅ Fare information\n✅ Safety tips\n✅ Crowd levels\n✅ Carbon tracking\n\nKya puchna chahte hain?';
}

export default router;
