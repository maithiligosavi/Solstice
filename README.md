# Solstice Footwear — Full-Stack Setup & API Guide

## Project Structure

- `src/` — React + TypeScript + Tailwind CSS frontend
- `backend/` — Node.js + Express.js + MySQL (`mysql2`) backend
  - `backend/src/config/` — Environment & MySQL connection pool
  - `backend/src/models/` — Parameterized SQL queries (`users`, `enquiries`)
  - `backend/src/controllers/` — Auth & enquiry request handlers
  - `backend/src/middleware/` — JWT verification, validation, rate limiting, error handling
  - `backend/src/routes/` — Express route definitions
- `database.sql` — Complete MySQL database & table creation script (`footwear_store`)

---

## 1. MySQL Database Setup (MySQL Workbench)

1. Open **MySQL Workbench** and connect to your local MySQL Server (`127.0.0.1:3306`).
2. Go to **File → Open SQL Script...** and select `database.sql` from the project root.
3. Click the **Execute** (lightning bolt) icon to run the entire script.
4. Refresh the **Schemas** panel and confirm `footwear_store` appears with tables `users` and `enquiries`.

---

## 2. Backend Setup

1. Navigate to the backend folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Copy `backend/.env.example` to `backend/.env`:
   ```bash
   cp .env.example .env
   ```
3. Edit `backend/.env` with your MySQL credentials (`DB_USER`, `DB_PASSWORD`) and a strong random `JWT_SECRET`:
   ```env
   NODE_ENV=development
   PORT=5000
   FRONTEND_URL=http://localhost:5173

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=footwear_store
   DB_CONNECTION_LIMIT=10

   JWT_SECRET=your_long_random_secret_string
   JWT_EXPIRES_IN=1h
   COOKIE_NAME=solstice_token
   COOKIE_MAX_AGE_MS=3600000
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The server verifies the MySQL connection and required tables on startup and listens on `http://localhost:5000`.

---

## 3. Frontend Setup

1. From the project root, install dependencies (if not already installed):
   ```bash
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Vite proxies `/api/*` requests to `http://localhost:5000`.

---

## 4. API Endpoint Documentation

### `POST /api/auth/register`
Registers a new user with `bcrypt`-hashed password.
- **Body**: `{ fullName, email, phone, password, confirmPassword }`
- **Responses**:
  - `201 Created`: `{ success: true, message, user }` (excludes `password_hash`)
  - `400 Bad Request`: `{ success: false, message, errors }`
  - `409 Conflict`: `{ success: false, message, errors }` (duplicate email)

### `POST /api/auth/login`
Authenticates user credentials and sets an `HttpOnly` (`Secure` in production, `SameSite`) JWT cookie.
- **Body**: `{ email, password }`
- **Responses**:
  - `200 OK`: `{ success: true, message, user }`
  - `401 Unauthorized`: `{ success: false, message }`

### `POST /api/auth/logout`
Clears the authentication cookie.
- **Responses**:
  - `200 OK`: `{ success: true, message }`

### `GET /api/auth/me` (Protected)
Returns the currently authenticated user's profile.
- **Responses**:
  - `200 OK`: `{ success: true, user }`
  - `401 Unauthorized`: `{ success: false, message }`

### `POST /api/enquiries`
Submits a Contact Us enquiry. Associates `user_id` automatically if logged in, or stores `NULL` for guest enquiries.
- **Body**: `{ fullName, email, phone, subject, message }`
- **Responses**:
  - `201 Created`: `{ success: true, message, enquiry }`
  - `400 Bad Request`: `{ success: false, message, errors }`
