# Assessment-1: JWT Authentication & User Authorization System

A complete backend implementation of a **User Authentication & Authorization System** using **Node.js, Express.js, MongoDB (via Mongoose), bcryptjs, and JSON Web Tokens (JWT)** following a clean **MVC (Model-View-Controller)** folder structure.

---

## 🌟 Features Implemented (25/25 Marks Output)

### 1. User Authentication (`/api/v1/auth`)
- **User Signup (`POST /api/v1/auth/signup`)**: Validates input fields, protects against duplicate email registrations, encrypts raw passwords via Mongoose pre-save hooks using `bcryptjs`, saves user in MongoDB, and issues a signed JWT token.
- **User Signin (`POST /api/v1/auth/signin`)**: Verifies credentials against encrypted hash, generates a secure JWT token, returns authenticated user details, and sets an HTTP-only authentication cookie.
- **User Logout (`POST /api/v1/auth/logout`)** *(Optional Requirement Included)*: Clears the authorization token cookie and cleanly logs out the authenticated session.

### 2. JWT Authorization & Custom Middleware (`middleware/auth.js`)
- **Custom Verify Token Middleware (`protect`)**: Reads JWT from `Authorization: Bearer <token>` header or `token` cookie.
- **Token Decoding**: Decodes cryptographic token signatures using `jsonwebtoken` and the secret key.
- **Context Attachment**: Fetches user details from MongoDB and attaches them directly to `req.user` for downstream controllers.
- **Route Protection**: Automatically intercepts unauthorized attempts and returns structured `401 Unauthorized` JSON responses.

### 3. Protected User Profile Management (`/api/v1/users`)
- **View Profile (`GET /api/v1/users/profile`)**: Returns logged-in user profile details cleanly.
- **Update Profile (`PUT /api/v1/users/profile`)**: Allows authenticated user to update their general information (`name`).
- **Update Email (`PUT /api/v1/users/email`)**: Validates and updates user email while ensuring no duplication occurs across database accounts.
- **Update Password (`PUT /api/v1/users/password`)** *(Optional Requirement Included)*: Authenticated user validates current password, encrypts new password, stores update in MongoDB, and re-issues a new JWT token.

### 4. MVC Architecture & Best Practices
- **Models (`models/User.js`)**: Clean Mongoose user schema with password encryption methods and JWT generation routines.
- **Controllers (`controllers/authController.js` & `userController.js`)**: Separation of business logic from routing layers.
- **Routes (`routes/authRoutes.js` & `userRoutes.js`)**: Express modular routing with explicit access level rules.
- **Config & Environment (`config/db.js`, `.env`)**: Secure management of connection secrets and environment variables using `dotenv`.
- **Global Error Handling (`middleware/errorHandler.js`)**: Intercepts Mongoose duplicate keys, bad object IDs, and JWT expiration errors to output human-readable JSON messages.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js & npm**: [https://nodejs.org](https://nodejs.org)
- **MongoDB**: Running locally on port `27017` OR a MongoDB Atlas cloud database URI.
- **Postman or Thunder Client**: For API manual testing.

### 2. Installation & Configuration
Dependencies have already been set up in `package.json`. If needed, reinstall via:
```bash
npm install
```

Configure your environment variables in `.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/jwt_auth_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
COOKIE_EXPIRE=30
```

### 3. Starting the Server
To run the standard server:
```bash
npm start
```
Or with automated reload during development using `nodemon`:
```bash
npm run dev
```

---

## 🧪 Automated Testing

A dedicated test suite has been implemented to test the complete lifecycle of all endpoints (Signup, Duplicate Checks, Signin, Middleware Denial, Profile Read, Name Update, Email Update, Password Update, and Logout):
```bash
node test_api.js
```

---

## 📡 REST API Reference (For Postman / Thunder Client)

Base API URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Description | Auth Required? | Sample Request Body |
| :--- | :--- | :--- | :---: | :--- |
| **POST** | `/auth/signup` | Register a new user | No | `{"name": "John Doe", "email": "john@example.com", "password": "password123"}` |
| **POST** | `/auth/signin` | Sign in & get JWT | No | `{"email": "john@example.com", "password": "password123"}` |
| **POST** | `/auth/logout` | Clear token cookie | **Yes** | None |
| **GET** | `/users/profile` | View user profile | **Yes** | None *(Include Header: `Authorization: Bearer <your_jwt>`)* |
| **PUT** | `/users/profile` | Update user name | **Yes** | `{"name": "John Updated"}` |
| **PUT** | `/users/email` | Update email address | **Yes** | `{"email": "john.updated@example.com"}` |
| **PUT** | `/users/password`| Update password | **Yes** | `{"currentPassword": "password123", "newPassword": "newPassword456"}` |
