// Utility functions for handling ratings safely

export const formatRating = (rating) => {
  if (rating === null || rating === undefined || isNaN(rating)) {
    return '0.0';
  }
  return Number(rating).toFixed(1);
};

export const getRatingValue = (rating) => {
  if (rating === null || rating === undefined || isNaN(rating)) {
    return 0;
  }
  return Number(rating);
};

export const renderStars = (rating, onClick = null, isClickable = false) => {
  const stars = [];
  const ratingValue = getRatingValue(rating);
  
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span
        key={i}
        className={`star ${i <= ratingValue ? 'filled' : ''} ${isClickable ? 'clickable' : ''}`}
        onClick={isClickable && onClick ? () => {
          console.log('Star clicked:', i);
          onClick(i);
        } : undefined}
        style={isClickable ? { cursor: 'pointer' } : {}}
      >
        ★
      </span>
    );
  }
  return stars;
};