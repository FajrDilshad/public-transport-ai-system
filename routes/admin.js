import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

// Middleware to check admin access (simplified - enhance with proper auth)
const isAdmin = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  next();
};

// Dashboard statistics
router.get('/dashboard/stats', isAdmin, async (req, res) => {
  try {
    const stats = {};
    
    // Total users
    const users = await pool.query('SELECT COUNT(*) as count FROM users');
    stats.totalUsers = parseInt(users.rows[0].count);
    
    // Total routes
    const routes = await pool.query('SELECT COUNT(*) as count FROM routes');
    stats.totalRoutes = parseInt(routes.rows[0].count);
    
    // Active vehicles
    const vehicles = await pool.query("SELECT COUNT(*) as count FROM vehicles WHERE status = 'active'");
    stats.activeVehicles = parseInt(vehicles.rows[0].count);
    
    // Active alerts
    const alerts = await pool.query("SELECT COUNT(*) as count FROM emergency_alerts WHERE status = 'active'");
    stats.activeAlerts = parseInt(alerts.rows[0].count);
    
    // Today's trips
    const trips = await pool.query('SELECT COUNT(*) as count FROM travel_history WHERE DATE(travel_date) = CURRENT_DATE');
    stats.todayTrips = parseInt(trips.rows[0].count);
    
    // Total carbon saved
    const carbon = await pool.query('SELECT SUM(carbon_saved_kg) as total FROM carbon_tracking');
    stats.totalCarbonSaved = parseFloat(carbon.rows[0].total || 0).toFixed(2);
    
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all routes for management
router.get('/routes', isAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM routes ORDER BY route_number');
    res.json({ success: true, routes: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add new route
router.post('/routes', isAdmin, async (req, res) => {
  try {
    const { routeNumber, routeName, startPoint, endPoint, distanceKm, avgDuration, farePkr, safetyRating, womenSafeRating } = req.body;
    
    const result = await pool.query(
      'INSERT INTO routes (route_number, route_name, start_point, end_point, distance_km, avg_duration_min, fare_pkr, safety_rating, women_safe_rating) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [routeNumber, routeName, startPoint, endPoint, distanceKm, avgDuration, farePkr, safetyRating, womenSafeRating]
    );
    
    res.json({ success: true, route: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update route
router.put('/routes/:id', isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const fields = Object.keys(updates).map((key, i) => `${key} = $${i + 1}`).join(', ');
    const values = [...Object.values(updates), id];
    
    await pool.query(`UPDATE routes SET ${fields} WHERE id = $${values.length}`, values);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete route
router.delete('/routes/:id', isAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM routes WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all vehicles
router.get('/vehicles', isAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT v.*, r.route_number, r.route_name 
      FROM vehicles v 
      LEFT JOIN routes r ON v.route_id = r.id 
      ORDER BY v.vehicle_number
    `);
    res.json({ success: true, vehicles: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add vehicle
router.post('/vehicles', isAdmin, async (req, res) => {
  try {
    const { vehicleNumber, routeId, vehicleType, capacity } = req.body;
    
    const result = await pool.query(
      'INSERT INTO vehicles (vehicle_number, route_id, vehicle_type, capacity, current_lat, current_lng) VALUES ($1, $2, $3, $4, 24.8607, 67.0011) RETURNING *',
      [vehicleNumber, routeId, vehicleType, capacity]
    );
    
    res.json({ success: true, vehicle: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all emergency alerts
router.get('/alerts', isAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ea.*, u.username, u.email 
      FROM emergency_alerts ea 
      LEFT JOIN users u ON ea.user_id = u.id 
      ORDER BY ea.created_at DESC 
      LIMIT 50
    `);
    res.json({ success: true, alerts: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Broadcast notification
router.post('/broadcast', isAdmin, async (req, res) => {
  try {
    const { title, message, routeId } = req.body;
    
    // In production, this would use Firebase Cloud Messaging
    console.log('📢 Broadcasting:', { title, message, routeId });
    
    res.json({ success: true, message: 'Notification broadcasted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analytics - Route popularity
router.get('/analytics/routes', isAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        r.route_number,
        r.route_name,
        COUNT(th.id) as trip_count,
        AVG(r.safety_rating) as avg_safety,
        r.crowd_level
      FROM routes r
      LEFT JOIN travel_history th ON r.id = th.route_id
      GROUP BY r.id, r.route_number, r.route_name, r.safety_rating, r.crowd_level
      ORDER BY trip_count DESC
    `);
    
    res.json({ success: true, analytics: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
