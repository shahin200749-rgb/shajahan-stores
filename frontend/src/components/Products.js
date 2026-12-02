
import React, { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import API_URL from '../config';

function Products({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);

        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data = await response.json();

        console.log('Products API response:', data);

        if (!Array.isArray(data.products)) {
          throw new Error('Invalid products response');
        }

        setProducts(data.products.filter(product => product));
      } catch (err) {
        console.error('Products error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="products-section" id="products">
      <div className="section-heading">
        <span>OUR COLLECTION</span>
        <h2>Explore Our Products</h2>
        <p>Find your favourite products at Shajahan Stores.</p>
      </div>

      {loading && <p>Loading products...</p>}

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && (
        <div className="products-grid">
          {products.length > 0 ? (
            products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
              />
            ))
          ) : (
            <p>No products available.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default Products;
