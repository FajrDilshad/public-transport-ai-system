import express from 'express';
import { query } from '../database/db.js';

const router = express.Router();

// Get all vehicles with real-time locations
router.get('/vehicles', async (req, res) => {
  try {
    const result = query(`
      SELECT v.*, r.route_number, r.route_name 
      FROM vehicles v 
      LEFT JOIN routes r ON v.route_id = r.id 
      WHERE v.status = 'active'
    `);
    res.json({ success: true, vehicles: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get vehicle by ID
router.get('/vehicles/:id', async (req, res) => {
  try {
    const result = query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
    res.json({ success: true, vehicle: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update vehicle location (simulated real-time)
router.put('/vehicles/:id/location', async (req, res) => {
  try {
    const { lat, lng } = req.body;
    query(
      'UPDATE vehicles SET current_lat = ?, current_lng = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?',
      [lat, lng, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
