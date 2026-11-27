# Chronicle — Modern MERN Editorial Publishing Platform

A full-stack, production-ready editorial blogging and article publishing platform built with **MongoDB**, **Express**, **React (Vite + Tailwind CSS)**, and **Node.js**.

---

## 🏛️ Project Architecture

The application is structured into completely decoupled, independently manageable `frontend` and `backend` modules:

```
aws_deploy/
├── backend/                  # Node.js + Express REST API
│   ├── src/
│   │   ├── config/           # Database connection & connection lifecycle
│   │   ├── controllers/      # Route controllers (Auth, Articles, Users)
│   │   ├── middleware/       # Auth (JWT), Error handling, RBAC
│   │   ├── models/           # Mongoose Schemas (User, Article) with indexes
│   │   ├── routes/           # Express routes (/auth, /articles, /users, /health)
│   │   ├── utils/            # AppError, slug generator, reading time calculator, seed script
│   │   ├── validators/       # Input validation schemas & sanitization
│   │   └── server.js         # Express app initialization & security headers
│   ├── .env.example          # Environment variables template
│   └── package.json
│
├── frontend/                 # React 18 + Vite + Tailwind CSS Single-Page Application
│   ├── src/
│   │   ├── api/              # Axios HTTP client with JWT interceptors
│   │   ├── components/
│   │   │   ├── common/       # Navbar, Footer, ProtectedRoute, Toast, Modals, Skeletons
│   │   │   └── articles/     # ArticleCard, ArticleEditor, MarkdownRenderer
│   │   ├── context/          # AuthContext and ToastContext
│   │   ├── pages/            # Home, ArticleDetail, CreateStory, EditStory, Profile, MyStories, Auth
│   │   ├── App.jsx           # Routing & Layout hierarchy
│   │   ├── main.jsx          # React DOM entrypoint
│   │   └── index.css         # Typography, baseline styles & Tailwind directives
│   ├── vite.config.js        # Vite config with development API proxy
│   ├── tailwind.config.js    # Editorial color tokens and serif type hierarchy
│   └── package.json
│
├── deploy.sh                 # One-command native production deployment script
├── package.json              # Root orchestration scripts
├── DEPLOY.md                 # Complete AWS EC2 deployment guide (No Docker)
└── README.md                 # Project documentation
```

---

## 🌟 Key Features

### 1. User Authentication & Account Management
- **Secure Registration & Login**: Validated user creation with password hashing via `bcryptjs` (salt rounds: 12).
- **JWT Session Management**: Signed JWT tokens stored securely with client-side Axios Bearer interceptor and automatic expiration handling.
- **Author Profiles**: Update display name, author bio, custom avatar URL, and password security.
- **Role-Based Access Control**: Standard user vs Admin roles with protected routes and server-side authorization checks.
- **Bookmarks & Reading List**: Save articles for future reading with 1-click toggling.

### 2. Article Publishing Engine
- **Rich Markdown Editor**: Live side-by-side or tabbed writing/preview with a formatting toolbar (Headers, Bold, Italic, Code blocks, Lists, Links, Images).
- **Metadata Management**: Title, Subtitle, Cover Image URL with instant preview, and up to 8 tag chips.
- **Publication Lifecycle**: Save articles as **Drafts** or publish immediately to the public feed.
- **Automated Calculations**: Dynamic reading time estimation (words per minute) and URL-friendly collision-proof slug generation.
- **Ownership Verification**: Authors can only edit and delete their own stories (with Admin moderation override).

### 3. Discovery & Reader Engagement
- **Editorial Feed**: Featured stories with cover images, author badges, reading time, and publish dates.
- **Full-Text Search & Filtering**: Search across title, subtitle, and content with tag filter chips and sorting (Latest, Popular, Oldest).
- **Interactive Reactions**: Live like/reaction counter with optimistic UI updates.
- **Discussion / Comments**: Nested commenting system with authorization to delete comments.
- **Author Showcase**: Dedicated public author profile pages listing all published works.

---

## 🔒 Production Readiness & Security

- **Security Headers**: Integrated `helmet` middleware for XSS protection, DNS prefetch control, frameguard, and hidePoweredBy.
- **Rate Limiting**: `express-rate-limit` guards against brute-force attacks on `/api/auth/login` and `/api/auth/register` (30 requests / 15 minutes) and API flooding (300 requests / 15 minutes).
- **Input Validation & Sanitization**: Validates all incoming parameters and rejects malformed payloads with 400 Bad Request and field-specific error messages.
- **Error Handling**: Centralized `errorHandler` that masks sensitive internal stack traces in production while retaining full operational details.
- **Database Optimization**: Mongoose compound indexes on `{ status: 1, createdAt: -1 }`, `{ tags: 1, status: 1 }`, and text index across title/content.
- **Graceful Shutdown**: Listens for `SIGINT` and `SIGTERM` signals to cleanly terminate MongoDB connections before shutting down the Node process.
- **Health Check**: Operational health endpoint at `/api/health` reporting database readiness, uptime, and system environment.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally on port 27017 or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create .env file from template
cp .env.example .env

# Install dependencies (already installed if cloned)
npm install

# (Optional) Seed the database with demo users & sample articles
npm run seed

# Start development server with auto-reload
npm run dev
```
> The API will be available at: `http://localhost:5000`  
> Health check: `http://localhost:5000/api/health`

### Demo Credentials (from Seeder)
- **Architect/Admin**: `elena@example.com` / `Password123!`
- **Writer/User**: `marcus@example.com` / `Password123!`

---

### 2. Frontend Setup
In a separate terminal:
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
> The web application will be available at: `http://localhost:5173`

---

## ⚙️ Native Production Execution (PM2 & Nginx)

This project runs natively on Node.js without requiring Docker containers:

1. **Build Frontend**:
   ```bash
   cd frontend
   npm run build
   ```
   *Outputs compiled static assets to `frontend/dist`.*

2. **Run Backend Daemon**:
   ```bash
   cd backend
   npm install --production
   pm2 start src/server.js --name "chronicle-api"
   ```

3. **Serve with Host Nginx**:
   Nginx serves the `frontend/dist` directory directly and forwards `/api` calls to `http://127.0.0.1:5000`.

---

## ☁️ Deployment Guide

> [!TIP]
> For a comprehensive, step-by-step AWS EC2 deployment walkthrough covering instance creation, security groups, swap memory, PM2 process management, Nginx setup, Elastic IP, and free Let's Encrypt SSL, refer to **[DEPLOY.md](DEPLOY.md)**.

### Deploying on AWS EC2 (Quick Summary)
1. **Launch an EC2 Instance**:
   - Ubuntu 24.04 / 22.04 LTS (`t3.small` or `t3.micro` with swap).
   - Configure Security Groups: Open port 80 (HTTP), 443 (HTTPS), 22 (SSH).
2. **Install Node.js & PM2**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs nginx build-essential
   sudo npm install -g pm2
   ```
3. **Deploy Code & Launch**:
   ```bash
   git clone <your-repository-url> app
   cd app
   chmod +x deploy.sh
   ./deploy.sh
   ```
4. **Attach SSL Certificate**:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

### Deploying Frontend to Vercel / Netlify & Backend to Render / Railway
- **Backend (Render / Railway / AWS ECS)**:
  - Root directory: `backend`
  - Build command: `npm install`
  - Start command: `node src/server.js`
  - Environment variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL=https://your-frontend-domain.com`.
- **Frontend (Vercel / Cloudflare Pages)**:
  - Root directory: `frontend`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Environment variables: `VITE_API_URL=https://your-backend-domain.com`.

---

## 📚 REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token | No |
| `GET` | `/api/auth/me` | Fetch currently logged in user profile | **Yes** |
| `POST` | `/api/auth/logout` | Invalidate cookie session | No |

### Articles (`/api/articles`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/articles` | List published articles (supports `?page=`, `?q=`, `?tag=`, `?sort=`) | No |
| `GET` | `/api/articles/popular-tags` | Top used tags for discovery | No |
| `GET` | `/api/articles/:slugOrId` | Single article details (increments views) | Optional |
| `GET` | `/api/articles/user/me` | Author's own drafts & published articles | **Yes** |
| `POST` | `/api/articles` | Publish new story or draft | **Yes** |
| `PUT` | `/api/articles/:id` | Update existing article (Owner only) | **Yes** |
| `DELETE` | `/api/articles/:id` | Delete article (Owner only) | **Yes** |
| `POST` | `/api/articles/:id/like` | Toggle like/clap | **Yes** |
| `POST` | `/api/articles/:id/comments` | Post a comment | **Yes** |
| `DELETE` | `/api/articles/:id/comments/:cId`| Delete a comment | **Yes** |

### Users & Bookmarks (`/api/users`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `PUT` | `/api/users/profile` | Update profile (name, bio, avatar) | **Yes** |
| `PUT` | `/api/users/password` | Change password | **Yes** |
| `GET` | `/api/users/:id/public` | Get public author profile & stories | No |
| `GET` | `/api/users/bookmarks` | Get saved reading list | **Yes** |
| `POST` | `/api/users/bookmarks/:id` | Toggle bookmark on an article | **Yes** |

---

## 🛡️ License
MIT License. Built for production web deployment.

