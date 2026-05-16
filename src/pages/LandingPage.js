import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing">

      {/* Header */}
      <header className="landing-header">
        <div className="landing-header-inner">
          <div className="landing-logo">
            <span>🎟️</span> EventHub
          </div>
          <div className="landing-header-actions">
            <Link to="/login" className="btn-outline">Login</Link>
            <Link to="/register" className="btn-primary-sm">Register</Link>
          </div>
        </div>
      </header>

      {/* Hero — full screen */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🎓 Department Event Management System</div>
          <h1 className="hero-title">
            Book Your Spot at<br />
            <span className="gradient-text">Amazing Events</span>
          </h1>
          <p className="hero-subtitle">
            Discover technical fests, seminars, hackathons, workshops, and cultural events.
            Register in seconds and manage your tickets all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn-hero-primary">Get Started Free</Link>
            <Link to="/login" className="btn-hero-secondary">Sign In →</Link>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">15+</span>
              <span className="stat-label">Events</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">500+</span>
              <span className="stat-label">Seats</span>
            </div>
          </div>
        </div>

        {/* Floating event cards — right side */}
        <div className="hero-float-cards">
          <div className="hero-float-card hfc-1">
            <div className="hfc-icon hfc-icon-1">🚀</div>
            <div className="hfc-info">
              <div className="hfc-title">TechFest 2026</div>
            </div>
          </div>

          <div className="hero-float-card hfc-2">
            <div className="hfc-icon hfc-icon-2">💻</div>
            <div className="hfc-info">
              <div className="hfc-title">CodeSprint Hackathon</div>
            </div>
          </div>

          <div className="hero-float-card hfc-3">
            <div className="hfc-icon hfc-icon-3">🎤</div>
            <div className="hfc-info">
              <div className="hfc-title">AI & ML Seminar</div>
            </div>
          </div>

          <div className="hero-float-card hfc-4">
            <div className="hfc-icon hfc-icon-4">🎭</div>
            <div className="hfc-info">
              <div className="hfc-title">Cultural Night</div>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};

export default LandingPage;
