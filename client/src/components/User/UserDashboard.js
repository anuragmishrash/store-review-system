import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import PasswordUpdate from './PasswordUpdate';
import RatingModal from './RatingModal';
import { formatRating, renderStars } from '../../utils/ratingUtils';
import './User.css';

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    address: ''
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStores();
  }, [filters, sortBy, sortOrder]);

  const fetchStores = async () => {
    try {
      console.log('Fetching stores with filters:', filters);
      
      const params = new URLSearchParams({
        ...filters,
        sortBy,
        sortOrder
      });
      console.log('API call URL:', `/api/stores?${params}`);
      const response = await axios.get(`/api/stores?${params}`);
      console.log('Stores response:', response.data);
      setStores(response.data);
    } catch (error) {
      console.error('Error fetching stores:', error);
      console.error('Error details:', error.response?.data);
      
      // If main route fails, try to use simple route as fallback
      try {
        const fallbackResponse = await axios.get('/api/stores/simple');
        console.log('Using fallback simple stores:', fallbackResponse.data);
        // Transform simple data to match expected format
        const transformedStores = fallbackResponse.data.map(store => ({
          ...store,
          averageRating: 0,
          userRating: null
        }));
        setStores(transformedStores);
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
      }
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const handleRating = async (storeId, rating, note = '') => {
    try {
      console.log('Submitting rating:', { storeId, rating, note });
      const response = await axios.post(`/api/stores/${storeId}/rating`, { rating, note });
      console.log('Rating response:', response.data);
      
      // Show success message
      alert('Rating submitted successfully!');
      
      // Refresh the list
      fetchStores();
    } catch (error) {
      console.error('Error submitting rating:', error);
      console.error('Error details:', error.response?.data);
      alert(`Error submitting rating: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleQuickRating = (storeId, rating) => {
    handleRating(storeId, rating);
  };

  const handleOpenRatingModal = (store) => {
    setSelectedStore(store);
    setShowRatingModal(true);
  };

  const handleCloseRatingModal = () => {
    setShowRatingModal(false);
    setSelectedStore(null);
  };

  const handleModalRatingSubmit = async (rating, note) => {
    if (selectedStore) {
      await handleRating(selectedStore.id, rating, note);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleStarClick = (storeId) => (rating) => {
    handleQuickRating(storeId, rating);
  };

  return (
    <div className="user-dashboard">
      <nav className="user-nav">
        <h1>Welcome, {currentUser?.name}</h1>
        <div className="nav-actions">
          <button 
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="update-password-btn"
          >
            Update Password
          </button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="user-content">
        {showPasswordForm && (
          <PasswordUpdate onClose={() => setShowPasswordForm(false)} />
        )}

        {showRatingModal && selectedStore && (
          <RatingModal
            store={selectedStore}
            currentRating={selectedStore.userRating}
            currentNote={selectedStore.userNote}
            onClose={handleCloseRatingModal}
            onSubmit={handleModalRatingSubmit}
          />
        )}

        <div className="stores-section">
          <h2>Store Listings</h2>
          
          <div className="filters">
            <input
              type="text"
              name="name"
              placeholder="Search by store name"
              value={filters.name}
              onChange={handleFilterChange}
            />
            <input
              type="text"
              name="address"
              placeholder="Search by address"
              value={filters.address}
              onChange={handleFilterChange}
            />
          </div>

          <div className="stores-grid">
            {stores.map(store => (
              <div key={store.id} className="store-card">
                <h3>{store.name}</h3>
                <p className="store-address">{store.address}</p>
                
                <div className="rating-section">
                  <div className="average-rating">
                    <span>Average Rating: </span>
                    <div className="stars">
                      {renderStars(Math.round(store.averageRating || 0))}
                    </div>
                    <span className="rating-number">
                      ({formatRating(store.averageRating)})
                    </span>
                  </div>
                  
                  <div className="user-rating">
                    <div className="rating-header">
                      <span>Your Rating: </span>
                      <button 
                        className="edit-rating-btn"
                        onClick={() => handleOpenRatingModal(store)}
                        title={store.userRating ? 'Edit your rating and review' : 'Add rating and review'}
                      >
                        {store.userRating ? '✏️ Edit' : '➕ Add Review'}
                      </button>
                    </div>
                    <div className="stars-container">
                      <div className="stars">
                        {renderStars(
                          store.userRating || 0, 
                          store.userRating ? null : handleStarClick(store.id), 
                          !store.userRating
                        )}
                      </div>
                      {!store.userRating && (
                        <span className="rating-hint">Click stars to rate</span>
                      )}
                      {store.userRating && (
                        <span className="rating-hint">Click "Edit" to change</span>
                      )}
                    </div>
                    <div className="rating-info">
                      {store.userRating && (
                        <span className="rating-number">({store.userRating}/5)</span>
                      )}
                      {store.userRatingDate && (
                        <span 
                          className="rating-date"
                          onClick={() => handleOpenRatingModal(store)}
                          title="Click to edit your rating"
                        >
                          Rated on {new Date(store.userRatingDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {store.userNote && (
                      <div className="user-note">
                        <strong>Your Review:</strong> "{store.userNote}"
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {stores.length === 0 && (
            <div className="no-stores">
              <p>No stores found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;