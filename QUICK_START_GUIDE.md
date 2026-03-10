# 🚀 Quick Start Guide - Public Transport AI System

## ⚡ 5-Minute Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL
- Terminal/Command Prompt

---

## 📝 Step-by-Step Instructions

### 1️⃣ Install Dependencies (1 minute)
```bash
npm install
```

### 2️⃣ Setup Database (2 minutes)

**Windows (PowerShell):**
```powershell
# Start PostgreSQL service
# Then create database:
psql -U postgres
```

**In PostgreSQL prompt:**
```sql
CREATE DATABASE transport_db;
\c transport_db
\i database/schema.sql
\q
```

**Alternative - Quick Setup:**
```bash
# If you have psql in PATH:
psql -U postgres -c "CREATE DATABASE transport_db"
psql -U postgres -d transport_db -f database/schema.sql
```

### 3️⃣ Configure Environment (30 seconds)
```bash
# Copy example file
copy .env.example .env

# Edit .env file with your database credentials
# Example:
# DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/transport_db
```

### 4️⃣ Seed Sample Data (30 seconds)
```bash
npm run seed
```

**Expected Output:**
```
🌱 Seeding database...
✅ Database seeded successfully!
```

### 5️⃣ Start the Server (10 seconds)
```bash
npm start
```

**Expected Output:**
```
🚀 Server running on http://localhost:3000
📍 Public Transport AI System is live!
```

### 6️⃣ Open Your Browser
Navigate to: **http://localhost:3000**

---

## 🎯 First Login

Use the demo account:
- **Username:** `demo_user`
- **Password:** `demo123`

Or register a new account!

---

## 🗺️ Quick Feature Tour

### 1. Map View (Default)
- See 4+ vehicles on the map
- Click markers for vehicle details
- Click "🔄 Refresh" to update locations

### 2. Route Planning
- Enter: Start = "Saddar", End = "Airport"
- Enable "Women-Safe Mode" checkbox
- Click "Find Routes"
- See 6 Pakistan-specific routes with fares in PKR

### 3. NEXUS AI Chatbot
- Try: "Saddar se Airport kaise jaun?"
- Try: "What's the fare to Clifton?"
- Try: "Is this route safe for women?"
- Supports English and Urdu!

### 4. Carbon Tracker
- Click "Log New Trip"
- Enter distance (e.g., 10 km)
- See your CO2 savings!

### 5. Emergency SOS
- Select emergency type
- Click "Send SOS Alert"
- Your location is sent to authorities

### 6. Settings
- Enable Women-Safe Mode
- Add emergency contact
- Save routes for offline
- Choose language (English/Urdu)

### 7. Admin Dashboard
- View system statistics
- Manage vehicles and routes
- Monitor emergency alerts
- View analytics

---

## 🧪 Testing Features

### Test Women-Safe Mode:
1. Go to Routes tab
2. Check "🛡️ Women-Safe Mode"
3. Search: Saddar → Clifton
4. See only monitored, high-safety routes

### Test Crowd Levels:
1. Routes tab shows current crowd levels
2. 🟢 Low, 🟡 Medium, 🔴 High indicators
3. Routes display peak hours

### Test AI Chatbot (Urdu):
```
You: "Assalam o Alaikum"
NEXUS: "Walaikum Assalam! Main NEXUS hoon..."

You: "Saddar se kitna time lagega?"
NEXUS: [Provides timing information]
```

### Test Offline Mode:
1. Go to Settings
2. Click "Save Routes for Offline"
3. Routes saved to browser storage
4. Accessible without internet

---

## 🐛 Troubleshooting

### Database Connection Error?
```bash
# Check PostgreSQL is running
# Verify DATABASE_URL in .env
# Example: postgresql://postgres:password@localhost:5432/transport_db
```

### Port 3000 Already in Use?
```bash
# Change PORT in .env file
PORT=3001
```

### Seed Script Fails?
```bash
# Make sure database exists first
psql -U postgres -c "CREATE DATABASE transport_db"

# Then run schema
psql -U postgres -d transport_db -f database/schema.sql

# Then seed
npm run seed
```

### Map Not Loading?
- Check internet connection (uses OpenStreetMap)
- Wait a few seconds for tiles to load
- Try refreshing the page

---

## 📊 Sample Data Included

### Users:
- 1 demo user (demo_user / demo123)

### Routes (Pakistan-specific):
- 101 - Saddar Express (Saddar → Airport) - Rs. 50
- 202 - Clifton Line (Saddar → Clifton Beach) - Rs. 40
- 303 - University Route (Gulshan → NED University) - Rs. 30
- 404 - Industrial Zone (Korangi → SITE Area) - Rs. 45
- 505 - Defence Route (Saddar → Defence Phase 8) - Rs. 60
- 606 - Malir Express (Malir → Jinnah Terminal) - Rs. 55

### Vehicles:
- 4 buses/metros with live GPS coordinates
- Assigned to different routes
- Active status

---

## 🎓 For Academic Presentation

### Key Points to Highlight:

1. **All 10 Modules Implemented** ✅
   - User Management
   - GPS Tracking
   - Smart Route Planning
   - Notifications
   - AI Chatbot
   - Crowd Prediction
   - Admin Dashboard
   - Database Integration
   - SOS Emergency
   - Women-Safe Mode

2. **Pakistan-Specific Features** 🇵🇰
   - Urdu language support
   - PKR currency
   - Local routes (Saddar, Clifton, etc.)
   - Emergency numbers (15, 1122, 16)

3. **Innovative Features** 🌟
   - Women-Safe Route Mode
   - Crowd prediction
   - Carbon tracking
   - Offline mode
   - Smart heatmap
   - Bilingual AI chatbot

4. **Technology Stack** 💻
   - Node.js + Express
   - PostgreSQL
   - Leaflet.js maps
   - RESTful API
   - Real-time updates

---

## 📱 Demo Flow for Presentation

### 5-Minute Demo Script:

**Minute 1: Introduction**
- Show login screen
- Login with demo account
- Explain the problem being solved

**Minute 2: Real-time Tracking**
- Show map with live vehicles
- Click on vehicle markers
- Explain GPS integration

**Minute 3: Smart Route Planning**
- Enter Saddar → Airport
- Enable Women-Safe Mode
- Show route results with:
  - Safety ratings
  - Fares in PKR
  - Crowd levels
  - Peak hours

**Minute 4: AI & Safety Features**
- Chat with NEXUS in Urdu
- Show SOS emergency system
- Demonstrate crowd prediction

**Minute 5: Admin & Analytics**
- Show admin dashboard
- Display statistics
- Show carbon tracking
- Explain scalability

---

## 🔗 API Endpoints Reference

### Authentication:
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login
- POST `/api/auth/logout` - Logout
- GET `/api/auth/me` - Check session

### Routes:
- GET `/api/routes` - Get all routes
- POST `/api/routes/plan` - Plan route with filters

### Tracking:
- GET `/api/tracking/vehicles` - Get all vehicles

### Chatbot:
- POST `/api/chatbot/chat` - Send message

### Emergency:
- POST `/api/emergency/alert` - Create SOS alert

### Carbon:
- POST `/api/carbon/track` - Log trip
- GET `/api/carbon/stats/:userId` - Get stats

### Admin:
- GET `/api/admin/dashboard/stats` - Dashboard stats
- GET `/api/admin/vehicles` - Manage vehicles
- GET `/api/admin/alerts` - View alerts

### Crowd:
- GET `/api/crowd/current` - Current crowd levels
- GET `/api/crowd/predict/:routeId` - Predict crowd

### Preferences:
- GET `/api/preferences/:userId` - Get preferences
- PUT `/api/preferences/:userId` - Update preferences
- POST `/api/preferences/favorites` - Add favorite

---

## 💡 Tips for Success

1. **Test all features before presentation**
2. **Have backup demo account ready**
3. **Prepare sample queries for chatbot**
4. **Show both English and Urdu support**
5. **Highlight women-safe mode prominently**
6. **Demonstrate offline mode**
7. **Show admin dashboard capabilities**
8. **Explain scalability and future enhancements**

---

## 📞 Need Help?

Check these files:
- `README.md` - Detailed documentation
- `PROJECT_DOCUMENTATION.md` - Complete module breakdown
- `database/schema.sql` - Database structure
- `routes/` folder - API implementation

---

**You're all set! 🎉**

The system is production-ready with all 10 modules fully implemented, Pakistan-specific features, and innovative safety enhancements.

Good luck with your project! 🚀
