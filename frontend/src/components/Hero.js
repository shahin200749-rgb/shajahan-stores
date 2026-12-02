
import React from 'react';

function Hero() {
  const handleShopNow = () => {
    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  return (
    <section className="hero">
      <div className="hero-content">
        <p className="hero-tag">WELCOME TO SHAJAHAN STORES</p>

        <h1>
          Discover Your
          <span> Perfect Style</span>
        </h1>

        <p className="hero-description">
          Explore amazing products at great prices.
          Your favourite shopping destination starts here.
        </p>

        <button className="shop-button" onClick={handleShopNow}>
          Shop Now →
        </button>
      </div>

      <div className="hero-image">
        <span>🛍️</span>
      </div>
    </section>
  );
}

export default Hero;
