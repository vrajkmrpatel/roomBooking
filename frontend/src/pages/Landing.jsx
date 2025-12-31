import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css';

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="landing">
      <div className="landing-hero">
        <h1>Room Booking System</h1>
        <p>Book meeting rooms and classrooms with ease</p>
        {user ? (
          <div className="landing-actions">
            <Link to="/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn-secondary">
                Admin Panel
              </Link>
            )}
          </div>
        ) : (
          <div className="landing-actions">
            <Link to="/login" className="btn btn-primary">
              Login
            </Link>
            <Link to="/signup" className="btn btn-secondary">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;

