# Shelfora - Smart Library Borrowing Management 📚

Shelfora is a modern SaaS product for smart library borrowing management, designed for students. It offers a complete full-stack MERN application focusing on a clean and polished UI, robust backend architecture, and seamless user experience.

![Shelfora Dashboard](placeholder-dashboard.png)

## 🌟 Features

- **Authentication:** Secure JWT-based login, signup, and profile management with hashed passwords (bcryptjs).
- **Books Repository:** Browse a curated collection of 20 classic books available for borrowing.
- **Smart Borrowing Flow:**
  - Borrow one book at a time (debt-free requirement).
  - Flexible borrow durations (up to 30 days).
  - Dynamic cost calculations based on `pricePerDay` and borrow duration.
- **Active Borrows Management:** Track currently borrowed books, initial costs, and due dates.
- **Automated Return System:** Input return dates, compute overdue fines dynamically based on `overduePerDay`, and finalize the transaction.
- **History & Payments Tracking:** Complete logs of borrowing history and a simulated payment system to clear pending debts.
- **Premium UI/UX:** Built with React, Tailwind CSS, Framer Motion, and Lucide Icons to provide a startup-grade dashboard experience.

## 🛠 Tech Stack

### Frontend
- React + Vite
- Tailwind CSS (for modern SaaS styling)
- React Router DOM (Routing)
- Axios (API Communication)
- Framer Motion (Subtle Animations)
- Sonner (Toast notifications)
- Lucide React (Icons)

### Backend
- Node.js & Express.js
- MongoDB & Mongoose (Database & ODM)
- JSON Web Token (JWT) (Authentication)
- Bcrypt.js (Password Hashing)

## 📁 Folder Structure

```
Shelfora/
│
├── client/                 # Frontend React Application
│   ├── src/
│   │   ├── api/            # Axios interceptors configuration
│   │   ├── components/     # UI Components
│   │   ├── context/        # Context API (Auth Context)
│   │   ├── layouts/        # Application layouts (Auth/Main)
│   │   ├── pages/          # Individual Page components
│   │   ├── App.jsx         # App routing
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Tailwind entry and custom classes
│   ├── package.json
│   └── vite.config.js
│
├── server/                 # Backend Node.js/Express Application
│   ├── src/
│   │   ├── config/         # MongoDB setup
│   │   ├── constants/      # Status enums
│   │   ├── controllers/    # Route controllers and logic
│   │   ├── data/           # Predefined 20 books data
│   │   ├── middleware/     # Auth and Error handlers
│   │   ├── models/         # Mongoose models (User, Borrow, Payment)
│   │   ├── routes/         # Express routes
│   │   ├── utils/          # Reusable error handling & response formatting
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # Server entry point
│   └── package.json
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB running locally or remotely

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/Shelfora.git
cd Shelfora
```

### 2. Backend Setup
```bash
cd server
npm install
```
Configure your Environment variables by renaming `.env.example` to `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/shelfora
JWT_SECRET=super_secret_jwt_key_shelfora
JWT_EXPIRES_IN=10d
NODE_ENV=development
```
Start the backend server:
```bash
npm run start
```

### 3. Frontend Setup
```bash
cd client
npm install
```
Configure your Environment variables by renaming `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend server:
```bash
npm run dev
```

## 🌐 API Overview

### Authentication
- `POST /api/auth/signup` - Register a new student
- `POST /api/auth/login` - Authenticate and get JWT token
- `GET /api/auth/profile` - Fetch current user profile

### Books
- `GET /api/books` - Retrieve all available books
- `GET /api/books/:bookId` - Retrieve a specific book

### Borrowing
- `POST /api/borrow/validate` - Check eligibility (no active debt/borrows)
- `POST /api/borrow/calculate` - Calculate cost before borrowing
- `POST /api/borrow` - Submit borrow request
- `GET /api/borrows/active` - Get user's active borrows
- `GET /api/borrows/:borrowId/summary` - Get cost summary for return
- `POST /api/borrows/:borrowId/submit` - Process book return and generate payment
- `GET /api/borrows/history` - Get user's complete borrowing history

### Payments
- `GET /api/payments/history` - View all pending and paid payments
- `POST /api/payments/:paymentId/pay` - Simulate payment completion

### Dashboard
- `GET /api/dashboard/summary` - Retrieve statistics (active borrows, balance, history)

## 🔑 Sample Credentials
You can sign up directly through the app, but if you need a quick test account:
- **Email:** yash@gmail.com
- **Password:** 123456
---
Built with ❤️ for modern library management.
