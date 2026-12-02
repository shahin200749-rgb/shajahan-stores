
import React, { useState, useEffect } from 'react';

function Navbar({ cartCount }) {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  );

  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(Boolean(localStorage.getItem('token')));
    };

    window.addEventListener('auth-change', checkLogin);
    window.addEventListener('storage', checkLogin);

    return () => {
      window.removeEventListener('auth-change', checkLogin);
      window.removeEventListener('storage', checkLogin);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setIsLoggedIn(false);

    window.dispatchEvent(new Event('auth-change'));

    alert('Logged out successfully!');
  };

  const handleLogin = () => {
    document.getElementById('login')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  return (
    <nav className="navbar">
      <h2 className="logo">
        Shajahan <span>Stores.</span>
      </h2>

      <div className="nav-links">
        <a href="/">Home</a>
        <a href="#products">Products</a>
        <a href="#products">Categories</a>
        <a href="#contact">Contact</a>
      </div>

      <div className="nav-actions">
        {isLoggedIn ? (
          <button onClick={handleLogout}>Logout</button>
        ) : (
          <button onClick={handleLogin}>Login</button>
        )}

        <button className="cart-button">
          Cart 🛒 ({cartCount})
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
