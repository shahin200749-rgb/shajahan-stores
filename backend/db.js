
const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 4000,

    ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 5,

    // Avoid keeping idle connections that TiDB may close
    maxIdle: 0,
    idleTimeout: 10000,

    queueLimit: 0,
    connectTimeout: 30000,

    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Test database connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed:', err.message);
        return;
    }

    console.log('TiDB Database connected successfully!');
    connection.release();
});

module.exports = db;
