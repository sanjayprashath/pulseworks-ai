# PulseWorks AI

Full-stack task management application with authentication, task attachments, activity tracking, and admin user management.

## Stack

- **Frontend:** React (Vite) + React Router (`client/`)
- **Backend:** Node.js + Express REST API (`server/`)
- **Database:** MongoDB with Mongoose
- **Auth:** `bcryptjs` password hashing + JWT stored in HTTP-only cookies

## Prerequisites

- Node.js (v18+ recommended) and npm
- MongoDB running locally (default: `mongodb://127.0.0.1:27017/pulseworks_ai`) or a MongoDB Atlas connection string

## Environment Variables

Copy `server/.env.example` to `server/.env` and update values as needed:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/pulseworks_ai
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development

# Optional: used only by `npm run seed:admin`
ADMIN_EMAIL=admin@pulseworks.ai
ADMIN_PASSWORD=ChangeMe123!
ADMIN_NAME=System Admin
```

## Install & Run

### 1. Server

```bash
cd server
npm install
npm run dev
```

### 2. Client

```bash
cd client
npm install
npm run dev
```

The client runs on `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:5000`.

## Creating an Admin Account

Signups always create standard `user` accounts. To bootstrap an initial admin account, configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` in `server/.env`, then run:

```bash
cd server
npm run seed:admin
```

## Build

```bash
cd client
npm run build
```
