import React from 'react';
import { Link } from 'react-router-dom';
import './LoginSelectPage.css';

const LoginSelectPage = () => {
  return (
    <div className="select-page">

      {/* Top-left logo */}
      <div className="sel-top-logo">
        <span>🎟️</span> EventHub
      </div>

      {/* Center card */}
      <div className="select-inner">

        {/* Header */}
        <div className="sel-card-header">
          <div className="sel-card-logo">🎟️</div>
          <h2 className="sel-right-title">Welcome to EventHub</h2>
          <p className="sel-right-sub">Select your role to continue</p>
        </div>

        {/* Role cards */}
        <div className="sel-cards">
          <Link to="/student-login" className="sel-card sel-student-card">
            <div className="sel-card-icon-wrap student-icon-bg">🎓</div>
            <div className="sel-card-text">
              <div className="sel-card-title">Student Login</div>
              <div className="sel-card-desc">Browse events & book tickets</div>
            </div>
            <div className="sel-card-chevron">›</div>
          </Link>

          <Link to="/admin-login" className="sel-card sel-admin-card">
            <div className="sel-card-icon-wrap admin-icon-bg">🔐</div>
            <div className="sel-card-text">
              <div className="sel-card-title">Admin Login</div>
              <div className="sel-card-desc">Manage events & registrations</div>
            </div>
            <div className="sel-card-chevron">›</div>
          </Link>
        </div>

        <p className="sel-register">
          New student? <Link to="/register">Create an account →</Link>
        </p>
      </div>

    </div>
  );
};

export default LoginSelectPage;
