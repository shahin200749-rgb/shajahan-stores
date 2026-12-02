
import React, { useEffect, useState, useCallback } from 'react';
import API_URL from '../config';

function AdminDashboard() {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        image: '',
        stock: ''
    });

    const token = localStorage.getItem('token');

    // SHOW MESSAGE
    const showMessage = (text, type = 'success') => {
        setMessage(text);
        setMessageType(type);
    };

    // FETCH PRODUCTS
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/products`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch products');
            }

            setProducts(data.products || []);
        } catch (error) {
            showMessage(error.message, 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    // FETCH CUSTOMER ORDERS
    const fetchOrders = useCallback(async () => {
        try {
            setOrdersLoading(true);

            const response = await fetch(`${API_URL}/api/admin/orders`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch orders');
            }

            setOrders(data.orders || []);
        } catch (error) {
            showMessage(error.message, 'error');
        } finally {
            setOrdersLoading(false);
        }
    }, [token]);

    // LOAD DATA
    useEffect(() => {
        fetchProducts();
        fetchOrders();
    }, [fetchProducts, fetchOrders]);

    // HANDLE FORM INPUT
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // RESET FORM
    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            image: '',
            stock: ''
        });

        setEditingId(null);
    };

    // ADD OR UPDATE PRODUCT
    const handleSubmit = async (e) => {
        e.preventDefault();
        showMessage('');

        const productData = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            price: Number(formData.price),
            image: formData.image.trim(),
            stock: Number(formData.stock)
        };

        if (
            !productData.name ||
            !productData.description ||
            !formData.price ||
            formData.stock === '' ||
            !Number.isFinite(productData.price) ||
            productData.price <= 0 ||
            !Number.isInteger(productData.stock) ||
            productData.stock < 0
        ) {
            showMessage('Please enter valid product details.', 'error');
            return;
        }

        try {
            setSaving(true);

            const url = editingId
                ? `${API_URL}/api/admin/products/${editingId}`
                : `${API_URL}/api/admin/products`;

            const response = await fetch(url, {
                method: editingId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(productData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Product operation failed');
            }

            showMessage(data.message);
            resetForm();
            await fetchProducts();

        } catch (error) {
            showMessage(error.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    // EDIT PRODUCT
    const handleEdit = (product) => {
        setEditingId(product.id);

        setFormData({
            name: product.name || '',
            description: product.description || '',
            price: product.price || '',
            image: product.image || '',
            stock: product.stock ?? ''
        });

        document.getElementById('admin-product-form')
            ?.scrollIntoView({ behavior: 'smooth' });
    };

    // DELETE PRODUCT
    const handleDelete = async (productId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this product?'
        );

        if (!confirmed) return;

        showMessage('');

        try {
            const response = await fetch(
                `${API_URL}/api/admin/products/${productId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 409) {
                showMessage(
                    'This product cannot be deleted because it is linked to existing orders. You can set its stock to 0 instead.',
                    'error'
                );
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete product');
            }

            showMessage('Product deleted successfully!');
            await fetchProducts();

        } catch (error) {
            showMessage(error.message || 'Unable to delete product.', 'error');
        }
    };

    // UPDATE ORDER STATUS
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            const response = await fetch(
                `${API_URL}/api/admin/orders/${orderId}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update order status');
            }

            showMessage(data.message);
            await fetchOrders();

        } catch (error) {
            showMessage(error.message, 'error');
        }
    };

    // GROUP ORDER ITEMS BY ORDER ID
    const groupedOrders = Object.values(
        orders.reduce((groups, item) => {
            if (!groups[item.orderId]) {
                groups[item.orderId] = {
                    orderId: item.orderId,
                    customerName: item.customerName,
                    total_amount: item.total_amount,
                    status: item.status,
                    created_at: item.created_at,
                    items: []
                };
            }

            if (item.product_id !== null) {
                groups[item.orderId].items.push(item);
            }

            return groups;
        }, {})
    );

    return (
        <section className="admin-dashboard">

            <h2>Admin Dashboard ⚙️</h2>
            <p>Welcome to Shajahan Stores Admin Panel!</p>

            {message && (
                <p
                    className="admin-message"
                    role="alert"
                    style={{
                        color: messageType === 'error' ? '#c62828' : '#287a52',
                        background: messageType === 'error' ? '#ffebee' : '#e8f5e9',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        margin: '15px 0'
                    }}
                >
                    {message}
                </p>
            )}

            {/* ADD / EDIT PRODUCT */}
            <div className="admin-product-form" id="admin-product-form">

                <h3>
                    {editingId ? '✏️ Edit Product' : '➕ Add New Product'}
                </h3>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        name="name"
                        placeholder="Product Name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="description"
                        placeholder="Product Description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="number"
                        name="price"
                        placeholder="Product Price"
                        min="0.01"
                        step="0.01"
                        value={formData.price}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="image"
                        placeholder="Product Image URL"
                        value={formData.image}
                        onChange={handleChange}
                    />

                    <input
                        type="number"
                        name="stock"
                        placeholder="Available Stock"
                        min="0"
                        step="1"
                        value={formData.stock}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={saving}>
                        {saving
                            ? 'Please wait...'
                            : editingId
                                ? 'Update Product'
                                : 'Add Product'}
                    </button>

                    {editingId && (
                        <button type="button" onClick={resetForm}>
                            Cancel Edit
                        </button>
                    )}

                </form>
            </div>

            {/* MANAGE PRODUCTS */}
            <div className="admin-product-list">

                <h3>📦 Manage Products</h3>

                {loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products available.</p>
                ) : (
                    <div className="admin-products-grid">

                        {products.map(product => (
                            <div className="admin-product-card" key={product.id}>

                                {product.image && (
                                    <img src={product.image} alt={product.name} />
                                )}

                                <h4>{product.name}</h4>
                                <p>{product.description}</p>
                                <p>Price: ₹{product.price}</p>
                                <p>Stock: {product.stock}</p>

                                <button
                                    type="button"
                                    onClick={() => handleEdit(product)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(product.id)}
                                >
                                    Delete
                                </button>

                            </div>
                        ))}

                    </div>
                )}

            </div>

            {/* MANAGE CUSTOMER ORDERS */}
            <div className="admin-order-section">

                <h3>🛒 Manage Customer Orders</h3>

                {ordersLoading ? (
                    <p>Loading orders...</p>
                ) : groupedOrders.length === 0 ? (
                    <p>No customer orders available.</p>
                ) : (
                    <div className="admin-orders-list">

                        {groupedOrders.map(order => (

                            <div className="admin-order-card" key={order.orderId}>

                                <h4>Order #{order.orderId}</h4>

                                <p>
                                    <strong>Customer:</strong> {order.customerName}
                                </p>

                                <p>
                                    <strong>Date:</strong>{' '}
                                    {new Date(order.created_at).toLocaleString()}
                                </p>

                                <h5>Ordered Products</h5>

                                {order.items.map((item, index) => (
                                    <p key={`${item.product_id}-${index}`}>
                                        {item.productName || 'Product unavailable'}
                                        {' '} - Qty: {item.quantity}
                                        {' '} - ₹{item.price}
                                    </p>
                                ))}

                                <p>
                                    <strong>Total:</strong> ₹{order.total_amount}
                                </p>

                                <p>
                                    <strong>Current Status:</strong> {order.status}
                                </p>

                                <label>Update Order Status:</label>

                                <select
                                    value={order.status}
                                    onChange={(e) =>
                                        handleStatusChange(order.orderId, e.target.value)
                                    }
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>

                            </div>

                        ))}

                    </div>
                )}

            </div>

        </section>
    );
}

export default AdminDashboard;
