import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import PasswordReset from './PasswordReset';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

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

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      const user = JSON.parse(localStorage.getItem('user'));
      switch (user.role) {
        case 'admin':
          navigate('/admin');
          break;
        case 'store_owner':
          navigate('/store-owner');
          break;
        default:
          navigate('/user');
      }
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  if (showPasswordReset) {
    return (
      <PasswordReset 
        onClose={() => setShowPasswordReset(false)}
        onBack={() => setShowPasswordReset(false)}
      />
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
              <div className="logo">⭐</div>
              <h1>StoreRate</h1>
            </div>
            <h2>Welcome Back</h2>
            <p>Sign in to your account</p>
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit} className="modern-form">
            <div className="form-row">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  required
                />
                <div className="input-underline"></div>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                <div className="input-underline"></div>
              </div>
            </div>
            
            <button type="submit" disabled={loading} className="submit-btn">
              <span className="btn-text">
                {loading ? 'Signing In...' : 'Sign In'}
              </span>
              <div className="btn-background"></div>
            </button>
          </form>
          
          <div className="demo-accounts">
            <h4>Demo Accounts</h4>
            <div className="demo-list">
              <div className="demo-item">
                <strong>Admin:</strong> admin@storerating.com / Admin123!
              </div>
            </div>
          </div>
          
          <div className="auth-footer">
            <p>
              Don't have an account? 
              <Link to="/register" className="auth-link">Create Account</Link>
            </p>
            <p>
              Store owner forgot password? 
              <button 
                onClick={() => setShowPasswordReset(true)}
                className="auth-link reset-link"
              >
                Reset Password
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;