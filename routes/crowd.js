import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

// Report crowd level
router.post('/report', async (req, res) => {
  try {
    const { routeId, vehicleId, crowdLevel, passengerCount, capacity } = req.body;
    const capacityPercentage = (passengerCount / capacity) * 100;
    
    await pool.query(
      'INSERT INTO crowd_tracking (route_id, vehicle_id, crowd_level, passenger_count, capacity_percentage) VALUES ($1, $2, $3, $4, $5)',
      [routeId, vehicleId, crowdLevel, passengerCount, capacityPercentage]
    );
    
    // Update route crowd level
    await pool.query('UPDATE routes SET crowd_level = $1 WHERE id = $2', [crowdLevel, routeId]);
    
    res.json({ success: true, message: 'Crowd level reported' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get crowd prediction for route
router.get('/predict/:routeId', async (req, res) => {
  try {
    const { routeId } = req.params;
    const currentHour = new Date().getHours();
    
    // Get historical data for this hour
    const result = await pool.query(`
      SELECT 
        AVG(capacity_percentage) as avg_capacity,
        COUNT(*) as data_points,
        MAX(capacity_percentage) as max_capacity
      FROM crowd_tracking 
      WHERE route_id = $1 
      AND EXTRACT(HOUR FROM recorded_at) = $2
      AND recorded_at > NOW() - INTERVAL '30 days'
    `, [routeId, currentHour]);
    
    const avgCapacity = parseFloat(result.rows[0].avg_capacity) || 50;
    let prediction = 'medium';
    
    if (avgCapacity < 40) prediction = 'low';
    else if (avgCapacity > 70) prediction = 'high';
    
    res.json({ 
      success: true, 
      prediction,
      avgCapacity: avgCapacity.toFixed(1),
      confidence: result.rows[0].data_points > 10 ? 'high' : 'low'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get current crowd levels for all routes
router.get('/current', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        r.id,
        r.route_number,
        r.route_name,
        r.crowd_level,
        ct.capacity_percentage,
        ct.recorded_at
      FROM routes r
      LEFT JOIN LATERAL (
        SELECT capacity_percentage, recorded_at
        FROM crowd_tracking
        WHERE route_id = r.id
        ORDER BY recorded_at DESC
        LIMIT 1
      ) ct ON true
      ORDER BY r.route_number
    `);
    
    res.json({ success: true, crowdData: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
