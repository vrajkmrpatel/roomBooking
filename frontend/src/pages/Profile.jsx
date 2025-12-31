import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Profile = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${API_URL}/bookings`);
      setBookings(response.data);
    } catch (err) {
      setError('Failed to fetch bookings');
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await axios.put(`${API_URL}/bookings/${bookingId}`, {
        status: 'cancelled'
      });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/bookings/${bookingId}`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete booking');
    }
  };

  const getStatusBadgeClass = (status) => {
    return `badge badge-${status}`;
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="loading">Loading bookings...</div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>My Bookings</h2>
        {error && <div className="alert alert-error">{error}</div>}

        {bookings.length === 0 ? (
          <div className="empty-state">You have no bookings yet.</div>
        ) : (
          <div className="bookings-list">
            {bookings.map(booking => (
              <div key={booking.id} className="card booking-card">
                <div className="booking-header">
                  <h3>{booking.room_name}</h3>
                  <span className={getStatusBadgeClass(booking.status)}>
                    {booking.status}
                  </span>
                </div>
                <div className="booking-details">
                  <p><strong>Location:</strong> {booking.location}</p>
                  <p><strong>Type:</strong> {booking.type}</p>
                  <p><strong>Capacity:</strong> {booking.capacity}</p>
                  <p><strong>Start Time:</strong> {format(new Date(booking.start_time), 'PPpp')}</p>
                  <p><strong>End Time:</strong> {format(new Date(booking.end_time), 'PPpp')}</p>
                </div>
                <div className="booking-actions">
                  {booking.status !== 'cancelled' && (
                    <button
                      onClick={() => handleCancelBooking(booking.id)}
                      className="btn btn-danger"
                    >
                      Cancel Booking
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteBooking(booking.id)}
                    className="btn btn-secondary"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Profile;

