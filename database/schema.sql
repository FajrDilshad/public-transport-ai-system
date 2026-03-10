-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Routes table
CREATE TABLE IF NOT EXISTS routes (
  id SERIAL PRIMARY KEY,
  route_number VARCHAR(50) NOT NULL,
  route_name VARCHAR(255) NOT NULL,
  start_point VARCHAR(255) NOT NULL,
  end_point VARCHAR(255) NOT NULL,
  distance_km DECIMAL(10, 2),
  avg_duration_min INTEGER,
  safety_rating DECIMAL(3, 2) DEFAULT 4.0,
  women_safe_rating DECIMAL(3, 2) DEFAULT 4.0,
  is_monitored BOOLEAN DEFAULT false,
  fare_pkr DECIMAL(10, 2),
  crowd_level VARCHAR(20) DEFAULT 'medium',
  peak_hours VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id SERIAL PRIMARY KEY,
  vehicle_number VARCHAR(50) UNIQUE NOT NULL,
  route_id INTEGER REFERENCES routes(id),
  vehicle_type VARCHAR(50) NOT NULL,
  capacity INTEGER,
  current_lat DECIMAL(10, 8),
  current_lng DECIMAL(11, 8),
  status VARCHAR(50) DEFAULT 'active',
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Emergency alerts table
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  alert_type VARCHAR(100),
  description TEXT,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Carbon tracking table
CREATE TABLE IF NOT EXISTS carbon_tracking (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  route_id INTEGER REFERENCES routes(id),
  distance_km DECIMAL(10, 2),
  carbon_saved_kg DECIMAL(10, 3),
  transport_mode VARCHAR(50),
  trip_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chat history table
CREATE TABLE IF NOT EXISTS chat_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  message TEXT NOT NULL,
  response TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crowd tracking table
CREATE TABLE IF NOT EXISTS crowd_tracking (
  id SERIAL PRIMARY KEY,
  route_id INTEGER REFERENCES routes(id),
  vehicle_id INTEGER REFERENCES vehicles(id),
  crowd_level VARCHAR(20) NOT NULL,
  passenger_count INTEGER,
  capacity_percentage DECIMAL(5, 2),
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) UNIQUE,
  enable_women_safe_mode BOOLEAN DEFAULT false,
  preferred_language VARCHAR(10) DEFAULT 'en',
  notification_enabled BOOLEAN DEFAULT true,
  offline_routes TEXT,
  emergency_contact VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Demand heatmap data
CREATE TABLE IF NOT EXISTS demand_heatmap (
  id SERIAL PRIMARY KEY,
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  demand_count INTEGER DEFAULT 1,
  time_slot VARCHAR(20),
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Favorite routes
CREATE TABLE IF NOT EXISTS favorite_routes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  route_id INTEGER REFERENCES routes(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, route_id)
);

-- Travel history
CREATE TABLE IF NOT EXISTS travel_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  route_id INTEGER REFERENCES routes(id),
  start_location VARCHAR(255),
  end_location VARCHAR(255),
  travel_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fare_paid DECIMAL(10, 2)
);
