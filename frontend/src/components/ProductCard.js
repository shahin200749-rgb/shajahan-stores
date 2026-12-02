
import React from 'react';

function ProductCard({ product, addToCart }) {
  // Prevent crash if product data is missing
  if (!product) {
    return null;
  }

  const isOutOfStock = Number(product.stock) <= 0;

  const handleAddToCart = () => {
    if (typeof addToCart === 'function') {
      addToCart(product);
    }
  };

  return (
    <div className="product-card">
      <div className="product-image">
        <img
          src={product.image}
          alt={product.name || 'Product'}
          loading="lazy"
        />

        <span className="product-badge">
          {isOutOfStock ? 'Out of Stock' : 'Available'}
        </span>
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <div className="product-bottom">
          <div>
            <h4>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </h4>

            <small>
              {isOutOfStock
                ? 'Currently unavailable'
                : `Stock: ${product.stock}`}
            </small>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? 'Unavailable' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
