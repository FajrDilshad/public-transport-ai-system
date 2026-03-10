import db, { query } from './db.js';
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 10);
    
    try {
      query(`
        INSERT INTO users (username, email, password_hash)
        VALUES (?, ?, ?)
      `, ['demo_user', 'demo@transport.com', hashedPassword]);
    } catch (e) {
      console.log('Demo user already exists, skipping...');
    }

    // Insert sample routes (Pakistan-specific)
    const routes = [
      ['101', 'Saddar Express', 'Saddar', 'Airport', 25.5, 45, 4.5, 4.8, 1, 50, 'medium', '8-10 AM, 5-7 PM'],
      ['202', 'Clifton Line', 'Saddar', 'Clifton Beach', 18.3, 35, 4.8, 4.9, 1, 40, 'low', '9-11 AM'],
      ['303', 'University Route', 'Gulshan', 'NED University', 12.7, 25, 4.2, 4.6, 1, 30, 'high', '7-9 AM, 2-4 PM'],
      ['404', 'Industrial Zone', 'Korangi', 'SITE Area', 30.2, 50, 3.9, 3.5, 0, 45, 'high', '6-8 AM, 4-6 PM'],
      ['505', 'Defence Route', 'Saddar', 'Defence Phase 8', 22.0, 40, 4.7, 4.9, 1, 60, 'low', '8-10 AM'],
      ['606', 'Malir Express', 'Malir', 'Jinnah Terminal', 28.5, 55, 4.0, 4.2, 0, 55, 'medium', '7-9 AM, 5-7 PM']
    ];

    for (const route of routes) {
      try {
        query(`
          INSERT INTO routes (route_number, route_name, start_point, end_point, distance_km, avg_duration_min, safety_rating, women_safe_rating, is_monitored, fare_pkr, crowd_level, peak_hours)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, route);
      } catch (e) {
        // Route already exists, skip
      }
    }

    // Insert sample vehicles
    const vehicles = [
      ['BUS-101-A', 1, 'Bus', 50, 24.8607, 67.0011],
      ['BUS-202-A', 2, 'Bus', 45, 24.8138, 67.0611],
      ['BUS-303-A', 3, 'Bus', 50, 24.9056, 67.0822],
      ['METRO-505', 5, 'Metro', 200, 24.8607, 67.0011]
    ];

    for (const vehicle of vehicles) {
      try {
        query(`
          INSERT INTO vehicles (vehicle_number, route_id, vehicle_type, capacity, current_lat, current_lng)
          VALUES (?, ?, ?, ?, ?, ?)
        `, vehicle);
      } catch (e) {
        // Vehicle already exists, skip
      }
    }

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seed();
