# Ripple Backend API

Express + MongoDB REST API for the **Ripple** social platform.

## Features

- **Express 5** application with ES modules (`"type": "module"`)
- **Security & Utilities**: `helmet` headers, `cors` cross-origin protection, `morgan` HTTP request logging, `express-rate-limit`
- **Database**: Mongoose ODM with automated connection lifecycle management
- **Environment Validation**: Strict runtime validation of all required environment variables with informative exit messages
- **Robust Error Handling**: Standardized JSON responses `{ message }` handling Mongoose validation errors (400), duplicate keys (409), and invalid ObjectIds (400)
- **Health Check**: `GET /api/health` providing service status and database connectivity

---

## Directory Structure

```text
backend/
├── .env.example            # Environment variables template
├── .gitignore              # Ignores node_modules and .env
├── package.json            # Scripts & dependencies
└── src/
    ├── app.js              # Express app configuration & middleware
    ├── server.js           # Server entry point & DB bootstrap
    ├── config/
    │   ├── db.js           # Mongoose connection
    │   └── env.js          # Environment variable loading & validation
    ├── controllers/        # Route controllers (to be added)
    ├── middleware/
    │   ├── errorHandler.js # Global JSON error handler
    │   └── notFound.js     # 404 handler
    ├── models/             # Mongoose schemas (to be added)
    ├── routes/
    │   └── index.js        # API route index & /api/health
    ├── scripts/            # Database seed and maintenance scripts
    ├── services/           # Business logic & services
    └── utils/
        ├── ApiError.js     # Custom error class with status code
        └── asyncHandler.js # Async route wrapper
```

---

## Environment Variables

Copy `.env.example` to `.env` in the `backend/` directory:

```bash
cp .env.example .env
```

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | Port the Express server listens on | `5000` |
| `MONGO_URI` | MongoDB connection connection string | `mongodb://localhost:27017/ripple` |
| `JWT_SECRET` | Secret key for signing JSON Web Tokens | `your_jwt_secret_key_here` |
| `JWT_EXPIRES_IN` | Expiration duration for JWTs | `7d` |
| `CLIENT_URL` | Allowed origin URL for CORS requests | `http://localhost:5173` |

---

## Setup & Running

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Ensure `.env` exists with all required variables defined:

```bash
# Verify .env has PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL
```

### 3. Development Server

Runs the server with `nodemon` for auto-restart on file changes:

```bash
npm run dev
```

### 4. Production Start

Runs the server with standard Node.js:

```bash
npm start
```

---

## API Endpoints

### Health Check

```http
GET /api/health
```

**Response:**
```json
{
  "status": "ok",
  "db": "connected",
  "time": "2026-10-28T16:55:00.000Z"
}
```
