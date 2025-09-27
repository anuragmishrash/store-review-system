import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import PasswordUpdate from '../User/PasswordUpdate';
import { formatRating } from '../../utils/ratingUtils';
import './StoreOwner.css';

const StoreOwnerDashboard = () => {
  const [storeData, setStoreData] = useState(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      console.log('Fetching store owner data...');
      const response = await axios.get('/api/stores/my-store');
      console.log('Store data response:', response.data);
      setStoreData(response.data);
    } catch (error) {
      console.error('Error fetching store data:', error);
      console.error('Error details:', error.response?.data);
      // Set empty data to show no store message
      setStoreData({ 
        store: null, 
        ratings: [], 
        averageRating: 0,
        error: error.response?.data?.message || 'Failed to load store data'
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="store-owner-dashboard">
      <nav className="store-owner-nav">
        <h1>Store Owner Dashboard</h1>
        <div className="nav-actions">
          <span>Welcome, {currentUser?.name}</span>
          <button 
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="update-password-btn"
          >
            Update Password
          </button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="store-owner-content">
        {showPasswordForm && (
          <PasswordUpdate onClose={() => setShowPasswordForm(false)} />
        )}

        {storeData ? (
          storeData.error ? (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>Unable to Load Store Data</h3>
              <p>{storeData.error}</p>
              <button onClick={fetchStoreData} className="retry-btn">
                Try Again
              </button>
            </div>
          ) : storeData.store ? (
            <div className="store-analytics">
              <div className="analytics-header">
                <h2>{storeData.store.name}</h2>
                <div className="average-rating">
                  <span>Average Rating: </span>
                  <span className="rating-value">
                    {formatRating(storeData.averageRating)} / 5.0
                  </span>
                </div>
              </div>

              <div className="store-info">
                <div className="info-item">
                  <strong>Store Email:</strong> {storeData.store.email}
                </div>
                <div className="info-item">
                  <strong>Address:</strong> {storeData.store.address}
                </div>
              </div>

              <div className="ratings-section">
                <h3>Customer Ratings ({storeData.ratings.length} total)</h3>
                
                {storeData.ratings.length > 0 ? (
                  <div className="ratings-list">
                    {storeData.ratings.map((rating, index) => (
                      <div key={index} className="rating-item">
                        <div className="rating-header">
                          <span className="customer-name">{rating.userName}</span>
                          <span className="rating-date">
                            {new Date(rating.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="rating-stars">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span 
                              key={star} 
                              className={`star ${star <= rating.rating ? 'filled' : ''}`}
                            >
                              ★
                            </span>
                          ))}
                          <span className="rating-number">({rating.rating}/5)</span>
                        </div>
                        {rating.note && (
                          <div className="rating-note">
                            <strong>Review:</strong> "{rating.note}"
                          </div>
                        )}
                        <div className="customer-email">{rating.userEmail}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-ratings">
                    <p>No ratings yet. Encourage your customers to rate your store!</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="no-store">
              <div className="no-store-icon">🏪</div>
              <h3>No Store Assigned</h3>
              <p>You don't have a store assigned to your account yet. Please contact the administrator.</p>
            </div>
          )
        ) : (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading store data...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;