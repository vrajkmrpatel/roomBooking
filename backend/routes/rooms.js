const express = require('express');
const pool = require('../database/connection');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all rooms (public, but can be filtered)
router.get('/', async (req, res) => {
  try {
    const { location, type, minCapacity, available } = req.query;
    
    let query = 'SELECT * FROM rooms WHERE 1=1';
    const params = [];
    let paramCount = 0;

    if (location) {
      paramCount++;
      query += ` AND location ILIKE $${paramCount}`;
      params.push(`%${location}%`);
    }

    if (type) {
      paramCount++;
      query += ` AND type = $${paramCount}`;
      params.push(type);
    }

    if (minCapacity) {
      paramCount++;
      query += ` AND capacity >= $${paramCount}`;
      params.push(parseInt(minCapacity));
    }

    query += ' ORDER BY name';

    const result = await pool.query(query, params);
    let rooms = result.rows;

    // If availability filter is requested, check bookings
    if (available === 'true' && req.query.startTime && req.query.endTime) {
      const startTime = req.query.startTime;
      const endTime = req.query.endTime;

      const roomsWithAvailability = await Promise.all(
        rooms.map(async (room) => {
          const bookingCheck = await pool.query(
            `SELECT id FROM bookings 
             WHERE room_id = $1 
             AND status IN ('pending', 'approved')
             AND (
               (start_time < $3 AND end_time > $2)
             )`,
            [room.id, startTime, endTime]
          );

          return {
            ...room,
            available: bookingCheck.rows.length === 0
          };
        })
      );

      rooms = roomsWithAvailability.filter(room => room.available);
    }

    res.json(rooms);
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single room by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM rooms WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new room (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, location, capacity, type, description } = req.body;

    if (!name || !location || !capacity || !type) {
      return res.status(400).json({ error: 'Name, location, capacity, and type are required' });
    }

    const result = await pool.query(
      'INSERT INTO rooms (name, location, capacity, type, description) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, location, capacity, type, description || null]
    );

    res.status(201).json({
      message: 'Room created successfully',
      room: result.rows[0]
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update room (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, capacity, type, description } = req.body;

    // Check if room exists
    const roomCheck = await pool.query('SELECT * FROM rooms WHERE id = $1', [id]);
    if (roomCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const result = await pool.query(
      `UPDATE rooms 
       SET name = COALESCE($1, name),
           location = COALESCE($2, location),
           capacity = COALESCE($3, capacity),
           type = COALESCE($4, type),
           description = COALESCE($5, description),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [name, location, capacity, type, description, id]
    );

    res.json({
      message: 'Room updated successfully',
      room: result.rows[0]
    });
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete room (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if room exists
    const roomCheck = await pool.query('SELECT * FROM rooms WHERE id = $1', [id]);
    if (roomCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    await pool.query('DELETE FROM rooms WHERE id = $1', [id]);

    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

