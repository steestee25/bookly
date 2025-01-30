import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

interface Review {
  userId: string;
  bookId: string;
  score: number;
  comment: string;
}

const BookPage = ({ onLogout }: { onLogout: () => void }) => {
  const { bookId } = useParams<{ bookId: string }>();
  const [book, setBook] = useState<{ title: string; author: string; coverUrl: string } | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState<string>('');
  const [newScore, setNewScore] = useState<number>(5);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [editing, setEditing] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [fetchError, setFetchError] = useState<boolean>(false);

  const token = sessionStorage.getItem('authToken');
  const username = sessionStorage.getItem('username');
  const navigate = useNavigate();

  if (!bookId || !username) {
    return <div>Error: Missing bookId or username.</div>;
  }

  useEffect(() => {
    const fetchBookDetails = async () => {
      try {
        const bookRes = await fetch(`http://books-postgres-svc:3000/api/book/${bookId}`, {
          headers: { Authorization: token || '' },
        });
        if (!bookRes.ok) throw new Error('Book not found');
        const bookData = await bookRes.json();

        const authorRes = await fetch(`http://books-postgres-svc:3000/api/author/${bookData.author}`, {
          headers: { Authorization: token || '' },
        });
        const authorData = await authorRes.json();

        const coverRes = await fetch(`http://books-postgres-svc:3000/api/covers/${bookData.coverId}`, {
          headers: { Authorization: token || '' },
        });
        const coverBlob = await coverRes.blob();
        const coverUrl = URL.createObjectURL(coverBlob);

        setBook({
          title: bookData.title,
          author: authorData.name,
          coverUrl,
        });
      } catch (error) {
        console.error('Error fetching book details:', error);
        setFetchError(true);
      }
    };

    const fetchReviews = async () => {
      try {
        const res = await fetch(`http://readings-postgres-svc:3002/api/reviews/bybook/${bookId}`, {
          headers: { Authorization: token || '' },
        });
        const reviewsData: Review[] = await res.json();
    
        const userReview = reviewsData.find((r) => r.userId === username);
        const otherReviews = reviewsData.filter((r) => r.userId !== username);
    
        setReviews(userReview ? [userReview, ...otherReviews] : reviewsData);
        setUserReview(userReview || null);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      }
    };
    

    fetchBookDetails();
    fetchReviews();
  }, [bookId, token, username]);

  useEffect(() => {
    const filtered = reviews.filter((review) =>
      review.comment.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredReviews(filtered);
  }, [reviews, searchText]);

  const handleNewReviewChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewReview(e.target.value);
  };

  const handleCreateReview = async () => {
    if (!newReview.trim()) return;
    try {
      const reviewData = { userId: username, bookId, score: newScore, comment: newReview };
      await fetch(`http://readings-postgres-svc:3002/api/reviews/byuser/${username}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token || '' },
        body: JSON.stringify(reviewData),
      });

      setReviews([...reviews, reviewData]);
      setUserReview(reviewData);
      setNewReview('');
    } catch (error) {
      console.error('Error creating review:', error);
    }
  };

  const handleEditReview = () => {
    setEditing(true);
    setNewReview(userReview?.comment || '');
    setNewScore(userReview?.score || 5);
  };

  const handleUpdateReview = async () => {
    if (!userReview) return;

    try {
      const updatedReview: Review = { ...userReview, score: newScore, comment: newReview };
      await fetch(`http://readings-postgres-svc:3002/api/reviews/byuser/${username}/${bookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: token || '' },
        body: JSON.stringify(updatedReview),
      });

      setReviews(reviews.map((r) => (r.userId === username ? updatedReview : r)));
      setUserReview(updatedReview);
      setEditing(false);
    } catch (error) {
      console.error('Error updating review:', error);
    }
  };

  const handleDeleteReview = async () => {
    if (!userReview) return;
    try {
      await fetch(`http://readings-postgres-svc:3002/api/reviews/byuser/${username}/${bookId}`, {
        method: 'DELETE',
        headers: { Authorization: token || '' },
      });

      setReviews(reviews.filter((r) => r.userId !== username));
      setUserReview(null);
      setEditing(false);
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement> | React.MouseEvent<HTMLButtonElement>) => {
    if (e.type === 'change') {
      setSearchText((e as React.ChangeEvent<HTMLInputElement>).target.value);
    } else if (e.type === 'click') {
      const filtered = reviews.filter((review) =>
        review.comment.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredReviews(filtered);
    }
  };

  if (fetchError) {
    return (
      <div className="dashboard-container">
      <Navbar onLogout={onLogout} />
        <div className="error-page">
          <h2>The book was not found</h2>
          <button className="go-to-dashboard-button" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Navbar onLogout={onLogout} />

      <div className="book-page-container">
        <div className="book-header">
          <img src={book?.coverUrl} alt="Book cover" className="book-cover" />
          <div className="book-details">
            <h2 className="book-title">{book?.title}</h2>
            <p className="book-author">By {book?.author}</p>
          </div>
        </div>

        <div className="actions-container" style={{ display: 'flex', gap: '1rem' }}>
          {!userReview && !editing && (
            <div className="new-review">
              <h4>Create New Review</h4>
              <textarea
                value={newReview}
                onChange={handleNewReviewChange}
                placeholder="Write a review"
                className="review-input"
              />
              <div className="rating-selector">
                <h5>Rating: </h5>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label key={rating}>
                    <input
                      type="radio"
                      name="rating"
                      value={rating}
                      checked={newScore === rating}
                      onChange={() => setNewScore(rating)}
                    />
                    {rating} Stars
                  </label>
                ))}
              </div>
              <button onClick={handleCreateReview} className="submit-review-button">
                Submit Review
              </button>
            </div>
          )}

          {editing && (
            <div className="edit-review">
              <h4>Edit Review</h4>
              <textarea
                value={newReview}
                onChange={handleNewReviewChange}
                className="review-input"
              />
              <div className="rating-selector">
                <h5>Rating: </h5>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label key={rating}>
                    <input
                      type="radio"
                      name="rating"
                      value={rating}
                      checked={newScore === rating}
                      onChange={() => setNewScore(rating)}
                    />
                    {rating} Stars
                  </label>
                ))}
              </div>
              <button onClick={handleUpdateReview} className="submit-review-button">
                Update Review
              </button>
              <button onClick={() => setEditing(false)} className="cancel-edit-button">
                Cancel
              </button>
            </div>
          )}

          <div className="search-reviews">
            <h4>Search Reviews</h4>
            <input
              type="text"
              value={searchText}
              onChange={handleSearch}
              placeholder="Search reviews"
              className="review-search-input"
            />
            <button onClick={handleSearch} className="submit-review-button">Search</button>
          </div>
        </div>

        <div className="reviews-list">
          <h3>Reviews</h3>
          {filteredReviews.length > 0 ? (
            filteredReviews.map((review) => (
              <div key={review.userId} className="review-item">
                <p><strong>{review.userId}</strong> - {review.score} Stars</p>
                <p style={{ marginBottom: '10px' }}>{review.comment}</p>
                {userReview?.userId === review.userId && (
                  <div className="review-actions">
                    <button onClick={handleEditReview} className="edit-review-button">
                      Edit Review
                    </button>
                    <button onClick={handleDeleteReview} className="delete-review-button">
                      Delete Review
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p>No reviews found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookPage;
