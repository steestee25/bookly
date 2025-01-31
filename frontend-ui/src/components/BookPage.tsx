import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import apis from "../apis";
import true_sign_icon from "../icons/true_sign.png";
import false_sign_icon from "../icons/false_sign.png";
import true_book_icon from "../icons/true_book.png";
import false_book_icon from "../icons/false_book.png";
import true_star_icon from "../icons/true_star.png";
import false_star_icon from "../icons/false_star.png";

interface RawBook {
  id: string,
  title: string,
  author: string,
  coverId: string,
}

interface RawAuthor {
  id: string,
  name: string,
}

interface Reading {
  collected: boolean,
  read: boolean,
  starred: boolean
}

interface Review {
  userId: string;
  bookId: string;
  score: number;
  comment: string;
}

interface Book {
  id: string,
  title: string,
  author: string,
  coverUrl: string,
}

const BookPage = ({ onLogout }: { onLogout: () => void }) => {
  const { bookId } = useParams<{ bookId: string }>();
  const [book, setBook] = useState<Book>();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reading, setReading] = useState<Reading>({collected: false, read: false, starred: false});
  const [newReview, setNewReview] = useState<string>('');
  const [newScore, setNewScore] = useState<number>(5);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [editing, setEditing] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [fetchError, setFetchError] = useState<boolean>(false);

  const navigate = useNavigate();
  const username = sessionStorage.getItem('username');

  if (!bookId || !username) {
    return <div>Error: Missing bookId or username.</div>;
  }

  const fetchBook = (bookId: string): Promise<RawBook> => {
    return new Promise((acc, rej) => {
      const token = sessionStorage.getItem('authToken');
      fetch(`${apis.books}/api/book/${bookId}`, {
        headers: { Authorization: token || '' },
      }).then(res => {
        if (res.ok) {
          res.json().then(acc).catch(rej);
        } else {
          rej();
        }
      }).catch(err => {
        console.log("error while fetchBook");
        rej(err);
      });
    });
  }

  const fetchAuthor = (authorId: string): Promise<RawAuthor> => {
    return new Promise((acc, rej) => {
      const token = sessionStorage.getItem('authToken');
      fetch(`${apis.books}/api/authors/${authorId}`, {
        headers: { Authorization: token || '' },
      }).then(res => {
        if (res.ok) {
          res.json().then(acc).catch(rej);
        } else {
          rej();
        }
      }).catch(err => {
        console.log("error while fetchAuthor");
        rej(err);
      });
    });
  }

  const fetchReviews = (bookId: string): Promise<Review[]> => {
    return new Promise((acc, rej) => {
      const token = sessionStorage.getItem('authToken');
      fetch(`${apis.readings}/api/reviews/bybook/${bookId}`, {
        headers: { Authorization: token || '' },
      }).then(res => {
        if (res.ok) {
          res.json().then(acc).catch(rej);
        } else {
          rej();
        }
      }).catch(err => {
        console.log("error while fetchReviews");
        rej(err);
      });
    });
  }

  const fetchReading = (bookId: string): Promise<Reading> => {
    return new Promise((acc, rej) => {
      const token = sessionStorage.getItem('authToken');
      fetch(`${apis.readings}/api/bookshelf/${username}/${bookId}`, {
        headers: { Authorization: token || '' },
      }).then(res => {
        if (res.ok) {
          res.json()
          .then(obj => acc({...obj, collected: true}))
          .catch(rej);
        } else {
          acc({collected: false, read: false, starred: false});
        }
      }).catch(err => {
        console.log("error while fetchReading");
        rej(err);
      });
    });
  }

  useEffect(() => {
    fetchBook(bookId).then(rawBook => {
      return new Promise<void>((acc, rej) => {
        Promise.all([
          fetchReviews(bookId),
          fetchAuthor(rawBook.author),
          fetchReading(bookId)
        ]).then(([rawReviews, rawAuthor, rawReading]: [Review[], RawAuthor, Reading]) => {
          const userReview = rawReviews.find((review: Review) => review.userId === username);
          const otherReviews = rawReviews.filter((review: Review) => review.userId !== username);

          setReviews(userReview ? [userReview, ...otherReviews] : rawReviews);
          setUserReview(userReview || null);
          setBook({
            id: bookId,
            title: rawBook.title,
            author: rawAuthor.name,
            coverUrl: apis.coverUrl(rawBook.coverId),
          });
          setReading(rawReading);
          acc();
        }).catch(rej);
      });
    }).catch(() => {
      setFetchError(true);
    });
  }, [bookId]);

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
    const token = sessionStorage.getItem('authToken');
    if (!newReview.trim()) return;
    try {
      const reviewData = { userId: username, bookId, score: newScore, comment: newReview };
      await fetch(`${apis.readings}/api/reviews/byuser/${username}`, {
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
    const token = sessionStorage.getItem('authToken');
    if (!userReview) return;

    try {
      const updatedReview: Review = { ...userReview, score: newScore, comment: newReview };
      await fetch(`${apis.readings}/api/reviews/byuser/${username}/${bookId}`, {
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
    const token = sessionStorage.getItem('authToken');
    if (!userReview) return;
    try {
      await fetch(`${apis.readings}/api/reviews/byuser/${username}/${bookId}`, {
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

  const addToCollected = () => {
    const token = sessionStorage.getItem('authToken');
    fetch(`${apis.readings}/api/bookshelf/${username}/${bookId}`, {
      method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: token || '' },
    body: JSON.stringify({read: false, starred: false}),
    })
    .then(res => {
      return new Promise<void>((_, rej) => {
        if (res.ok) {
          setReading({collected: true, read: false, starred: false});
        } else {
          rej();
        }
      });
    })
    .catch(console.error);
  }

  const removeFromCollected = () => {
    const token = sessionStorage.getItem('authToken');
    fetch(`${apis.readings}/api/bookshelf/${username}/${bookId}`, {
      method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: token || '' },
    })
    .then(res => {
      return new Promise<void>((_, rej) => {
        if (res.ok) {
          setReading({collected: false, read: false, starred: false});
        } else {
          rej();
        }
      });
    })
    .catch(console.error);
  }

  const toggleCollected = () => {
    if (reading.collected) {
      removeFromCollected();
    } else {
      addToCollected();
    }
  }

  const toggleRead = () => {
    const token = sessionStorage.getItem('authToken');
    fetch(`${apis.readings}/api/bookshelf/${username}/${bookId}`, {
      method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: token || '' },
    body: JSON.stringify({read: !reading.read})
    })
    .then(res => {
      return new Promise<void>((_, rej) => {
        if (res.ok) {
          setReading({...reading, read: !reading.read});
        } else {
          rej();
        }
      });
    })
    .catch(console.error);
  }

  const toggleStarred = () => {
    const token = sessionStorage.getItem('authToken');
    fetch(`${apis.readings}/api/bookshelf/${username}/${bookId}`, {
      method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: token || '' },
    body: JSON.stringify({starred: !reading.starred})
    })
    .then(res => {
      return new Promise<void>((_, rej) => {
        if (res.ok) {
          setReading({...reading, starred: !reading.starred});
        } else {
          rej();
        }
      });
    })
    .catch(console.error);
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

        <button
          onClick={toggleCollected}
          className="btn"
          title={reading.collected ? "I don't want this" : "I want this"}
          >
          <img src={reading.collected ? false_sign_icon : true_sign_icon}
               alt={reading.collected ? "Added" : "Not added"} />
        </button>
        {reading.collected ? <button
          onClick={toggleStarred}
          className="btn"
          title={reading.starred ? "Remove from starred" : "Mark as starred"}
        >
          <img src={reading.starred ? true_star_icon : false_star_icon}
               alt={reading.starred ? "Starred" : "Not Starred"} />
        </button> : ""}
        {reading.collected ? <button
          onClick={toggleRead}
          className="btn"
          title={reading.read ? "I did not read this" : "I read this"}
          >
          <img src={reading.read ? true_book_icon : false_book_icon}
               alt={reading.read ? "Read" : "Not Read"} />
        </button> : ""}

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
