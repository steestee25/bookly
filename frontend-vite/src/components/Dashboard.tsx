import { useNavigate } from 'react-router-dom';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard = ({ onLogout }: DashboardProps) => {
  const navigate = useNavigate();

  const handleBookClick = (bookId: string) => {
    navigate(`/book/${bookId}`);
  };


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
          <input type="text" placeholder="Search books..." />
          <button>Search</button>
        </div>
        <div className="logout">
          <button onClick={onLogout}>Log Out</button>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="user-collection">
          <h3>Your Collection</h3><br></br>
          <div className="book-list">
            <div className="book" onClick={() => handleBookClick('Book1')}>
              <img src="./src/books_images/book1.jpg" alt="Book 1" />
              <p>Book 1</p>
            </div>
            <div className="book" onClick={() => handleBookClick('Book2')}>
              <img src="./src/books_images/book2.jpg" alt="Book 2" />
              <p>Book 2</p>
            </div>
            <div className="book" onClick={() => handleBookClick('Book3')}>
              <img src="./src/books_images/book3.jpg" alt="Book 3" />
              <p>Book 3</p>
            </div>
          </div>
        </section>

        <section className="recommended-books">
          <h3>Recommended for You</h3><br></br>
          <div className="book-list">
            <div className="book" onClick={() => handleBookClick('Recommended1')}>
              <img src="./src/books_images/reccomended1.jpg" alt="Recommended 1" />
              <p>Recommended 1</p>
            </div>
            <div className="book" onClick={() => handleBookClick('Recommended2')}>
              <img src="./src/books_images/reccomended2.jpg" alt="Recommended 2" />
              <p>Recommended 2</p>
            </div>
            <div className="book" onClick={() => handleBookClick('Recommended3')}>
              <img src="./src/books_images/reccomended3.jpg" alt="Recommended 3" />
              <p>Recommended 3</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;