import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  onLogout: () => void;
}

const Navbar = ({ onLogout }: NavbarProps) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleSearchClick = () => {
    if (searchQuery.trim() !== '') {
      navigate(`/search?q=${searchQuery}`);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <header className="navbar">
      <div className="home-icon" onClick={() => navigate('/')}>
        <i className="material-symbols-rounded">home</i>
      </div>
      <div className="profile">
        <span>User Profile</span>
      </div>
      <div className="search-bar">
        <form className="login-form" onSubmit={handleSearchClick}>
          <input type="text" name="q" placeholder="Search books..." value={searchQuery} onChange={handleSearchChange} />
          <button type="submit" disabled={searchQuery.trim() === ''}>
            Search
          </button>
        </form>
      </div>
      <div className="logout">
        <button onClick={onLogout}>Log Out</button>
      </div>
    </header>
  );
};

export default Navbar;
