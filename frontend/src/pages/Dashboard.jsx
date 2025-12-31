import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import RoomCard from '../components/RoomCard';
import BookingModal from '../components/BookingModal';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    type: '',
    minCapacity: '',
    available: false,
    startTime: '',
    endTime: ''
  });

  const fetchRooms = useCallback(async (currentFilters = null) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      const filtersToUse = currentFilters || filters;
      
      if (currentFilters) {
        if (filtersToUse.location) params.append('location', filtersToUse.location);
        if (filtersToUse.type) params.append('type', filtersToUse.type);
        if (filtersToUse.minCapacity) params.append('minCapacity', filtersToUse.minCapacity);
        if (filtersToUse.available && filtersToUse.startTime && filtersToUse.endTime) {
          params.append('available', 'true');
          params.append('startTime', filtersToUse.startTime);
          params.append('endTime', filtersToUse.endTime);
        }
      }

      const response = await axios.get(`${API_URL}/rooms?${params.toString()}`);
      setRooms(response.data);
      setFilteredRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const applyFilters = useCallback(() => {
    let filtered = [...rooms];

    if (filters.location) {
      filtered = filtered.filter(room =>
        room.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.type) {
      filtered = filtered.filter(room => room.type === filters.type);
    }

    if (filters.minCapacity) {
      filtered = filtered.filter(room => room.capacity >= parseInt(filters.minCapacity));
    }

    setFilteredRooms(filtered);
  }, [rooms, filters]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleBookRoom = (room) => {
    setSelectedRoom(room);
    setShowBookingModal(true);
  };

  const handleBookingSuccess = () => {
    setShowBookingModal(false);
    setSelectedRoom(null);
    // Optionally refresh rooms
  };

  const roomTypes = [...new Set(rooms.map(room => room.type))];
  const locations = [...new Set(rooms.map(room => room.location))];

  if (loading) {
    return (
      <>
        <Header />
        <div className="loading">Loading rooms...</div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Available Rooms</h2>

        <div className="filters">
          <h3>Filters</h3>
          <div className="filters-grid">
            <div className="form-group">
              <label>Location</label>
              <select
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
              >
                <option value="">All Locations</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Room Type</label>
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                {roomTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Min Capacity</label>
              <input
                type="number"
                name="minCapacity"
                value={filters.minCapacity}
                onChange={handleFilterChange}
                min="1"
              />
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="available"
                  checked={filters.available}
                  onChange={handleFilterChange}
                />
                Show only available
              </label>
            </div>

            {filters.available && (
              <>
                <div className="form-group">
                  <label>Start Time</label>
                  <input
                    type="datetime-local"
                    name="startTime"
                    value={filters.startTime}
                    onChange={handleFilterChange}
                  />
                </div>
                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="datetime-local"
                    name="endTime"
                    value={filters.endTime}
                    onChange={handleFilterChange}
                  />
                </div>
              </>
            )}
          </div>
          <button onClick={() => fetchRooms(filters)} className="btn btn-primary">
            Apply Filters
          </button>
        </div>

        {filteredRooms.length === 0 ? (
          <div className="empty-state">No rooms found matching your criteria.</div>
        ) : (
          <div className="grid">
            {filteredRooms.map(room => (
              <RoomCard
                key={room.id}
                room={room}
                onBook={() => handleBookRoom(room)}
              />
            ))}
          </div>
        )}

        {showBookingModal && selectedRoom && (
          <BookingModal
            room={selectedRoom}
            onClose={() => setShowBookingModal(false)}
            onSuccess={handleBookingSuccess}
          />
        )}
      </div>
    </>
  );
};

export default Dashboard;

