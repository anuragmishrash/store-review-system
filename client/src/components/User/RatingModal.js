import React, { useState } from 'react';
import { renderStars } from '../../utils/ratingUtils';
import './RatingModal.css';

const RatingModal = ({ store, currentRating, currentNote, onClose, onSubmit }) => {
  const [rating, setRating] = useState(currentRating || 0);
  const [note, setNote] = useState(currentNote || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(rating, note);
      onClose();
    } catch (error) {
      console.error('Error submitting rating:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStarClick = (selectedRating) => {
    setRating(selectedRating);
  };

  return (
    <div className="rating-modal-overlay">
      <div className="rating-modal">
        <div className="modal-header">
          <h3>{currentRating ? 'Edit Your Rating' : 'Rate This Store'}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-content">
          <div className="store-info">
            <h4>{store.name}</h4>
            <p>{store.address}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="rating-section">
              <label>Your Rating:</label>
              <div className="stars-container">
                {renderStars(rating, handleStarClick, true)}
                <span className="rating-text">
                  {rating > 0 ? `${rating} out of 5 stars` : 'Click to rate'}
                </span>
              </div>
            </div>

            <div className="note-section">
              <label htmlFor="note">Your Review (Optional):</label>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share your experience about this store..."
                rows="4"
                maxLength="500"
              />
              <div className="char-count">
                {note.length}/500 characters
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" onClick={onClose} className="cancel-btn">
                Cancel
              </button>
              <button type="submit" disabled={loading || rating === 0} className="submit-btn">
                {loading ? 'Submitting...' : (currentRating ? 'Update Rating' : 'Submit Rating')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;