import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

const StudentLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const res  = await authAPI.login(form.email, form.password);
      const user = res.user || res.data?.user;
      if (user.role !== 'student') { toast.error('Invalid credentials.'); setLoading(false); return; }
      const result = await login(form.email, form.password);
      if (result.success) { toast.success(`Welcome back, ${result.user.name}!`); navigate('/dashboard'); }
      else toast.error(result.message);
    } catch (err) { toast.error(err.message || 'Invalid credentials.'); }
    setLoading(false);
  };

  return (
    <div className="login-fullpage student-bg">

      {/* Top-left logo */}
      <div className="login-top-logo">
        <span>🎟️</span> EventHub
      </div>

      {/* Center card */}
      <div className="login-card">
        <Link to="/login" className="back-link">← Back</Link>

        <div className="glass-badge student-badge">🎓 Student Access</div>
        <h2 className="glass-title">Student Sign In</h2>
        <p className="glass-sub">Enter your credentials to continue</p>

        <form onSubmit={handleSubmit} className="glass-form">
          <div className="glass-group">
            <label>Email Address</label>
            <input type="email" name="email" value={form.email}
              onChange={handleChange} placeholder="your@student.edu" required />
          </div>

          <div className="glass-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} name="password"
                value={form.password} onChange={handleChange}
                placeholder="Enter your password"
                style={{ paddingRight: 42 }} required />
              <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: -8 }}>
            <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
          </div>

          <button type="submit" className="glass-btn student-btn" disabled={loading}>
            {loading ? <span className="g-spinner" /> : 'Sign In →'}
          </button>
        </form>

        <p className="glass-switch" style={{ marginTop: 20 }}>
          No account? <Link to="/register">Register here</Link>
        </p>
        <p className="glass-switch" style={{ marginTop: 8 }}>
          Admin? <Link to="/admin-login">Admin Login</Link>
        </p>
      </div>
    </div>
  );
};

export default StudentLoginPage;
