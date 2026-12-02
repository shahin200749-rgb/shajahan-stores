
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const db = require('./db');
const verifyToken = require('./middleware/auth');

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// ADMIN AUTHENTICATION
const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({
                message: 'Access denied. Admin only!'
            });
        }
        next();
    });
};

// HOME
app.get('/', (req, res) => {
    res.send('E-Commerce API is running successfully!');
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
    res.json({
        message: 'E-Commerce Backend is healthy!',
        status: 'OK'
    });
});

// DATABASE TEST
app.get('/api/db-test', (req, res) => {
    db.query('SELECT 1 AS test', (err, results) => {
        if (err) {
            console.error('Database test error:', err);
            return res.status(500).json({
                message: 'Database connection failed'
            });
        }

        res.json({
            message: 'Database connected successfully!',
            result: results
        });
    });
});

// REGISTER API
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
        return res.status(400).json({
            message: 'Please fill all fields'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: 'Password must contain at least 6 characters'
        });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
        return res.status(400).json({
            message: 'Name and email cannot be empty'
        });
    }

    db.query(
        'SELECT id FROM users WHERE email = ?',
        [cleanEmail],
        async (err, results) => {
            if (err) {
                console.error('Email check error:', err);
                return res.status(500).json({
                    message: 'Database error'
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    message: 'Email already registered'
                });
            }

            try {
                const hashedPassword = await bcrypt.hash(password, 10);

                db.query(
                    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                    [cleanName, cleanEmail, hashedPassword],
                    (insertError, result) => {
                        if (insertError) {
                            console.error('Registration error:', insertError);
                            return res.status(500).json({
                                message: 'Registration failed'
                            });
                        }

                        res.status(201).json({
                            message: 'Registration successful!',
                            userId: result.insertId
                        });
                    }
                );
            } catch (error) {
                console.error('Password hashing error:', error);
                res.status(500).json({
                    message: 'Password processing failed'
                });
            }
        }
    );
});

// LOGIN API
app.post('/api/login', (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({
            message: 'Please enter email and password'
        });
    }

    const cleanEmail = email.trim().toLowerCase();

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [cleanEmail],
        async (err, results) => {
            if (err) {
                console.error('Login database error:', err);
                return res.status(500).json({
                    message: 'Database error'
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: 'Invalid email or password'
                });
            }

            const user = results[0];

            try {
                const isMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!isMatch) {
                    return res.status(401).json({
                        message: 'Invalid email or password'
                    });
                }

                const token = jwt.sign(
                    {
                        id: user.id,
                        email: user.email,
                        role: user.role
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: '1d' }
                );

                return res.status(200).json({
                    message: 'Login successful!',
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });
            } catch (error) {
                console.error('Login error:', error);
                res.status(500).json({
                    message: 'Login failed'
                });
            }
        }
    );
});

// GET ALL PRODUCTS
app.get('/api/products', (req, res) => {
    db.query(
        'SELECT * FROM products ORDER BY id DESC',
        (err, results) => {
            if (err) {
                console.error('Products fetch error:', err);
                return res.status(500).json({
                    message: 'Failed to fetch products'
                });
            }

            res.status(200).json({
                message: 'Products fetched successfully!',
                products: results
            });
        }
    );
});

// ================= ADMIN PRODUCT APIs =================

// ADD PRODUCT
app.post('/api/admin/products', verifyAdmin, (req, res) => {
    const { name, description, price, image, stock } = req.body || {};

    if (
        typeof name !== 'string' || !name.trim() ||
        typeof description !== 'string' || !description.trim() ||
        price === undefined || stock === undefined ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
    ) {
        return res.status(400).json({
            message: 'Please enter valid product details'
        });
    }

    const sql = `
        INSERT INTO products (name, description, price, image, stock)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name.trim(),
            description.trim(),
            Number(price),
            image || '',
            Number(stock)
        ],
        (err, result) => {
            if (err) {
                console.error('Add product error:', err);
                return res.status(500).json({
                    message: 'Failed to add product'
                });
            }

            res.status(201).json({
                message: 'Product added successfully!',
                productId: result.insertId
            });
        }
    );
});

// EDIT PRODUCT
app.put('/api/admin/products/:id', verifyAdmin, (req, res) => {
    const { name, description, price, image, stock } = req.body || {};
    const productId = Number(req.params.id);

    if (
        !Number.isInteger(productId) || productId <= 0 ||
        typeof name !== 'string' || !name.trim() ||
        typeof description !== 'string' || !description.trim() ||
        price === undefined || stock === undefined ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
    ) {
        return res.status(400).json({
            message: 'Please enter valid product details'
        });
    }

    const sql = `
        UPDATE products
        SET name = ?, description = ?, price = ?, image = ?, stock = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            name.trim(),
            description.trim(),
            Number(price),
            image || '',
            Number(stock),
            productId
        ],
        (err, result) => {
            if (err) {
                console.error('Edit product error:', err);
                return res.status(500).json({
                    message: 'Failed to update product'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            res.json({
                message: 'Product updated successfully!'
            });
        }
    );
});

// DELETE PRODUCT
app.delete('/api/admin/products/:id', verifyAdmin, (req, res) => {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({
            message: 'Invalid product ID'
        });
    }

    db.query(
        'DELETE FROM products WHERE id = ?',
        [productId],
        (err, result) => {
            if (err) {
                console.error('Delete product error:', err);

                if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                    return res.status(409).json({
                        message: 'This product is linked to existing orders and cannot be deleted.'
                    });
                }

                return res.status(500).json({
                    message: 'Failed to delete product'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            res.json({
                message: 'Product deleted successfully!'
            });
        }
    );
});

// ================= ADMIN ORDER APIs =================

// GET ALL CUSTOMER ORDERS
// CUSTOMER EMAIL INTENTIONALLY EXCLUDED
app.get('/api/admin/orders', verifyAdmin, (req, res) => {
    const sql = `
        SELECT
            o.id AS orderId,
            o.total_amount,
            o.status,
            o.created_at,
            u.id AS userId,
            u.name AS customerName,
            oi.product_id,
            oi.quantity,
            oi.price,
            p.name AS productName
        FROM orders o
        JOIN users u ON o.user_id = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        ORDER BY o.created_at DESC, o.id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Admin orders fetch error:', err);
            return res.status(500).json({
                message: 'Failed to fetch customer orders'
            });
        }

        res.status(200).json({
            message: 'All orders fetched successfully!',
            orders: results
        });
    });
});

// UPDATE ORDER STATUS
app.put('/api/admin/orders/:id/status', verifyAdmin, (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body || {};

    const allowedStatuses = [
        'Pending',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled'
    ];

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            message: 'Invalid order ID'
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: 'Invalid order status'
        });
    }

    db.query(
        'SELECT id FROM orders WHERE id = ?',
        [orderId],
        (checkError, results) => {
            if (checkError) {
                console.error('Order check error:', checkError);
                return res.status(500).json({
                    message: 'Database error'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: 'Order not found'
                });
            }

            db.query(
                'UPDATE orders SET status = ? WHERE id = ?',
                [status, orderId],
                (updateError) => {
                    if (updateError) {
                        console.error('Order status update error:', updateError);
                        return res.status(500).json({
                            message: 'Failed to update order status'
                        });
                    }

                    res.json({
                        message: 'Order status updated successfully!',
                        orderId,
                        status
                    });
                }
            );
        }
    );
});

// ================= CUSTOMER ORDER APIs =================

// CREATE ORDER
app.post('/api/orders', verifyToken, (req, res) => {
    const { items } = req.body || {};
    const userId = req.user.id;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: 'Your cart is empty'
        });
    }

    for (const item of items) {
        if (
            !Number.isInteger(Number(item.product_id)) ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.product_id) <= 0 ||
            Number(item.quantity) <= 0
        ) {
            return res.status(400).json({
                message: 'Invalid product or quantity'
            });
        }
    }

    db.getConnection((connectionError, connection) => {
        if (connectionError) {
            console.error('Order connection error:', connectionError);
            return res.status(500).json({
                message: 'Database connection failed'
            });
        }

        connection.beginTransaction((transactionError) => {
            if (transactionError) {
                connection.release();
                return res.status(500).json({
                    message: 'Could not start order transaction'
                });
            }

            const productIds = items.map(item => Number(item.product_id));
            const placeholders = productIds.map(() => '?').join(',');

            connection.query(
                `SELECT id, price, stock FROM products
                 WHERE id IN (${placeholders}) FOR UPDATE`,
                productIds,
                (productError, products) => {
                    if (productError) {
                        return connection.rollback(() => {
                            connection.release();
                            res.status(500).json({
                                message: 'Could not verify products'
                            });
                        });
                    }

                    if (products.length !== new Set(productIds).size) {
                        return connection.rollback(() => {
                            connection.release();
                            res.status(400).json({
                                message: 'One or more products were not found'
                            });
                        });
                    }

                    let totalAmount = 0;
                    const orderItems = [];

                    for (const item of items) {
                        const product = products.find(
                            p => p.id === Number(item.product_id)
                        );

                        const quantity = Number(item.quantity);

                        if (product.stock < quantity) {
                            return connection.rollback(() => {
                                connection.release();
                                res.status(400).json({
                                    message: `Insufficient stock for product ID ${product.id}`
                                });
                            });
                        }

                        const price = Number(product.price);
                        totalAmount += price * quantity;

                        orderItems.push({
                            product_id: product.id,
                            quantity,
                            price
                        });
                    }

                    connection.query(
                        `INSERT INTO orders (user_id, total_amount, status)
                         VALUES (?, ?, 'Pending')`,
                        [userId, totalAmount],
                        (orderError, orderResult) => {
                            if (orderError) {
                                return connection.rollback(() => {
                                    connection.release();
                                    console.error('Order error:', orderError);
                                    res.status(500).json({
                                        message: 'Order creation failed'
                                    });
                                });
                            }

                            const orderId = orderResult.insertId;

                            const insertItems = (index) => {
                                if (index >= orderItems.length) {
                                    return connection.commit((commitError) => {
                                        if (commitError) {
                                            return connection.rollback(() => {
                                                connection.release();
                                                res.status(500).json({
                                                    message: 'Order could not be completed'
                                                });
                                            });
                                        }

                                        connection.release();

                                        return res.status(201).json({
                                            message: 'Order placed successfully!',
                                            orderId,
                                            totalAmount
                                        });
                                    });
                                }

                                const item = orderItems[index];

                                connection.query(
                                    `INSERT INTO order_items
                                     (order_id, product_id, quantity, price)
                                     VALUES (?, ?, ?, ?)`,
                                    [
                                        orderId,
                                        item.product_id,
                                        item.quantity,
                                        item.price
                                    ],
                                    (itemError) => {
                                        if (itemError) {
                                            return connection.rollback(() => {
                                                connection.release();
                                                res.status(500).json({
                                                    message: 'Could not save order items'
                                                });
                                            });
                                        }

                                        connection.query(
                                            `UPDATE products
                                             SET stock = stock - ?
                                             WHERE id = ?`,
                                            [item.quantity, item.product_id],
                                            (stockError) => {
                                                if (stockError) {
                                                    return connection.rollback(() => {
                                                        connection.release();
                                                        res.status(500).json({
                                                            message: 'Stock update failed'
                                                        });
                                                    });
                                                }

                                                insertItems(index + 1);
                                            }
                                        );
                                    }
                                );
                            };

                            insertItems(0);
                        }
                    );
                }
            );
        });
    });
});

// GET MY ORDERS
app.get('/api/my-orders', verifyToken, (req, res) => {
    const userId = req.user.id;

    const sql = `
        SELECT
            o.id AS orderId,
            o.total_amount,
            o.status,
            o.created_at,
            oi.product_id,
            oi.quantity,
            oi.price,
            p.name AS productName
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE o.user_id = ?
        ORDER BY o.created_at DESC, o.id DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error('My orders fetch error:', err);
            return res.status(500).json({
                message: 'Failed to fetch your orders'
            });
        }

        res.status(200).json({
            message: 'Orders fetched successfully!',
            orders: results
        });
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
