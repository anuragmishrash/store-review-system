import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: ''
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    tempPassword: '',
    address: '',
    role: 'user'
  });
  const [errors, setErrors] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [filters, sortBy, sortOrder]);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams({
        ...filters,
        sortBy,
        sortOrder
      });
      const response = await axios.get(`/api/admin/users?${params}`);
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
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

  const handleAddUser = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSuccessMessage('');

    try {
      const response = await axios.post('/api/admin/users', newUser);
      
      setSuccessMessage(
        `User created successfully! Email: ${response.data.user.email} | ` +
        `Temporary Password: ${response.data.user.tempPassword} | ` +
        `User must change password on first login.`
      );
      
      setNewUser({
        name: '',
        email: '',
        tempPassword: '',
        address: '',
        role: 'user'
      });
      
      fetchUsers();
      
      // Hide success message after 10 seconds
      setTimeout(() => setSuccessMessage(''), 10000);
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors([{ msg: error.response?.data?.message || 'Error adding user' }]);
      }
    }
  };

  return (
    <div className="user-management">
      <div className="section-header">
        <h2>User Management</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="add-btn"
        >
          {showAddForm ? 'Cancel' : 'Add New User'}
        </button>
      </div>

      {showAddForm && (
        <div className="add-form">
          <h3>Add New User</h3>
          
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
          
          <form onSubmit={handleAddUser}>
            <div className="form-row">
              <input
                type="text"
                placeholder="Full Name (20-60 characters) *"
                value={newUser.name}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                minLength="20"
                maxLength="60"
                required
              />
              <input
                type="email"
                placeholder="Email Address *"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="password"
                placeholder="Temporary Password (8-16 chars, 1 uppercase, 1 special) *"
                value={newUser.tempPassword}
                onChange={(e) => setNewUser({...newUser, tempPassword: e.target.value})}
                minLength="8"
                maxLength="16"
                required
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value})}
              >
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store Owner</option>
              </select>
            </div>
            <textarea
              placeholder="Address (max 400 characters)"
              value={newUser.address}
              onChange={(e) => setNewUser({...newUser, address: e.target.value})}
              maxLength="400"
              rows="2"
            />
            <div className="info-note">
              <strong>Note:</strong> The user will be required to change this temporary password on their first login.
            </div>
            <button type="submit">Create User Account</button>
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
        <select
          name="role"
          value={filters.role}
          onChange={handleFilterChange}
        >
          <option value="">All Roles</option>
          <option value="user">Normal User</option>
          <option value="admin">Admin</option>
          <option value="store_owner">Store Owner</option>
        </select>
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
              <th onClick={() => handleSort('role')}>
                Role {sortBy === 'role' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('created_at')}>
                Created {sortBy === 'created_at' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.address}</td>
                <td>{user.role}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;