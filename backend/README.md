# Backend (VR E-Commerce)

Express backend that provides authentication endpoints used by the client.

## Features

- `POST /register` to create a new user
- `POST /login` to authenticate and return a JWT
- `GET /me` to fetch current authenticated user details
- `PUT /me` to update current authenticated user details
- `GET /health` to verify API status
- Password hashing using `bcryptjs`
- Simple file-based persistence in `src/data/users.json`

## Setup

1. Open a terminal in `backend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example`.
4. Start development server:
   ```bash
   npm run dev
   ```

The API runs on `http://localhost:5000` by default.
