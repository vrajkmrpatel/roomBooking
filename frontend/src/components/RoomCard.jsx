import React from 'react';
import './RoomCard.css';

const RoomCard = ({ room, onBook }) => {
  return (
    <div className="room-card">
      <h3>{room.name}</h3>
      <div className="room-details">
        <p><strong>Location:</strong> {room.location}</p>
        <p><strong>Type:</strong> {room.type}</p>
        <p><strong>Capacity:</strong> {room.capacity} people</p>
        {room.description && (
          <p><strong>Description:</strong> {room.description}</p>
        )}
      </div>
      <button onClick={onBook} className="btn btn-primary">
        Book Room
      </button>
    </div>
  );
};

export default RoomCard;

