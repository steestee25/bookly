import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import BookPage from './components/BookPage';
import SearchPage from './components/SearchPage';
import TokenWorker from "./workers/token?worker";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const worker = new TokenWorker();

  worker.onmessage = (e) => {
    const token = e.data.token;
    if (sessionStorage.getItem('authToken')) {
      sessionStorage.setItem('authToken', token);
    }
  }

  useEffect(() => {
    sessionStorage;
    const token = sessionStorage.getItem('authToken');
    if (token) {
      worker.postMessage({token: token});
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (token: string) => {
    sessionStorage.setItem('authToken', token);
    worker.postMessage({token: token});
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('username');
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/signup"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup />}
        />
        <Route
          path="/dashboard"
          element={isAuthenticated ? <Dashboard onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/book/:bookId"
          element={isAuthenticated ? <BookPage onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/search"
          element={isAuthenticated ? <SearchPage onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="*"
          element={isAuthenticated ? <Dashboard onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </Router>
  );
};

export default App;
