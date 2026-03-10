import express from 'express';
import { query } from '../database/db.js';

const router = express.Router();

// Get all routes
router.get('/', async (req, res) => {
  try {
    const result = query('SELECT * FROM routes ORDER BY route_number');
    res.json({ success: true, routes: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get route by ID
router.get('/:id', async (req, res) => {
  try {
    const result = query('SELECT * FROM routes WHERE id = ?', [req.params.id]);
    res.json({ success: true, route: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Plan route with safety filter and women-safe mode
router.post('/plan', async (req, res) => {
  try {
    const { startPoint, endPoint, minSafetyRating = 3.5, womenSafeMode = false, preferCheapest = false, preferFastest = false } = req.body;
    
    let sql = `SELECT * FROM routes WHERE safety_rating >= ?`;
    const params = [minSafetyRating];
    
    // Women-safe mode filter
    if (womenSafeMode) {
      sql += ' AND women_safe_rating >= 4.5 AND is_monitored = 1';
      
      // Avoid late night routes
      const currentHour = new Date().getHours();
      if (currentHour >= 22 || currentHour <= 5) {
        sql += " AND crowd_level != 'high'";
      }
    }
    
    // Filter by start/end points
    if (startPoint && endPoint) {
      sql += ` AND (start_point LIKE ? OR end_point LIKE ?)`;
      params.push(`%${startPoint}%`, `%${endPoint}%`);
    }
    
    // Sorting preference
    if (preferCheapest) {
      sql += ' ORDER BY fare_pkr ASC';
    } else if (preferFastest) {
      sql += ' ORDER BY avg_duration_min ASC';
    } else {
      sql += ' ORDER BY safety_rating DESC, avg_duration_min ASC';
    }
    
    sql += ' LIMIT 5';
    
    const result = query(sql, params);
    
    res.json({ success: true, routes: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
