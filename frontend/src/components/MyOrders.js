
import React, { useEffect, useState } from 'react';
import API_URL from '../config';

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem('token');

            if (!token) {
                setMessage('Please login to view your orders.');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/api/my-orders`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to fetch orders.');
                }

                setOrders(data.orders || []);
            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    // GROUP PRODUCTS BY ORDER ID
    const groupedOrders = Object.values(
        orders.reduce((groups, item) => {
            if (!groups[item.orderId]) {
                groups[item.orderId] = {
                    orderId: item.orderId,
                    status: item.status,
                    total_amount: item.total_amount,
                    created_at: item.created_at,
                    items: []
                };
            }

            groups[item.orderId].items.push(item);

            return groups;
        }, {})
    );

    return (
        <section className="my-orders-section">

            <div className="orders-heading">
                <span className="orders-tag">YOUR SHOPPING HISTORY</span>
                <h2>My Orders <span>📦</span></h2>
                <p>Track your purchases and check your order details.</p>
            </div>

            {loading && (
                <div className="orders-message">
                    <p>Loading your orders...</p>
                </div>
            )}

            {!loading && message && (
                <div className="orders-message">
                    <p>{message}</p>
                </div>
            )}

            {!loading && !message && groupedOrders.length === 0 && (
                <div className="empty-orders">
                    <div className="empty-orders-icon">🛍️</div>
                    <h3>No orders yet!</h3>
                    <p>Your shopping journey starts here.</p>
                </div>
            )}

            {!loading && !message && groupedOrders.length > 0 && (
                <div className="orders-list">

                    {groupedOrders.map(order => (
                        <div
                            className="order-card"
                            key={order.orderId}
                        >

                            <div className="order-card-header">
                                <div>
                                    <span className="order-label">ORDER ID</span>
                                    <h3>#{order.orderId}</h3>
                                </div>

                                <span className={`order-status ${String(order.status).toLowerCase()}`}>
                                    {order.status}
                                </span>
                            </div>

                            <div className="order-products-list">

                                {order.items.map((item, index) => (
                                    <div
                                        className="order-product"
                                        key={`${item.product_id}-${index}`}
                                    >
                                        <div className="order-product-icon">
                                            🛒
                                        </div>

                                        <div className="order-product-details">
                                            <span className="order-label">
                                                PRODUCT
                                            </span>

                                            <h4>
                                                {item.productName || 'Product unavailable'}
                                            </h4>

                                            <div className="order-details-grid">

                                                <div>
                                                    <span className="order-label">
                                                        QUANTITY
                                                    </span>
                                                    <p>{item.quantity}</p>
                                                </div>

                                                <div>
                                                    <span className="order-label">
                                                        PRICE
                                                    </span>
                                                    <p>
                                                        ₹{Number(item.price).toFixed(2)}
                                                    </p>
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                ))}

                            </div>

                            <div className="order-total-section">
                                <span className="order-label">
                                    TOTAL AMOUNT
                                </span>

                                <p className="order-total">
                                    ₹{Number(order.total_amount).toFixed(2)}
                                </p>
                            </div>

                            <div className="order-date">
                                <span>📅</span>
                                <p>
                                    {new Date(order.created_at).toLocaleString()}
                                </p>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </section>
    );
}

export default MyOrders;
