import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import { format } from 'date-fns';
import './AdminDashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [roomForm, setRoomForm] = useState({
    name: '',
    location: '',
    capacity: '',
    type: '',
    description: ''
  });

  useEffect(() => {
    if (activeTab === 'rooms') {
      fetchRooms();
    } else {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchRooms = async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms`);
      setRooms(response.data);
    } catch (err) {
      console.error('Error fetching rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${API_URL}/bookings`);
      setBookings(response.data);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await axios.put(`${API_URL}/rooms/${editingRoom.id}`, roomForm);
      } else {
        await axios.post(`${API_URL}/rooms`, roomForm);
      }
      setShowRoomModal(false);
      setEditingRoom(null);
      setRoomForm({ name: '', location: '', capacity: '', type: '', description: '' });
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save room');
    }
  };

  const handleEditRoom = (room) => {
    setEditingRoom(room);
    setRoomForm({
      name: room.name,
      location: room.location,
      capacity: room.capacity,
      type: room.type,
      description: room.description || ''
    });
    setShowRoomModal(true);
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this room?')) {
      return;
    }
    try {
      await axios.delete(`${API_URL}/rooms/${roomId}`);
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete room');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`${API_URL}/bookings/${bookingId}`, { status });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update booking status');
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

  return (
    <>
      <Header />
      <div className="container">
        <h2>Admin Dashboard</h2>

        <div className="admin-tabs">
          <button
            className={activeTab === 'rooms' ? 'active' : ''}
            onClick={() => setActiveTab('rooms')}
          >
            Manage Rooms
          </button>
          <button
            className={activeTab === 'bookings' ? 'active' : ''}
            onClick={() => setActiveTab('bookings')}
          >
            Manage Bookings
          </button>
        </div>

        {activeTab === 'rooms' && (
          <div className="admin-section">
            <div className="section-header">
              <h3>Rooms</h3>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingRoom(null);
                  setRoomForm({ name: '', location: '', capacity: '', type: '', description: '' });
                  setShowRoomModal(true);
                }}
              >
                Add New Room
              </button>
            </div>

            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="grid">
                {rooms.map(room => (
                  <div key={room.id} className="card">
                    <h4>{room.name}</h4>
                    <p><strong>Location:</strong> {room.location}</p>
                    <p><strong>Type:</strong> {room.type}</p>
                    <p><strong>Capacity:</strong> {room.capacity}</p>
                    {room.description && <p><strong>Description:</strong> {room.description}</p>}
                    <div className="admin-actions">
                      <button
                        onClick={() => handleEditRoom(room)}
                        className="btn btn-secondary"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room.id)}
                        className="btn btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="admin-section">
            <h3>All Bookings</h3>
            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="bookings-list">
                {bookings.map(booking => (
                  <div key={booking.id} className="card booking-card">
                    <div className="booking-header">
                      <div>
                        <h4>{booking.room_name}</h4>
                        <p>Booked by: {booking.username} ({booking.email})</p>
                      </div>
                      <span className={getStatusBadgeClass(booking.status)}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="booking-details">
                      <p><strong>Location:</strong> {booking.location}</p>
                      <p><strong>Start Time:</strong> {format(new Date(booking.start_time), 'PPpp')}</p>
                      <p><strong>End Time:</strong> {format(new Date(booking.end_time), 'PPpp')}</p>
                    </div>
                    <div className="admin-actions">
                      {booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleUpdateBookingStatus(booking.id, 'approved')}
                            className="btn btn-success"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateBookingStatus(booking.id, 'rejected')}
                            className="btn btn-danger"
                          >
                            Reject
                          </button>
                        </>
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
        )}

        {showRoomModal && (
          <div className="modal-overlay" onClick={() => setShowRoomModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
                <button className="modal-close" onClick={() => setShowRoomModal(false)}>×</button>
              </div>
              <form onSubmit={handleRoomSubmit}>
                <div className="form-group">
                  <label>Room Name</label>
                  <input
                    type="text"
                    value={roomForm.name}
                    onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={roomForm.location}
                    onChange={(e) => setRoomForm({ ...roomForm, location: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Capacity</label>
                  <input
                    type="number"
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                    required
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <input
                    type="text"
                    value={roomForm.type}
                    onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={roomForm.description}
                    onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={() => setShowRoomModal(false)} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingRoom ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminDashboard;

