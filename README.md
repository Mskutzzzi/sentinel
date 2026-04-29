# Sentinel — Smart Campus Safety Reporting System

A full-stack web application for submitting, tracking, and resolving non-emergency campus safety reports.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + React Router + Axios |
| Backend | Node.js + Express |
| Database | PostgreSQL |
| Auth | JWT (jsonwebtoken + bcrypt) |
| Email | Nodemailer (SMTP) |
| File Upload | Multer + AWS S3 |
| Hosting | Render (API + Static Site) |

## Project Structure

```
sentinel/
├── client/        # React frontend
├── server/        # Node/Express API
├── db/            # SQL migration files
└── .github/       # CI workflow
```

## Quick Start

### 1. Clone & install

```bash
git clone https://github.com/your-org/sentinel.git
cd sentinel

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
# Fill in values (see .env.example)
```

### 3. Set up the database

```bash
# Create a PostgreSQL database named 'sentinel'
psql -U postgres -c "CREATE DATABASE sentinel;"

# Run migrations in order
psql -U postgres -d sentinel -f db/migrations/001_create_users.sql
psql -U postgres -d sentinel -f db/migrations/002_create_reports.sql
psql -U postgres -d sentinel -f db/migrations/003_create_photos.sql
psql -U postgres -d sentinel -f db/migrations/004_create_audit_log.sql
```

### 4. Run locally

```bash
# Terminal 1 — API server (http://localhost:4000)
cd server && npm run dev

# Terminal 2 — React client (http://localhost:3000)
cd client && npm start
```

## Roles

| Role | Can do |
|---|---|
| `student` / `staff` | Submit reports, view own reports |
| `admin` | View all reports, assign, update status, view analytics |

## API Overview

```
POST   /api/auth/register
POST   /api/auth/login

GET    /api/reports          # list (scoped by role)
POST   /api/reports          # create report
GET    /api/reports/:id      # get one
PATCH  /api/reports/:id      # update status / assign (admin)

GET    /api/analytics/summary  # admin only

GET    /api/health
```

## Deployment (Render)

1. Push to GitHub
2. Create a **Web Service** pointing to `server/` — build: `npm install`, start: `npm start`
3. Create a **Static Site** pointing to `client/` — build: `npm run build`, publish: `build/`
4. Add a **PostgreSQL** database and copy the connection string to `DATABASE_URL`
5. Set all env vars in Render dashboard

## Team

| Name | Role |
|---|---|
| Robert Jones | Project Manager / Full-Stack Developer |
| Benjamin Budhram | Backend Developer / Database Architect |
| Michael Kuti | UI/UX Designer / QA Tester |
