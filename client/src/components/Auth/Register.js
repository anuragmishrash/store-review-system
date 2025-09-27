import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user'
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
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
    setErrors([]);

    const result = await register(formData);
    
    if (result.success) {
      const user = JSON.parse(localStorage.getItem('user'));
      switch (user.role) {
        case 'store_owner':
          navigate('/store-owner');
          break;
        default:
          navigate('/user');
      }
    } else {
      if (result.errors && result.errors.length > 0) {
        setErrors(result.errors);
      } else {
        setErrors([{ msg: result.message }]);
      }
    }
    
    setLoading(false);
  };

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
            <h2>Create Your Account</h2>
            <p>Join our community and start rating stores</p>
          </div>
          
          {errors.length > 0 && (
            <div className="error-message">
              {errors.map((error, index) => (
                <div key={index}>{error.msg}</div>
              ))}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="modern-form">
            <div className="role-selector">
              <div className="role-options">
                <div 
                  className={`role-option ${formData.role === 'user' ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, role: 'user'})}
                >
                  <div className="role-icon">👤</div>
                  <div className="role-info">
                    <h3>Customer</h3>
                    <p>Rate and review stores</p>
                  </div>
                </div>
                <div 
                  className={`role-option ${formData.role === 'store_owner' ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, role: 'store_owner'})}
                >
                  <div className="role-icon">🏪</div>
                  <div className="role-info">
                    <h3>Store Owner</h3>
                    <p>Manage your store ratings</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name (20-60 characters)"
                  minLength="20"
                  maxLength="60"
                  required
                />
                <div className="input-underline"></div>
              </div>
            </div>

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
                  placeholder="8-16 chars, 1 uppercase, 1 special char"
                  minLength="8"
                  maxLength="16"
                  required
                />
                <div className="input-underline"></div>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your address (max 400 characters)"
                  maxLength="400"
                  rows="3"
                />
                <div className="input-underline"></div>
              </div>
            </div>
            
            <button type="submit" disabled={loading} className="submit-btn">
              <span className="btn-text">
                {loading ? 'Creating Account...' : 'Create Account'}
              </span>
              <div className="btn-background"></div>
            </button>
          </form>
          
          <div className="auth-footer">
            <p>
              Already have an account? 
              <Link to="/login" className="auth-link">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;