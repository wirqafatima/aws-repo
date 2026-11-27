#!/bin/bash
# ==============================================================================
# Chronicle MERN Platform — AWS EC2 Native Deployment & Update Script (No Docker)
# ==============================================================================

set -e # Exit immediately if a command exits with a non-zero status

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

echo "=================================================="
echo "🚀 Chronicle Production Deployment (Native PM2 + Nginx)"
echo "=================================================="

# 1. Pull latest code from Git if inside a git repository
if [ -d ".git" ]; then
    echo "📥 Pulling latest changes from repository..."
    git pull origin main || echo "⚠️ Git pull skipped or branch is not main."
else
    echo "ℹ️ Not a git checkout, skipping git pull."
fi

# 2. Check and configure backend environment file
if [ ! -f "backend/.env" ]; then
    echo "⚠️ backend/.env not found! Creating from backend/.env.example..."
    cp backend/.env.example backend/.env
    echo "❗ Please review backend/.env and set your production values."
fi

# 3. Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install --prefix backend --production=false

# 4. Manage backend process with PM2
echo "🔄 Starting/Reloading backend with PM2..."
if command -v pm2 &> /dev/null; then
    if pm2 describe chronicle-api > /dev/null 2>&1; then
        pm2 reload chronicle-api --update-env
    else
        pm2 start backend/src/server.js --name "chronicle-api"
        pm2 save
    fi
else
    echo "❌ Error: PM2 is not installed. Please install it globally: sudo npm install -g pm2"
    exit 1
fi

# 5. Install frontend dependencies and build static assets
echo "📦 Installing frontend dependencies..."
npm install --prefix frontend

echo "🏗️ Building frontend production bundle with Vite..."
npm run --prefix frontend build

# 6. Reload Nginx to ensure new files and routes are served
if command -v nginx &> /dev/null; then
    echo "🌐 Reloading Nginx web server..."
    sudo nginx -t && sudo systemctl reload nginx
else
    echo "⚠️ Nginx is not installed or not in PATH."
fi

echo "=================================================="
echo "✅ Deployment completed successfully!"
echo "Backend Status:"
pm2 status chronicle-api
echo "=================================================="
