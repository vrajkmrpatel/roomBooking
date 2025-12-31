const express = require('express');
const pool = require('../database/connection');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  sendBookingConfirmation,
  sendBookingStatusUpdate,
  sendAdminNotification,
} = require('../services/emailService');

const router = express.Router();

// Get bookings
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query;
    let params;

    // Admin can see all bookings, users see only their own
    if (req.user.role === 'admin') {
      query = `
        SELECT b.*, 
               r.name as room_name, r.location, r.capacity, r.type,
               u.username, u.email
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        JOIN users u ON b.user_id = u.id
        ORDER BY b.start_time DESC
      `;
      params = [];
    } else {
      query = `
        SELECT b.*, 
               r.name as room_name, r.location, r.capacity, r.type
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        WHERE b.user_id = $1
        ORDER BY b.start_time DESC
      `;
      params = [req.user.id];
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create booking (Users only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { room_id, start_time, end_time } = req.body;

    if (!room_id || !start_time || !end_time) {
      return res.status(400).json({ error: 'Room ID, start time, and end time are required' });
    }

    // Validate time range
    const start = new Date(start_time);
    const end = new Date(end_time);

    if (end <= start) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    // Check if room exists
    const roomCheck = await pool.query('SELECT * FROM rooms WHERE id = $1', [room_id]);
    if (roomCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check for overlapping bookings
    const overlapCheck = await pool.query(
      `SELECT id FROM bookings 
       WHERE room_id = $1 
       AND status IN ('pending', 'approved')
       AND (
         (start_time < $3 AND end_time > $2)
       )`,
      [room_id, start_time, end_time]
    );

    if (overlapCheck.rows.length > 0) {
      return res.status(409).json({ error: 'Room is already booked for this time slot' });
    }

    const userResult = await pool.query(
      'SELECT id, username, email FROM users WHERE id = $1',
      [req.user.id]
    );

    const bookingUser = userResult.rows[0];

    // Create booking
    const result = await pool.query(
      'INSERT INTO bookings (room_id, user_id, start_time, end_time) VALUES ($1, $2, $3, $4) RETURNING *',
      [room_id, req.user.id, start_time, end_time]
    );

    // Get room details
    const roomResult = await pool.query('SELECT * FROM rooms WHERE id = $1', [room_id]);
    const room = roomResult.rows[0];
    const booking = {
      ...result.rows[0],
      room_name: room.name,
      location: room.location,
      capacity: room.capacity,
      type: room.type
    };

    await sendBookingConfirmation({
      user: bookingUser,
      room,
      booking: result.rows[0],
    });

    // Notify admins of new booking
    await sendAdminNotification({
      user: bookingUser,
      room,
      booking: result.rows[0],
    });

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update booking status (Admin) or cancel booking (User)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Check if booking exists
    const bookingCheck = await pool.query('SELECT * FROM bookings WHERE id = $1', [id]);
    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingCheck.rows[0];
    const [roomResult, userResult] = await Promise.all([
      pool.query('SELECT * FROM rooms WHERE id = $1', [booking.room_id]),
      pool.query('SELECT id, username, email FROM users WHERE id = $1', [booking.user_id]),
    ]);
    const room = roomResult.rows[0];
    const bookingUser = userResult.rows[0];

    // Admin can update status, users can only cancel their own bookings
    if (req.user.role === 'admin') {
      if (!status || !['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Valid status is required' });
      }

      const result = await pool.query(
        'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [status, id]
      );

      const updatedBooking = result.rows[0];

      res.json({
        message: 'Booking status updated successfully',
        booking: updatedBooking
      });

      await sendBookingStatusUpdate({
        user: bookingUser,
        room,
        booking: updatedBooking,
      });
    } else {
      // User can only cancel their own bookings
      if (booking.user_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only cancel your own bookings' });
      }

      const result = await pool.query(
        'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        ['cancelled', id]
      );

      const updatedBooking = result.rows[0];

      res.json({
        message: 'Booking cancelled successfully',
        booking: updatedBooking
      });

      await sendBookingStatusUpdate({
        user: bookingUser,
        room,
        booking: updatedBooking,
      });
    }
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete booking (Users can delete their own, Admins can delete any)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if booking exists
    const bookingCheck = await pool.query('SELECT * FROM bookings WHERE id = $1', [id]);
    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingCheck.rows[0];

    // Users can only delete their own bookings
    if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own bookings' });
    }

    await pool.query('DELETE FROM bookings WHERE id = $1', [id]);

    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

