
import React, { useState } from 'react';
import API_URL from '../config';

function Cart({ cart, removeFromCart, clearCart }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const totalAmount = cart.reduce(
    (total, item) => total + Number(item.price),
    0
  );

  const placeOrder = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      setMessage('Please login before placing an order.');
      return;
    }

    if (cart.length === 0) {
      setMessage('Your cart is empty!');
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      const items = cart.map((item) => ({
        product_id: item.id,
        quantity: 1
      }));

      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ items })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Order failed!');
      }

      setMessage(
        `Order placed successfully! Order ID: ${data.orderId}`
      );

      clearCart();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="cart-section" id="cart">
      <div className="cart-heading">
        <p className="cart-tag">YOUR SHOPPING BAG</p>
        <h2>Shopping Cart 🛒</h2>
        <p>Review your selected products before checkout.</p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">🛍️</div>
          <h3>Your cart is empty!</h3>
          <p>Looks like you haven't added anything yet.</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item, index) => (
              <div
                className="cart-item"
                key={`${item.id}-${index}`}
              >
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </p>
                </div>

                <button
                  className="remove-button"
                  onClick={() => removeFromCart(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>

            <div className="cart-total">
              <span>Total Amount</span>
              <strong>
                ₹{totalAmount.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </strong>
            </div>

            <button
              className="checkout-button"
              onClick={placeOrder}
              disabled={loading}
            >
              {loading ? 'Placing Order...' : 'Place Order →'}
            </button>
          </div>
        </>
      )}

      {message && (
        <p className="cart-message" role="status">
          {message}
        </p>
      )}
    </section>
  );
}

export default Cart;
