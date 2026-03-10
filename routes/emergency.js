import express from 'express';
import { query } from '../database/db.js';

const router = express.Router();

// Create emergency alert
router.post('/alert', async (req, res) => {
  try {
    const { userId, lat, lng, alertType, description } = req.body;
    
    const result = query(
      'INSERT INTO emergency_alerts (user_id, location_lat, location_lng, alert_type, description) VALUES (?, ?, ?, ?, ?)',
      [userId, lat, lng, alertType, description]
    );
    
    const alert = query('SELECT * FROM emergency_alerts WHERE id = ?', [result.rows[0].id]);
    
    console.log('🚨 EMERGENCY ALERT:', alert.rows[0]);
    
    res.json({ success: true, alert: alert.rows[0], message: 'Emergency services notified' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user's alerts
router.get('/alerts/:userId', async (req, res) => {
  try {
    const result = query(
      'SELECT * FROM emergency_alerts WHERE user_id = ? ORDER BY created_at DESC',
      [req.params.userId]
    );
    res.json({ success: true, alerts: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update alert status
router.put('/alerts/:id', async (req, res) => {
  try {
    const { status } = req.body;
    query('UPDATE emergency_alerts SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
