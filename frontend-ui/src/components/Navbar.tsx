import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  onLogout: () => void;
}

const Navbar = ({ onLogout }: NavbarProps) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleSearchClick = (query: string) => {
    if (query.trim() !== '') {
      navigate(`/search?q=${query}`);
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
        <input 
          type="text" 
          placeholder="Search books..." 
          value={searchQuery}
          onChange={handleSearchChange}
        />
        <button 
          onClick={() => handleSearchClick(searchQuery)}
          disabled={searchQuery.trim() === ''}
        >
          Search
        </button>
      </div>
      <div className="logout">
        <button onClick={onLogout}>Log Out</button>
      </div>
    </header>
  );
};

export default Navbar;
