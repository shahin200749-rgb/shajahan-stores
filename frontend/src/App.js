
import React, { useState, useEffect } from 'react';
import './App.css';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Products from './components/Products';
import Cart from './components/Cart';
import Register from './components/Register';
import Login from './components/Login';
import MyOrders from './components/MyOrders';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const updateUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem('user') || 'null'));
      } catch {
        setUser(null);
      }
    };

    window.addEventListener('auth-change', updateUser);
    window.addEventListener('storage', updateUser);

    return () => {
      window.removeEventListener('auth-change', updateUser);
      window.removeEventListener('storage', updateUser);
    };
  }, []);

  const addToCart = (product) => {
    setCart((previousCart) => [...previousCart, product]);
    alert(`${product.name} added to cart!`);
  };

  const removeFromCart = (indexToRemove) => {
    setCart((previousCart) =>
      previousCart.filter((item, index) => index !== indexToRemove)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="app">

      <Navbar cartCount={cart.length} />

      <Hero />

      <Products addToCart={addToCart} />

      <Cart
        cart={cart}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
      />

      <MyOrders />

      {isAdmin && <AdminDashboard />}

      <Register />

      <Login />

      <footer className="site-footer" id="contact">
        <div className="footer-content">
          <h2>
            Shajahan <span>Stores.</span>
          </h2>

          <p>
            Your favourite shopping destination.
            Discover quality products at amazing prices!
          </p>

          <div className="footer-links">
            <a href="/">Home</a>
            <a href="#products">Products</a>
            <a href="#cart">Shopping Cart</a>
            <a href="#login">Login</a>
          </div>

          <div className="footer-bottom">
            <p>
              © {new Date().getFullYear()} Shajahan Stores.
              All rights reserved.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
