import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { usersAPI } from '../../services/api';
import './ProfilePage.css';

const DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics',
  'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology', 'Other'
];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'password'
  const [saving, setSaving] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [form, setForm] = useState({
    name:       user?.name || '',
    phone:      user?.phone || '',
    department: user?.department || '',
    year:       user?.year || '',
  });

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handlePassChange = e => {
    setPassForm({ ...passForm, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim())       newErrors.name = 'Name is required';
    if (!form.phone.trim())      newErrors.phone = 'Phone is required';
    else if (!/^[0-9]{10}$/.test(form.phone)) newErrors.phone = 'Enter valid 10-digit phone';
    if (!form.department)        newErrors.department = 'Department is required';
    if (!form.year)              newErrors.year = 'Year is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      const res = await usersAPI.updateProfile(form);
      const updated = res.data || res;
      updateUser(updated);
      toast.success('Profile updated successfully! ✅');
    } catch (err) {
      toast.error(err.message);
    }
    setSaving(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!passForm.currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!passForm.newPassword)     newErrors.newPassword = 'New password is required';
    else if (passForm.newPassword.length < 6) newErrors.newPassword = 'Min. 6 characters';
    if (passForm.newPassword !== passForm.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      await usersAPI.updateProfile({
        currentPassword: passForm.currentPassword,
        newPassword:     passForm.newPassword,
      });
      toast.success('Password changed successfully! ✅');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    }
    setSaving(false);
  };

  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="profile-container">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>

          <div className="profile-grid">
            {/* Left — Profile card */}
            <div className="profile-card">
              <div className="profile-avatar-lg">{user?.avatar || user?.name?.[0]}</div>
              <div className="profile-name">{user?.name}</div>
              <div className="profile-role">Student</div>
              <div className="profile-info-list">
                <div className="pil-row"><span>✉️</span><span>{user?.email}</span></div>
                <div className="pil-row"><span>🆔</span><span>{user?.rollNumber}</span></div>
                <div className="pil-row"><span>🏛️</span><span>{user?.department}</span></div>
                <div className="pil-row"><span>📚</span><span>{user?.year}</span></div>
                <div className="pil-row"><span>📱</span><span>{user?.phone}</span></div>
              </div>
            </div>

            {/* Right — Edit form */}
            <div className="profile-edit-card">
              {/* Tabs */}
              <div className="profile-tabs">
                <button
                  className={`profile-tab ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => setActiveTab('profile')}
                >
                  👤 Edit Profile
                </button>
                <button
                  className={`profile-tab ${activeTab === 'password' ? 'active' : ''}`}
                  onClick={() => setActiveTab('password')}
                >
                  🔒 Change Password
                </button>
              </div>

              {/* Edit Profile Tab */}
              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="profile-form">
                  <h3>Personal Information</h3>
                  <p className="profile-note">
                    📌 Email and Roll Number cannot be changed.
                  </p>

                  <div className="pf-group">
                    <label>Full Name *</label>
                    <input type="text" name="name" value={form.name}
                      onChange={handleChange} placeholder="Your full name"
                      style={errors.name ? { borderColor: 'var(--danger)' } : {}} />
                    {errors.name && <span className="field-error">⚠ {errors.name}</span>}
                  </div>

                  <div className="pf-row">
                    <div className="pf-group">
                      <label>Email (Read-only)</label>
                      <input type="email" value={user?.email} disabled
                        style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
                    </div>
                    <div className="pf-group">
                      <label>Roll Number (Read-only)</label>
                      <input type="text" value={user?.rollNumber} disabled
                        style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
                    </div>
                  </div>

                  <div className="pf-group">
                    <label>Phone Number *</label>
                    <input type="tel" name="phone" value={form.phone}
                      onChange={handleChange} placeholder="10-digit mobile number"
                      style={errors.phone ? { borderColor: 'var(--danger)' } : {}} />
                    {errors.phone && <span className="field-error">⚠ {errors.phone}</span>}
                  </div>

                  <div className="pf-row">
                    <div className="pf-group">
                      <label>Department *</label>
                      <select name="department" value={form.department} onChange={handleChange}
                        style={errors.department ? { borderColor: 'var(--danger)' } : {}}>
                        <option value="">Select Department</option>
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                      {errors.department && <span className="field-error">⚠ {errors.department}</span>}
                    </div>
                    <div className="pf-group">
                      <label>Year *</label>
                      <select name="year" value={form.year} onChange={handleChange}
                        style={errors.year ? { borderColor: 'var(--danger)' } : {}}>
                        <option value="">Select Year</option>
                        {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                      {errors.year && <span className="field-error">⚠ {errors.year}</span>}
                    </div>
                  </div>

                  <button type="submit" className="btn-save-profile" disabled={saving}>
                    {saving ? <span className="btn-spinner" /> : '✓ Save Changes'}
                  </button>
                </form>
              )}

              {/* Change Password Tab */}
              {activeTab === 'password' && (
                <form onSubmit={handleChangePassword} className="profile-form">
                  <h3>Change Password</h3>
                  <p className="profile-note">
                    🔒 Choose a strong password with at least 6 characters.
                  </p>

                  <div className="pf-group">
                    <label>Current Password *</label>
                    <div className="pf-input-wrapper">
                      <input type={showPass ? 'text' : 'password'}
                        name="currentPassword" value={passForm.currentPassword}
                        onChange={handlePassChange} placeholder="Enter current password"
                        style={{ paddingRight: 42, ...(errors.currentPassword ? { borderColor: 'var(--danger)' } : {}) }} />
                      <button type="button" className="toggle-pass-btn"
                        onClick={() => setShowPass(!showPass)}>
                        {showPass ? '🙈' : '👁️'}
                      </button>
                    </div>
                    {errors.currentPassword && <span className="field-error">⚠ {errors.currentPassword}</span>}
                  </div>

                  <div className="pf-group">
                    <label>New Password *</label>
                    <div className="pf-input-wrapper">
                      <input type={showPass ? 'text' : 'password'}
                        name="newPassword" value={passForm.newPassword}
                        onChange={handlePassChange} placeholder="Min. 6 characters"
                        style={{ paddingRight: 42, ...(errors.newPassword ? { borderColor: 'var(--danger)' } : {}) }} />
                    </div>
                    {errors.newPassword && <span className="field-error">⚠ {errors.newPassword}</span>}
                  </div>

                  <div className="pf-group">
                    <label>Confirm New Password *</label>
                    <div className="pf-input-wrapper">
                      <input type={showPass ? 'text' : 'password'}
                        name="confirmPassword" value={passForm.confirmPassword}
                        onChange={handlePassChange} placeholder="Repeat new password"
                        style={errors.confirmPassword ? { borderColor: 'var(--danger)' } : {}} />
                    </div>
                    {errors.confirmPassword && <span className="field-error">⚠ {errors.confirmPassword}</span>}
                  </div>

                  <button type="submit" className="btn-save-profile" disabled={saving}>
                    {saving ? <span className="btn-spinner" /> : '🔒 Change Password'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
