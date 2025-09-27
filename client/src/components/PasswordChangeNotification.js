import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './PasswordChangeNotification.css';

const PasswordChangeNotification = ({ onPasswordChanged }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { updatePassword } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    const result = await updatePassword(formData.currentPassword, formData.newPassword);
    
    if (result.success) {
      onPasswordChanged();
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="password-change-overlay">
      <div className="password-change-notification">
        <div className="notification-header">
          <div className="warning-icon">⚠️</div>
          <h2>Password Change Required</h2>
          <p>You are using a temporary password set by the administrator. Please change it now for security.</p>
        </div>

        <div className="notification-content">
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit} className="password-form">
            <div className="form-group">
              <label>Current Password (Temporary)</label>
              <input
                type="password"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter your current temporary password"
                required
              />
            </div>
            
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="8-16 chars, 1 uppercase, 1 special character"
                minLength="8"
                maxLength="16"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your new password"
                required
              />
            </div>

            <div className="password-requirements">
              <h4>Password Requirements:</h4>
              <ul>
                <li>8-16 characters long</li>
                <li>At least one uppercase letter</li>
                <li>At least one special character (!@#$%^&*)</li>
              </ul>
            </div>
            
            <div className="form-actions">
              <button type="submit" disabled={loading} className="change-password-btn">
                <span className="btn-icon">🔐</span>
                <span className="btn-text">
                  {loading ? 'Changing Password...' : 'Change Password'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PasswordChangeNotification;