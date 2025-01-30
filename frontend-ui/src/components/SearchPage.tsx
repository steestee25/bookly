import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from './Navbar';
import { useEffect, useState } from 'react';

interface Book {
  id: string,
	title: string,
	author: string,
	coverId: string
};

interface SearchPageProps {
  onLogout: () => void;
}

const SearchPage = ({ onLogout }: SearchPageProps) => {
  const [clusterBooks, setClusterBooks] = useState<Book[]>([]);
  const [tplBooks, setTplBooks] = useState<Book[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();

  const navigate = useNavigate();

  const handleBookClick = (bookId: string) => {
    navigate(`/book/${bookId}`);
  };

  const handleTplBookClick = (bookId: string) => {
    const token = sessionStorage.getItem("authToken");
    fetch(`http://books-postgres-svc:3000/api/books`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token || ''
      },
      body: JSON.stringify({ id: bookId })
    }).then(() => {
      navigate(`/book/${bookId}`);
    }).catch(err => {
      console.log(err);
    });
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      const token = sessionStorage.getItem("authToken");
      fetch(`http://books-postgres-svc:3000/api/books?q=` + q, {
        headers: { Authorization: token || '' },
      }).then(res => res.json()).then((books: Book[]) => {
        setClusterBooks(books);
      }).catch(err => {
        console.log(err);
      });
      fetch(`http://books-postgres-svc:3000/api/search?q=` + q, {
        headers: { Authorization: token || '' },
      }).then(res => res.json()).then((books: Book[]) => {
        setTplBooks(books);
      }).catch(err => {
        console.log(err);
      });
    }
  }, [searchParams]);

  return (
    <div className="dashboard-container">
      <Navbar onLogout={onLogout} />

      <div className="dashboard-content">
        <section className="user-collection">
          <h3>Local Search</h3><br />
          <div className="book-list">
            {
            clusterBooks.map(book => {
              const coverUrl = `http://books-postgres-svc:3000/api/covers/` + book.coverId;
              return <div key={book.id} className="book" onClick={() => handleBookClick(book.id)}>
                <img src={coverUrl} alt="<No cover>" />
                <p>{book.title}</p>
              </div>;
            })
            }
          </div>
        </section>

        <section className="recommended-books">
          <h3>Third Party Search</h3><br />
          <div className="book-list">
            {
            tplBooks.map(book => {
              const coverUrl = `http://books-postgres-svc:3000/api/covers/` + book.coverId;
              return <div key={book.id} className="book" onClick={() => handleTplBookClick(book.id)}>
                <img src={coverUrl} alt="<No cover>" />
                <p>{book.title}</p>
              </div>;
            })
            }
          </div>
        </section>
      </div>
    </div>
  );
};

export default SearchPage;
