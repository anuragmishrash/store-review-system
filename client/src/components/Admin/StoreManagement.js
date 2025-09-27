import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatRating } from '../../utils/ratingUtils';

const StoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: ''
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [newStore, setNewStore] = useState({
    name: '',
    email: '',
    address: '',
    ownerName: '',
    ownerEmail: '',
    createOwnerAccount: true
  });
  const [errors, setErrors] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ownerForm, setOwnerForm] = useState({
    ownerName: '',
    ownerEmail: '',
    tempPassword: ''
  });

  useEffect(() => {
    fetchStores();
  }, [filters, sortBy, sortOrder]);

  const fetchStores = async () => {
    try {
      const params = new URLSearchParams({
        ...filters,
        sortBy,
        sortOrder
      });
      const response = await axios.get(`/api/admin/stores?${params}`);
      setStores(response.data);
    } catch (error) {
      console.error('Error fetching stores:', error);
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

  const handleAddStore = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSuccessMessage('');

    try {
      const response = await axios.post('/api/admin/stores', newStore);
      
      // Show success message with temporary password if owner was created
      if (response.data.owner && response.data.owner.tempPassword) {
        setSuccessMessage(
          `Store created successfully! Store owner account created with email: ${response.data.owner.email}. ` +
          `Temporary password: ${response.data.owner.tempPassword}. ` +
          `Please provide this password to the store owner.`
        );
      } else {
        setSuccessMessage('Store created successfully!');
      }
      
      setNewStore({
        name: '',
        email: '',
        address: '',
        ownerName: '',
        ownerEmail: '',
        createOwnerAccount: true
      });
      
      fetchStores();
      
      // Hide success message after 10 seconds
      setTimeout(() => setSuccessMessage(''), 10000);
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors([{ msg: error.response?.data?.message || 'Error adding store' }]);
      }
    }
  };

  const handleCreateOwner = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSuccessMessage('');

    try {
      const response = await axios.post(`/api/admin/stores/${selectedStore.id}/create-owner`, ownerForm);
      
      setSuccessMessage(
        `Store owner account created successfully! ` +
        `Email: ${response.data.owner.email} | ` +
        `Temporary password: ${response.data.owner.tempPassword} | ` +
        `Please provide this password to the store owner.`
      );
      
      setOwnerForm({ ownerName: '', ownerEmail: '', tempPassword: '' });
      setShowOwnerModal(false);
      setSelectedStore(null);
      fetchStores();
      
      // Hide success message after 15 seconds
      setTimeout(() => setSuccessMessage(''), 15000);
    } catch (error) {
      setErrors([{ msg: error.response?.data?.message || 'Error creating owner account' }]);
    }
  };

  const handleResetOwnerPassword = async (store) => {
    if (!window.confirm(`Reset password for store owner: ${store.owner_name}?`)) {
      return;
    }

    setErrors([]);
    setSuccessMessage('');

    try {
      const response = await axios.post(`/api/admin/stores/${store.id}/reset-owner-password`);
      
      setSuccessMessage(
        `Password reset successfully! ` +
        `Owner: ${response.data.owner.name} | ` +
        `Email: ${response.data.owner.email} | ` +
        `New temporary password: ${response.data.owner.tempPassword} | ` +
        `Please provide this password to the store owner.`
      );
      
      // Hide success message after 15 seconds
      setTimeout(() => setSuccessMessage(''), 15000);
    } catch (error) {
      setErrors([{ msg: error.response?.data?.message || 'Error resetting password' }]);
    }
  };

  const openOwnerModal = (store) => {
    setSelectedStore(store);
    setOwnerForm({
      ownerName: '',
      ownerEmail: store.email, // Pre-fill with store email as suggestion
      tempPassword: ''
    });
    setShowOwnerModal(true);
  };

  const closeOwnerModal = () => {
    setShowOwnerModal(false);
    setSelectedStore(null);
    setOwnerForm({ ownerName: '', ownerEmail: '', tempPassword: '' });
    setErrors([]);
  };

  return (
    <div className="store-management">
      <div className="section-header">
        <h2>Store Management</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="add-btn"
        >
          {showAddForm ? 'Cancel' : 'Add New Store'}
        </button>
      </div>

      {showAddForm && (
        <div className="add-form">
          <h3>Add New Store</h3>
          
          {errors.length > 0 && (
            <div className="error-message">
              {errors.map((error, index) => (
                <div key={index}>{error.msg}</div>
              ))}
            </div>
          )}
          
          {successMessage && (
            <div className="success-message">
              {successMessage}
            </div>
          )}
          
          <form onSubmit={handleAddStore}>
            <div className="form-section">
              <h4>Store Information</h4>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Store Name *"
                  value={newStore.name}
                  onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                  required
                />
                <input
                  type="email"
                  placeholder="Store Email *"
                  value={newStore.email}
                  onChange={(e) => setNewStore({...newStore, email: e.target.value})}
                  required
                />
              </div>
              <textarea
                placeholder="Store Address (max 400 characters)"
                value={newStore.address}
                onChange={(e) => setNewStore({...newStore, address: e.target.value})}
                rows="2"
                maxLength="400"
              />
            </div>

            <div className="form-section">
              <div className="checkbox-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newStore.createOwnerAccount}
                    onChange={(e) => setNewStore({...newStore, createOwnerAccount: e.target.checked})}
                  />
                  Create Store Owner Account
                </label>
              </div>
              
              {newStore.createOwnerAccount && (
                <div className="owner-fields">
                  <h4>Store Owner Information</h4>
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Owner Full Name (20-60 characters) *"
                      value={newStore.ownerName}
                      onChange={(e) => setNewStore({...newStore, ownerName: e.target.value})}
                      minLength="20"
                      maxLength="60"
                      required={newStore.createOwnerAccount}
                    />
                    <input
                      type="email"
                      placeholder="Owner Email *"
                      value={newStore.ownerEmail}
                      onChange={(e) => setNewStore({...newStore, ownerEmail: e.target.value})}
                      required={newStore.createOwnerAccount}
                    />
                  </div>
                  <div className="info-note">
                    <strong>Note:</strong> A temporary password will be generated for the store owner. 
                    Please provide it to them so they can log in and change it.
                  </div>
                </div>
              )}
            </div>

            <button type="submit">
              {newStore.createOwnerAccount ? 'Create Store & Owner Account' : 'Create Store Only'}
            </button>
          </form>
        </div>
      )}

      <div className="filters">
        <input
          type="text"
          name="name"
          placeholder="Filter by name"
          value={filters.name}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="email"
          placeholder="Filter by email"
          value={filters.email}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="address"
          placeholder="Filter by address"
          value={filters.address}
          onChange={handleFilterChange}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>
                Name {sortBy === 'name' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('email')}>
                Email {sortBy === 'email' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('address')}>
                Address {sortBy === 'address' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </th>
              <th>Owner Status</th>
              <th onClick={() => handleSort('rating')}>
                Rating {sortBy === 'rating' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {stores.map(store => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td>{store.address}</td>
                <td>
                  {store.owner_id ? (
                    <div className="owner-info">
                      <span className="owner-status has-owner">✅ Has Owner</span>
                      <div className="owner-details">
                        <strong>{store.owner_name}</strong><br/>
                        <small>{store.owner_email}</small>
                      </div>
                    </div>
                  ) : (
                    <span className="owner-status no-owner">❌ No Owner</span>
                  )}
                </td>
                <td>{store.rating > 0 ? formatRating(store.rating) : 'No ratings'}</td>
                <td>
                  <div className="action-buttons">
                    {store.owner_id ? (
                      <button 
                        onClick={() => handleResetOwnerPassword(store)}
                        className="reset-btn"
                        title="Reset owner password"
                      >
                        🔑 Reset Password
                      </button>
                    ) : (
                      <button 
                        onClick={() => openOwnerModal(store)}
                        className="create-owner-btn"
                        title="Create owner account"
                      >
                        👤 Create Owner
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Owner Creation Modal */}
      {showOwnerModal && selectedStore && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Create Owner Account for "{selectedStore.name}"</h3>
              <button onClick={closeOwnerModal} className="close-btn">×</button>
            </div>
            
            {errors.length > 0 && (
              <div className="error-message">
                {errors.map((error, index) => (
                  <div key={index}>{error.msg}</div>
                ))}
              </div>
            )}
            
            <form onSubmit={handleCreateOwner} className="modal-form">
              <div className="form-group">
                <label>Owner Full Name (20-60 characters) *</label>
                <input
                  type="text"
                  value={ownerForm.ownerName}
                  onChange={(e) => setOwnerForm({...ownerForm, ownerName: e.target.value})}
                  placeholder="Enter store owner's full name"
                  minLength="20"
                  maxLength="60"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Owner Email *</label>
                <input
                  type="email"
                  value={ownerForm.ownerEmail}
                  onChange={(e) => setOwnerForm({...ownerForm, ownerEmail: e.target.value})}
                  placeholder="Enter store owner's email"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Temporary Password *</label>
                <input
                  type="password"
                  value={ownerForm.tempPassword}
                  onChange={(e) => setOwnerForm({...ownerForm, tempPassword: e.target.value})}
                  placeholder="Set temporary password (8-16 chars, 1 uppercase, 1 special)"
                  minLength="8"
                  maxLength="16"
                  required
                />
              </div>
              
              <div className="info-note">
                <strong>Note:</strong> The store owner will be required to change this temporary password on their first login.
              </div>
              
              <div className="modal-actions">
                <button type="button" onClick={closeOwnerModal} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Create Owner Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreManagement;