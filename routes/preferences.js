import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

// Get user preferences
router.get('/:userId', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM user_preferences WHERE user_id = $1', [req.params.userId]);
    
    if (result.rows.length === 0) {
      // Create default preferences
      const newPrefs = await pool.query(
        'INSERT INTO user_preferences (user_id) VALUES ($1) RETURNING *',
        [req.params.userId]
      );
      return res.json({ success: true, preferences: newPrefs.rows[0] });
    }
    
    res.json({ success: true, preferences: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update preferences
router.put('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { enableWomenSafeMode, preferredLanguage, notificationEnabled, emergencyContact, offlineRoutes } = req.body;
    
    const result = await pool.query(`
      INSERT INTO user_preferences (user_id, enable_women_safe_mode, preferred_language, notification_enabled, emergency_contact, offline_routes)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id) 
      DO UPDATE SET 
        enable_women_safe_mode = $2,
        preferred_language = $3,
        notification_enabled = $4,
        emergency_contact = $5,
        offline_routes = $6
      RETURNING *
    `, [userId, enableWomenSafeMode, preferredLanguage, notificationEnabled, emergencyContact, offlineRoutes]);
    
    res.json({ success: true, preferences: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add favorite route
router.post('/favorites', async (req, res) => {
  try {
    const { userId, routeId } = req.body;
    
    await pool.query(
      'INSERT INTO favorite_routes (user_id, route_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, routeId]
    );
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get favorite routes
router.get('/favorites/:userId', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.* 
      FROM favorite_routes fr
      JOIN routes r ON fr.route_id = r.id
      WHERE fr.user_id = $1
      ORDER BY fr.created_at DESC
    `, [req.params.userId]);
    
    res.json({ success: true, favorites: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Remove favorite
router.delete('/favorites/:userId/:routeId', async (req, res) => {
  try {
    await pool.query('DELETE FROM favorite_routes WHERE user_id = $1 AND route_id = $2', 
      [req.params.userId, req.params.routeId]);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Save offline routes
router.post('/offline/save', async (req, res) => {
  try {
    const { userId, routes } = req.body;
    
    await pool.query(
      'UPDATE user_preferences SET offline_routes = $1 WHERE user_id = $2',
      [JSON.stringify(routes), userId]
    );
    
    res.json({ success: true, message: 'Routes saved for offline access' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
