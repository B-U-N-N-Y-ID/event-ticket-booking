import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './RegisterPage.css';

const DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics',
  'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology', 'Other'
];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const StepIndicator = ({ current }) => (
  <div className="reg-steps">
    {['Fill Details', 'Verify Email', 'Done'].map((label, i) => (
      <div key={i} className={`reg-step ${current === i ? 'active' : current > i ? 'done' : ''}`}>
        <div className="reg-step-circle">{current > i ? '✓' : i + 1}</div>
        <div className="reg-step-label">{label}</div>
        {i < 2 && <div className="reg-step-line" />}
      </div>
    ))}
  </div>
);

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', rollNumber: '', department: '', year: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim())       newErrors.name = 'Required';
    if (!form.email.trim())      newErrors.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email';
    if (!form.phone.trim())      newErrors.phone = 'Required';
    else if (!/^[0-9]{10}$/.test(form.phone)) newErrors.phone = 'Enter 10-digit number';
    if (!form.rollNumber.trim()) newErrors.rollNumber = 'Required';
    if (!form.department)        newErrors.department = 'Required';
    if (!form.year)              newErrors.year = 'Required';
    if (!form.password)          newErrors.password = 'Required';
    else if (form.password.length < 6) newErrors.password = 'Min. 6 characters';
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setLoading(true);
    try {
      await authAPI.sendRegistrationOtp(form.email);
      toast.success(`OTP sent to ${form.email}`);
      setStep('otp');
      startResendCooldown();
    } catch (err) {
      if (err.message.toLowerCase().includes('email')) setErrors({ ...errors, email: err.message });
      toast.error(err.message);
    }
    setLoading(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) { setOtpError('Enter the 6-digit OTP'); return; }
    setLoading(true); setOtpError('');
    try {
      await authAPI.verifyRegistrationOtp(form.email, otp);
      const { confirmPassword, ...userData } = form;
      const result = await register(userData);
      if (result.success) {
        setStep('done');
        toast.success('Account created! Welcome 🎉');
        setTimeout(() => navigate('/dashboard'), 2000);
      } else toast.error(result.message);
    } catch (err) { setOtpError(err.message); toast.error(err.message); }
    setLoading(false);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    try {
      await authAPI.sendRegistrationOtp(form.email);
      toast.success('New OTP sent!');
      setOtp(''); setOtpError('');
      startResendCooldown();
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  const startResendCooldown = () => {
    setResendCooldown(30);
    const t = setInterval(() => setResendCooldown(p => { if (p <= 1) { clearInterval(t); return 0; } return p - 1; }), 1000);
  };

  const stepIndex = step === 'form' ? 0 : step === 'otp' ? 1 : 2;

  return (
    <div className="reg-page">
      <div className="reg-top-logo"><span>🎟️</span> EventHub</div>

      <div className="reg-card">
        <StepIndicator current={stepIndex} />

        {step === 'form' && (
          <>
            <h2 className="reg-title">Create Account</h2>
            <p className="reg-sub">Fill in your details to get started</p>
            <form onSubmit={handleSendOtp} className="reg-form" noValidate>
              <div className="reg-row">
                <div className="reg-group">
                  <label>Full Name *</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Your full name" style={errors.name ? { borderColor: '#ef4444' } : {}} />
                  {errors.name && <span className="reg-err">{errors.name}</span>}
                </div>
                <div className="reg-group">
                  <label>Roll Number *</label>
                  <input type="text" name="rollNumber" value={form.rollNumber} onChange={handleChange} placeholder="e.g. CS21001" style={errors.rollNumber ? { borderColor: '#ef4444' } : {}} />
                  {errors.rollNumber && <span className="reg-err">{errors.rollNumber}</span>}
                </div>
              </div>
              <div className="reg-group">
                <label>Email Address *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="your@student.edu" style={errors.email ? { borderColor: '#ef4444' } : {}} />
                {errors.email && <span className="reg-err">{errors.email}</span>}
              </div>
              <div className="reg-group">
                <label>Phone Number *</label>
                <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit mobile number" style={errors.phone ? { borderColor: '#ef4444' } : {}} />
                {errors.phone && <span className="reg-err">{errors.phone}</span>}
              </div>
              <div className="reg-row">
                <div className="reg-group">
                  <label>Department *</label>
                  <select name="department" value={form.department} onChange={handleChange} style={errors.department ? { borderColor: '#ef4444' } : {}}>
                    <option value="">Select</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <span className="reg-err">{errors.department}</span>}
                </div>
                <div className="reg-group">
                  <label>Year *</label>
                  <select name="year" value={form.year} onChange={handleChange} style={errors.year ? { borderColor: '#ef4444' } : {}}>
                    <option value="">Select</option>
                    {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  {errors.year && <span className="reg-err">{errors.year}</span>}
                </div>
              </div>
              <div className="reg-row">
                <div className="reg-group">
                  <label>Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" style={{ paddingRight: 42, ...(errors.password ? { borderColor: '#ef4444' } : {}) }} />
                    <button type="button" className="reg-eye" onClick={() => setShowPass(!showPass)}>{showPass ? '🙈' : '👁️'}</button>
                  </div>
                  {errors.password && <span className="reg-err">{errors.password}</span>}
                </div>
                <div className="reg-group">
                  <label>Confirm Password *</label>
                  <input type={showPass ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" style={errors.confirmPassword ? { borderColor: '#ef4444' } : {}} />
                  {errors.confirmPassword && <span className="reg-err">{errors.confirmPassword}</span>}
                </div>
              </div>
              <button type="submit" className="reg-btn" disabled={loading}>
                {loading ? <span className="reg-spinner" /> : 'Send OTP to Email →'}
              </button>
            </form>
            <p className="reg-switch">Already have an account? <Link to="/student-login">Sign in</Link></p>
          </>
        )}

        {step === 'otp' && (
          <>
            <h2 className="reg-title">Verify Email</h2>
            <p className="reg-sub">OTP sent to <strong>{form.email}</strong></p>
            <div className="reg-otp-info">
              <span>📧 {form.email}</span>
              <button type="button" onClick={() => setStep('form')} className="reg-change">Change</button>
            </div>
            <form onSubmit={handleVerifyOtp} className="reg-form">
              <div className="reg-group">
                <label>6-Digit OTP *</label>
                <input type="text" value={otp}
                  onChange={e => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setOtpError(''); }}
                  placeholder="Enter OTP" maxLength={6} autoFocus
                  style={{ fontSize: '1.5rem', letterSpacing: '10px', textAlign: 'center', fontWeight: 800, ...(otpError ? { borderColor: '#ef4444' } : {}) }} />
                {otpError && <span className="reg-err">{otpError}</span>}
              </div>
              <button type="submit" className="reg-btn" disabled={loading || otp.length !== 6}>
                {loading ? <span className="reg-spinner" /> : 'Verify & Create Account →'}
              </button>
            </form>
            <p className="reg-switch">
              Didn't receive OTP?{' '}
              {resendCooldown > 0
                ? <span style={{ color: '#94a3b8' }}>Resend in {resendCooldown}s</span>
                : <button type="button" className="reg-resend" onClick={handleResend}>Resend OTP</button>}
            </p>
          </>
        )}

        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 14 }}>🎉</div>
            <h2 style={{ color: '#10b981', fontWeight: 800, marginBottom: 8 }}>Account Created!</h2>
            <p style={{ color: '#94a3b8' }}>Redirecting to your dashboard...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
