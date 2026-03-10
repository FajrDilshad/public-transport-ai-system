import express from 'express';
import { query } from '../database/db.js';

const router = express.Router();

// Track carbon savings
router.post('/track', async (req, res) => {
  try {
    const { userId, routeId, distanceKm, transportMode } = req.body;
    
    // Calculate carbon saved (avg car emits 0.12 kg CO2 per km)
    const carEmission = distanceKm * 0.12;
    const publicTransportEmission = distanceKm * 0.05;
    const carbonSaved = carEmission - publicTransportEmission;
    
    const result = query(
      'INSERT INTO carbon_tracking (user_id, route_id, distance_km, carbon_saved_kg, transport_mode) VALUES (?, ?, ?, ?, ?)',
      [userId, routeId, distanceKm, carbonSaved, transportMode]
    );
    
    const tracking = query('SELECT * FROM carbon_tracking WHERE id = ?', [result.rows[0].id]);
    
    res.json({ success: true, tracking: tracking.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user's carbon stats
router.get('/stats/:userId', async (req, res) => {
  try {
    const result = query(`
      SELECT 
        COUNT(*) as total_trips,
        SUM(distance_km) as total_distance,
        SUM(carbon_saved_kg) as total_carbon_saved,
        AVG(carbon_saved_kg) as avg_carbon_per_trip
      FROM carbon_tracking 
      WHERE user_id = ?
    `, [req.params.userId]);
    
    res.json({ success: true, stats: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get monthly carbon data
router.get('/monthly/:userId', async (req, res) => {
  try {
    const result = query(`
      SELECT 
        strftime('%Y-%m', trip_date) as month,
        SUM(carbon_saved_kg) as carbon_saved
      FROM carbon_tracking 
      WHERE user_id = ? 
      GROUP BY month 
      ORDER BY month DESC 
      LIMIT 12
    `, [req.params.userId]);
    
    res.json({ success: true, monthlyData: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
