import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

// Record demand point
router.post('/record', async (req, res) => {
  try {
    const { lat, lng, timeSlot } = req.body;
    
    await pool.query(
      'INSERT INTO demand_heatmap (location_lat, location_lng, time_slot) VALUES ($1, $2, $3)',
      [lat, lng, timeSlot]
    );
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get heatmap data
router.get('/data', async (req, res) => {
  try {
    const { timeSlot, days = 7 } = req.query;
    
    let query = `
      SELECT 
        location_lat as lat,
        location_lng as lng,
        COUNT(*) as intensity
      FROM demand_heatmap
      WHERE date > CURRENT_DATE - INTERVAL '${days} days'
    `;
    
    const params = [];
    if (timeSlot) {
      query += ' AND time_slot = $1';
      params.push(timeSlot);
    }
    
    query += ' GROUP BY location_lat, location_lng ORDER BY intensity DESC LIMIT 100';
    
    const result = await pool.query(query, params);
    
    res.json({ success: true, heatmapData: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get peak demand areas
router.get('/peak-areas', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        location_lat as lat,
        location_lng as lng,
        time_slot,
        COUNT(*) as demand_count
      FROM demand_heatmap
      WHERE date > CURRENT_DATE - INTERVAL '7 days'
      GROUP BY location_lat, location_lng, time_slot
      HAVING COUNT(*) > 5
      ORDER BY demand_count DESC
      LIMIT 20
    `);
    
    res.json({ success: true, peakAreas: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
