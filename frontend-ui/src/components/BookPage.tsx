import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Review {
  id: number;
  text: string;
  author: string;
}

interface BookPageProps {
  onLogout: () => void;
}

const BookPage = ({ onLogout }: BookPageProps) => {
  const navigate = useNavigate();

  const book = {
    title: 'Harry Potter and the Goblet of Fire',
    author: 'J. K. Rowling',
    cover: '../src/books_images/book2.jpg',
  };

  const initialReviews: Review[] = [
    { id: 1, text: 'Great book! Loved the storyline.', author: 'John Doe' },
    { id: 2, text: 'Interesting concept, but a bit slow in parts.', author: 'Jane Smith' },
  ];

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [newReview, setNewReview] = useState<string>('');
  const [searchText, setSearchText] = useState<string>('');
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editingReviewText, setEditingReviewText] = useState<string>('');
  const [userReviewId, setUserReviewId] = useState<number | null>(null);

  const handleNewReviewChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewReview(e.target.value);
  };

  const handleCreateReview = () => {
    const newId = reviews.length + 1;
    const userReview = { id: newId, text: newReview, author: 'Current User' };
    setReviews([...reviews, userReview]);
    setUserReviewId(newId);
    setNewReview('');
  };

  const handleEditReview = (id: number, text: string) => {
    setEditingReviewId(id);
    setEditingReviewText(text);
  };

  const handleUpdateReview = () => {
    if (editingReviewId !== null) {
      setReviews(reviews.map(r =>
        r.id === editingReviewId ? { ...r, text: editingReviewText } : r
      ));
      setEditingReviewId(null);
      setEditingReviewText('');
    }
  };

  const handleDeleteReview = (id: number) => {
    setReviews(reviews.filter(r => r.id !== id));
    if (userReviewId === id) {
      setUserReviewId(null);
      setEditingReviewId(null);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  };

  const handleSearch = () => {
  };

  const filteredReviews = reviews.filter(review =>
    review.text.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      <header className="navbar">
        <div className="home-icon" onClick={() => navigate('/')}>
          <i className="material-symbols-rounded">home</i>
        </div>
        <div className="profile">
          <span>User Profile</span>
        </div>
        <div className="search-bar">
          <input 
            type="text" 
            value={searchText} 
            onChange={handleSearchChange} 
            placeholder="Search reviews..." 
          />
          <button onClick={handleSearch}>Search</button>
        </div>
        <div className="logout">
          <button onClick={onLogout}>Log Out</button>
        </div>
      </header>

      <div className="book-page-container">
        <div className="book-header">
          <img src={book.cover} alt="Book cover" className="book-cover" />
          <div className="book-details">
            <h2 className="book-title">{book.title}</h2>
            <p className="book-author">By {book.author}</p>
          </div>
        </div>

        <div className="actions-container" style={{ display: 'flex', gap: '1rem' }}>
          {userReviewId === null && editingReviewId === null && (
            <div className="new-review">
              <h4>Create New Review</h4>
              <textarea
                value={newReview}
                onChange={handleNewReviewChange}
                placeholder="Write a review"
                className="review-input"
              />
              <button onClick={handleCreateReview} className="submit-review-button">
                Submit Review
              </button>
            </div>
          )}

          {editingReviewId !== null && (
            <div className="edit-review">
              <h4>Edit Review</h4>
              <textarea
                value={editingReviewText}
                onChange={(e) => setEditingReviewText(e.target.value)}
                className="review-input"
              />
              <button onClick={handleUpdateReview} className="submit-review-button">
                Update Review
              </button>
              <button onClick={() => setEditingReviewId(null)} className="cancel-edit-button">
                Cancel
              </button>
            </div>
          )}

          <div className="search-reviews">
            <h4>Search Reviews</h4>
            <input
              type="text"
              value={searchText}
              onChange={handleSearchChange}
              placeholder="Search reviews"
              className="review-search-input"
            />
            <button onClick={handleSearch} className="submit-review-button">Search</button>
          </div>
        </div>

        <div className="reviews-list">
          <h3>Reviews</h3>
          {filteredReviews.map(review => (
            <div key={review.id} className="review-item">
              <p>{review.text}</p>
              <p className="review-author">- {review.author}</p>
              {review.id === userReviewId && (
                <div className="user-review-actions">
                  <button className="modify-review-button" onClick={() => handleEditReview(review.id, review.text)}>
                    Modify
                  </button>
                  <button className="delete-review-button" onClick={() => handleDeleteReview(review.id)}>
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BookPage;