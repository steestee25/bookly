import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  onLogout: () => void;
}

const Navbar = ({ onLogout }: NavbarProps) => {
  const navigate = useNavigate();

  return (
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
  );
};

export default Navbar;