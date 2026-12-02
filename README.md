
# Shajahan Stores – E-Commerce Web Application

A full-stack E-Commerce web application developed using React.js, Node.js, Express.js, and TiDB.

## About the Project

Shajahan Stores is an online shopping application where users can browse products, add items to their cart, place orders, and track their orders. Admins can manage products and customer orders through an admin dashboard.

## Technologies Used

### Frontend
- React.js
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcryptjs

### Database
- TiDB Cloud (MySQL compatible)

## Features

### User
- User Registration and Login
- Secure Password Hashing
- Browse Products
- Add Products to Cart
- Place Orders
- View My Orders
- Track Order Status

### Admin
- Admin Login
- Admin Dashboard
- Add Products
- Edit Products
- Delete Products (subject to order history constraints)
- Manage Customer Orders
- Update Order Status
- Manage Product Stock

## Project Structure

    shajahan-stores/
    ├── backend/
    │   ├── middleware/
    │   ├── db.js
    │   ├── server.js
    │   └── package.json
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   └── package.json
    └── .gitignore

## Installation and Setup

### 1. Clone the Repository

    git clone https://github.com/shahin200749-rgb/shajahan-stores.git

### 2. Backend Setup

    cd shajahan-stores/backend
    npm install

Create a `.env` file with your own database configuration and JWT secret.

Start the backend:

    npm run dev

### 3. Frontend Setup

Open another terminal:

    cd shajahan-stores/frontend
    npm install
    npm start

Frontend: http://localhost:3000

Backend: http://localhost:5000

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Admin routes are protected.
- Environment variables are excluded from Git.

## Developer

**Shahin Shajahan**

GitHub: https://github.com/shahin200749-rgb

---

Developed as a Full Stack E-Commerce Web Application internship project.
