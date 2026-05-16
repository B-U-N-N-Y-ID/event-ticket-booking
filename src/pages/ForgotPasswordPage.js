import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      toast.success('OTP sent! Check your inbox.');
      setStep('otp');
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (newPassword.length < 6) { toast.error('Min. 6 characters'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword(email, otp, newPassword);
      toast.success('Password reset! Please login.');
      navigate('/login');
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  return (
    <div className="fp-page">
      <div className="fp-top-logo"><span>🎟️</span> EventHub</div>

      <div className="fp-card">
        <div className="fp-icon">{step === 'email' ? '🔐' : '📧'}</div>
        <h2 className="fp-title">{step === 'email' ? 'Reset Password' : 'Verify OTP'}</h2>
        <p className="fp-sub">
          {step === 'email'
            ? 'Enter your registered email to receive an OTP'
            : `OTP sent to ${email}`}
        </p>

        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="fp-form">
            <div className="fp-group">
              <label>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com" required />
            </div>
            <button type="submit" className="fp-btn" disabled={loading}>
              {loading ? <span className="fp-spinner" /> : 'Send OTP →'}
            </button>
            <p className="fp-switch"><Link to="/login">← Back to Login</Link></p>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="fp-form">
            <div className="fp-otp-info">
              <span>📧 {email}</span>
              <button type="button" onClick={() => setStep('email')} className="fp-change">Change</button>
            </div>

            <div className="fp-group">
              <label>6-Digit OTP</label>
              <input type="text" value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter OTP" maxLength={6} autoFocus
                style={{ fontSize: '1.5rem', letterSpacing: '10px', textAlign: 'center', fontWeight: 800 }} />
            </div>

            <div className="fp-group">
              <label>New Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters" style={{ paddingRight: 42 }} required />
                <button type="button" className="fp-eye" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="fp-group">
              <label>Confirm New Password</label>
              <input type={showPass ? 'text' : 'password'} value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password" required />
            </div>

            <button type="submit" className="fp-btn" disabled={loading}>
              {loading ? <span className="fp-spinner" /> : 'Reset Password →'}
            </button>

            <p className="fp-switch">
              Didn't receive OTP?{' '}
              <button type="button" className="fp-resend" onClick={handleSendOtp}>Resend OTP</button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
