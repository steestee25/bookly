import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

interface DashboardProps {
  onLogout: () => void;
}

interface Book {
  bookId: string;
  title: string;
  author: string;
  authorName: string;
  coverUrl: string;
  starred: boolean;
  read: boolean;
}

const Dashboard = ({ onLogout }: DashboardProps) => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);
  const token = sessionStorage.getItem('authToken');

  useEffect(() => {
    if (!token) return;

    const fetchBooks = async () => {
      try {
        const username = sessionStorage.getItem('username');
        if (!username) {
          console.error('No username found in sessionStorage');
          setLoadingBooks(false);
          return;
        }

        const response = await fetch(`http://readings-postgres-svc:3002/api/bookshelf/${username}`, {
          headers: { Authorization: token },
        });

        if (!response.ok) throw new Error('Failed to fetch bookshelf data');

        const bookshelf = await response.json();
        if (bookshelf.length === 0) {
          setBooks([]);
          setLoadingBooks(false);
          return;
        }

        const bookDetails = await Promise.all(
          bookshelf.map(async (entry: { bookId: string, read: boolean, starred: boolean }) => {
            const bookResponse = await fetch(`http://books-postgres-svc:3000/api/book/${entry.bookId}`, {
              headers: { Authorization: token },
            });
            const bookData = await bookResponse.json();

            const authorResponse = await fetch(`http://books-postgres-svc:3000/api/author/${bookData.author}`, {
              headers: { Authorization: token },
            });
            const authorData = await authorResponse.json();

            const coverResponse = await fetch(`http://books-postgres-svc:3000/api/covers/${bookData.coverId}`, {
              headers: { Authorization: token },
            });
            const coverBlob = await coverResponse.blob();
            const coverUrl = URL.createObjectURL(coverBlob);

            return {
              bookId: bookData.id,
              title: bookData.title,
              author: bookData.author,
              authorName: authorData.name,
              coverUrl,
              starred: entry.starred,
              read: entry.read
            };
          })
        );

        setBooks(bookDetails);
      } catch (error) {
        console.error('Error fetching books:', error);
      } finally {
        setLoadingBooks(false);
      }
    };

    const fetchRecommendations = async () => {
      try {
        const username = sessionStorage.getItem('username');
        if (!username) {
          console.error('No username found in sessionStorage');
          setLoadingRecommendations(false);
          return;
        }

        const response = await fetch(`http://advices-postgres-svc:3003/api/advices/${username}`, {
          headers: { Authorization: token },
        });

        if (!response.ok) throw new Error('Failed to fetch recommendations');

        const recommendations = await response.json();
        if (recommendations.length === 0) {
          setRecommendedBooks([]);
          setLoadingRecommendations(false);
          return;
        }

        const recommendedDetails = await Promise.all(
          recommendations.map(async (entry: { bookId: string }) => {
            const bookResponse = await fetch(`http://books-postgres-svc:3000/api/book/${entry.bookId}`, {
              headers: { Authorization: token },
            });
            const bookData = await bookResponse.json();

            const authorResponse = await fetch(`http://books-postgres-svc:3000/api/author/${bookData.author}`, {
              headers: { Authorization: token },
            });
            const authorData = await authorResponse.json();

            const coverResponse = await fetch(`http://books-postgres-svc:3000/api/covers/${bookData.coverId}`, {
              headers: { Authorization: token },
            });
            const coverBlob = await coverResponse.blob();
            const coverUrl = URL.createObjectURL(coverBlob);

            return {
              bookId: bookData.id,
              title: bookData.title,
              author: bookData.author,
              authorName: authorData.name,
              coverUrl,
            };
          })
        );

        setRecommendedBooks(recommendedDetails);
      } catch (error) {
        console.error('Error fetching recommended books:', error);
      } finally {
        setLoadingRecommendations(false);
      }
    };

    fetchBooks();
    fetchRecommendations();
  }, [token]);

  const handleBookClick = (bookId: string) => {
    navigate(`/book/${bookId}`);
  };

  const handleButtonClick = async (event: React.MouseEvent, bookId: string, type: 'starred' | 'read') => {
    event.stopPropagation();
    const updatedBooks = [...books];
    const updatedBook = updatedBooks.find(book => book.bookId === bookId);
    if (updatedBook) {
      updatedBook[type] = !updatedBook[type];
      setBooks(updatedBooks);
      
      const username = sessionStorage.getItem('username');
      if (username) {
        const response = await fetch(`http://readings-postgres-svc:3002/api/bookshelf/${username}/${bookId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: token || '' },
          body: JSON.stringify({
            userId: username,
            bookId,
            read: updatedBook.read,
            starred: updatedBook.starred,
          }),
        });

        if (!response.ok) {
          console.error('Error updating book status');
        }
      }
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar onLogout={onLogout} />

      <div className="dashboard-content">
        <section className="user-collection">
          <h3>Your Collection</h3>
          <br />
          {loadingBooks ? (
            <p>Loading...</p>
          ) : books.length === 0 ? (
            <p>No books in your collection.</p>
          ) : (
            <div className="book-list">
              {books.map((book) => (
                <div key={book.bookId} className="book" onClick={() => handleBookClick(book.bookId)}>
                  <img src={book.coverUrl} alt={book.title} />
                  <p>{book.title}</p>
                  <small>{book.authorName}</small>
                  <button
                    onClick={(e) => handleButtonClick(e, book.bookId, 'starred')}
                    className={`star-btn ${book.starred ? 'starred' : ''}`}
                    title={book.starred ? "Remove from starred" : "Mark as starred"}
                  >
                    <img src={book.starred ? './src/icons/true_star.png' : './src/icons/false_star.png'} alt="Star icon" />
                  </button>

                  <button
                    onClick={(e) => handleButtonClick(e, book.bookId, 'read')}
                    className={`read-btn ${book.read ? 'read' : ''}`}
                    title={book.read ? "I did not read this" : "I read this"}
                  >
                    <img src={book.read ? './src/icons/true_book.png' : './src/icons/false_book.png'} alt="Book icon" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="recommended-books">
          <h3>Recommended for You</h3>
          <br />
          {loadingRecommendations ? (
            <p>Loading...</p>
          ) : recommendedBooks.length === 0 ? (
            <p>No recommended books.</p>
          ) : (
            <div className="book-list">
              {recommendedBooks.map((book) => (
                <div key={book.bookId} className="book" onClick={() => handleBookClick(book.bookId)}>
                  <img src={book.coverUrl} alt={book.title} />
                  <p>{book.title}</p>
                  <small>{book.authorName}</small>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
