import React, { useState } from 'react';
import axios from 'axios';
import './Auth.css';

const PasswordReset = ({ onClose, onBack }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tempPassword, setTempPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/reset-password-request', { email });
      setTempPassword(response.data.tempPassword);
      setSuccess(true);
    } catch (error) {
      setError(error.response?.data?.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container">
        <div className="auth-background">
          <div className="floating-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
            <div className="shape shape-4"></div>
            <div className="shape shape-5"></div>
          </div>
        </div>
        
        <div className="auth-form-container">
          <div className="auth-form">
            <div className="form-header">
              <div className="logo-container">
                <div className="logo">🔑</div>
                <h1>Password Reset</h1>
              </div>
              <h2>Temporary Password Generated</h2>
              <p>Use this password to log in</p>
            </div>
            
            <div className="success-message">
              <h3>Your temporary password:</h3>
              <div className="temp-password">
                <code>{tempPassword}</code>
                <button 
                  onClick={() => navigator.clipboard.writeText(tempPassword)}
                  className="copy-btn"
                  title="Copy to clipboard"
                >
                  📋
                </button>
              </div>
              <p><strong>Important:</strong> Please change this password immediately after logging in.</p>
            </div>
            
            <div className="auth-footer">
              <button onClick={onBack} className="back-btn">
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
        </div>
      </div>
      
      <div className="auth-form-container">
        <div className="auth-form">
          <div className="form-header">
            <div className="logo-container">
              <div className="logo">🔑</div>
              <h1>Password Reset</h1>
            </div>
            <h2>Reset Store Owner Password</h2>
            <p>Enter your store owner email to get a temporary password</p>
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit} className="modern-form">
            <div className="form-row">
              <div className="form-group">
                <label>Store Owner Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your store owner email"
                  required
                />
                <div className="input-underline"></div>
              </div>
            </div>
            
            <button type="submit" disabled={loading} className="submit-btn">
              <span className="btn-text">
                {loading ? 'Generating Password...' : 'Get Temporary Password'}
              </span>
              <div className="btn-background"></div>
            </button>
          </form>
          
          <div className="auth-footer">
            <button onClick={onBack} className="back-link">
              ← Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PasswordReset;