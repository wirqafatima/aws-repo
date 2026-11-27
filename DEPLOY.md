# AWS EC2 Native Deployment Guide (No Docker)

A step-by-step production deployment manual for hosting the **Chronicle MERN Platform** natively on an **Amazon Web Services (AWS) EC2** Ubuntu instance using **Node.js**, **PM2**, **Nginx**, and **Certbot (SSL)**.

---

## 📋 Table of Contents
1. [Architecture Overview (Native Stack)](#1-architecture-overview-native-stack)
2. [Step 1: Launch & Configure AWS EC2 Instance](#step-1-launch--configure-aws-ec2-instance)
3. [Step 2: Connect to EC2 via SSH](#step-2-connect-to-ec2-via-ssh)
4. [Step 3: Initial Hardening & Setup Swap Memory](#step-3-initial-hardening--setup-swap-memory)
5. [Step 4: Install Node.js 20 LTS & PM2](#step-4-install-nodejs-20-lts--pm2)
6. [Step 5: Setup MongoDB (Native or Atlas)](#step-5-setup-mongodb-native-or-atlas)
7. [Step 6: Clone Project & Configure Environment Variables](#step-6-clone-project--configure-environment-variables)
8. [Step 7: Build Frontend & Run Backend with PM2](#step-7-build-frontend--run-backend-with-pm2)
9. [Step 8: Configure Host Nginx Web Server](#step-8-configure-host-nginx-web-server)
10. [Step 9: Allocate an AWS Elastic IP](#step-9-allocate-an-aws-elastic-ip)
11. [Step 10: Custom Domain & Free SSL (Let's Encrypt)](#step-10-custom-domain--free-ssl-lets-encrypt)
12. [Step 11: One-Command Updates with deploy.sh](#step-11-one-command-updates-with-deploysh)
13. [Troubleshooting & Maintenance](#troubleshooting--maintenance)

---

## 1. Architecture Overview (Native Stack)

In this native deployment, Docker is **not** used. Everything runs directly on the Ubuntu operating system:

```
 Internet (Browser / Mobile)
        │
        ▼ Ports 80 (HTTP) & 443 (HTTPS)
┌────────────────────────────────────────────────────────┐
│ AWS EC2 Ubuntu Server (with Elastic IP)                │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Host Nginx Web Server                            │  │
│  │  - Serves compiled React frontend from /dist     │  │
│  │  - Handles SSL encryption & HTTPS termination    │  │
│  │  - Reverse-proxies /api requests to port 5000    │  │
│  └──────────┬───────────────────────────┬───────────┘  │
│             │ Serve Static              │ Proxy /api   │
│             ▼                           ▼              │
│  ┌──────────────────────┐   ┌──────────────────────┐   │
│  │ Frontend Build       │   │ PM2 Process Manager  │   │
│  │ (/frontend/dist)     │   │ └─ Node Express API  │   │
│  │                      │   │    (127.0.0.1:5000)  │   │
│  └──────────────────────┘   └──────────┬───────────┘   │
│                                        │ Connects to   │
│                             ┌──────────▼───────────┐   │
│                             │ MongoDB (Local or    │   │
│                             │ MongoDB Atlas Cloud) │   │
│                             └──────────────────────┘   │
└────────────────────────────────────────────────────────┘
```

---

## Step 1: Launch & Configure AWS EC2 Instance

1. Log in to the [AWS Management Console](https://console.aws.amazon.com/).
2. In the top search bar, search for **EC2** and navigate to **Instances > Launch Instances**.

### Configuration:
- **Name**: `chronicle-production`
- **OS Image (AMI)**: **Ubuntu Server 24.04 LTS** or **22.04 LTS (HVM)**, `64-bit (x86)`.
- **Instance Type**:
  - `t3.micro` (Free Tier eligible: 1 vCPU, 1 GB RAM — *requires Swap file*).
  - `t3.small` (Recommended: 2 vCPU, 2 GB RAM).
- **Key Pair**: Click **Create new key pair** (e.g. `chronicle-key.pem`), download and save it safely.

### Network Settings (Security Group):
Select **Create security group** and check:
- ✅ **Allow SSH traffic from**: `My IP` or `0.0.0.0/0` (Port 22).
- ✅ **Allow HTTP traffic from the internet** (Port 80).
- ✅ **Allow HTTPS traffic from the internet** (Port 443).

> [!WARNING]
> Do **not** open MongoDB port `27017` to the public internet (`0.0.0.0/0`). Local MongoDB should only accept connections from `127.0.0.1`.

### Storage:
- Set volume size to **20 GiB or 30 GiB** (Volume Type: `gp3`).
- Click **Launch Instance**. Wait 1–2 minutes until instance status is **Running**.

---

## Step 2: Connect to EC2 via SSH

Find your **Public IPv4 address** on the EC2 details page (e.g. `54.210.123.45`).

### From your terminal:
```bash
# Set secure file permissions on your key (macOS/Linux)
chmod 400 path/to/chronicle-key.pem

# Connect to Ubuntu
ssh -i path/to/chronicle-key.pem ubuntu@<YOUR-EC2-PUBLIC-IP>
```
*(On Windows PowerShell, run: `ssh -i .\chronicle-key.pem ubuntu@<YOUR-EC2-PUBLIC-IP>`)*

---

## Step 3: Initial Hardening & Setup Swap Memory

### 1. Update OS packages
```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Configure a 2 GB Swap File (CRITICAL)
Vite builds and npm installations require memory. A swap file ensures compilation never fails on `t3.micro` or `t3.small` instances:
```bash
# Create 2GB swap space
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Make swap permanent across reboots
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Verify swap is active
free -h
```

### 3. Setup Firewall (UFW)
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw --force enable
sudo ufw status
```

---

## Step 4: Install Node.js 20 LTS & PM2

Install Node.js v20 LTS and PM2 (Production Process Manager):

```bash
# 1. Install NodeSource repository for Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# 2. Install Node.js, npm, and build essentials
sudo apt install -y nodejs build-essential git

# 3. Verify Node & npm
node -v
npm -v

# 4. Install PM2 globally to manage the Node.js backend daemon
sudo npm install -g pm2

# 5. Verify PM2
pm2 -v
```

---

## Step 5: Setup MongoDB (Native or Atlas)

You have two choices for your database:

### Option A: Free MongoDB Atlas Cloud (Recommended for simplicity)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a free M0 cluster.
3. In **Network Access**, add `0.0.0.0/0` (or your EC2 Elastic IP).
4. In **Database Access**, create a user (username & password).
5. Click **Connect > Drivers > Node.js** to copy your connection string:
   `mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/mern_blog?retryWrites=true&w=majority`

---

### Option B: Install MongoDB Community Edition Locally on EC2
```bash
# 1. Import MongoDB public GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# 2. Add repository list file
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# 3. Install MongoDB packages
sudo apt update
sudo apt install -y mongodb-org

# 4. Start and enable MongoDB service
sudo systemctl enable --now mongod

# 5. Verify MongoDB status
sudo systemctl status mongod
```

---

## Step 6: Clone Project & Configure Environment Variables

```bash
# Clone your codebase into /var/www or your home directory
cd /home/ubuntu
git clone <YOUR-GIT-REPO-URL> app
cd app
```
*(Or upload files directly from your computer using `scp`:)*
```bash
# Run from local terminal:
scp -i chronicle-key.pem -r G:/my_practice/aws_deploy ubuntu@<YOUR-EC2-PUBLIC-IP>:/home/ubuntu/app
```

### Configure Backend Environment
```bash
cd /home/ubuntu/app/backend
nano .env
```
Fill in the production configuration:
```ini
NODE_ENV=production
PORT=5000

# If using local MongoDB:
MONGODB_URI=mongodb://127.0.0.1:27017/mern_blog

# If using MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/mern_blog?retryWrites=true&w=majority

# Strong 64-char JWT Secret (generate via: openssl rand -hex 32)
JWT_SECRET=f9a8b1234567890abcdef1234567890abcdef1234567890abcdef1234567890abc
JWT_EXPIRES_IN=7d

# Set to your domain (or http://<EC2-PUBLIC-IP> before domain is connected)
CLIENT_URL=http://<YOUR-EC2-PUBLIC-IP>
```
Press `Ctrl + O`, `Enter` to save, and `Ctrl + X` to exit.

### Configure Frontend Environment
```bash
cd /home/ubuntu/app/frontend
nano .env
```
```ini
# Empty string allows Nginx reverse-proxy to handle relative /api calls
VITE_API_URL=
```
Press `Ctrl + O`, `Enter` to save, and `Ctrl + X` to exit.

---

## Step 7: Build Frontend & Run Backend with PM2

### 1. Install & Build Frontend
```bash
cd /home/ubuntu/app/frontend
npm install
npm run build
```
Verify that the `dist` directory was created:
```bash
ls -la dist
```

### 2. Install & Start Backend with PM2
```bash
cd /home/ubuntu/app/backend
npm install --production=false

# (Optional) Seed initial demo articles and users:
npm run seed

# Start API with PM2 daemon
pm2 start src/server.js --name "chronicle-api"

# Save PM2 process list so it automatically restarts on system reboots
pm2 save
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u ubuntu --hp /home/ubuntu
```

Check backend status:
```bash
pm2 status
pm2 logs chronicle-api --lines 20
```

---

## Step 8: Configure Host Nginx Web Server

Nginx will serve the compiled React SPA directly from `/home/ubuntu/app/frontend/dist` and forward all `/api/*` traffic to the Node.js process at `http://127.0.0.1:5000`.

### 1. Install Nginx
```bash
sudo apt install -y nginx
```

### 2. Configure Virtual Host
```bash
sudo nano /etc/nginx/sites-available/chronicle
```
Paste the following configuration (replace `<YOUR-EC2-PUBLIC-IP>` with your IP or domain):
```nginx
server {
    listen 80;
    server_name <YOUR-EC2-PUBLIC-IP>; # Or yourdomain.com www.yourdomain.com

    # 1. Serve React Frontend SPA
    location / {
        root /home/ubuntu/app/frontend/dist;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # 2. Reverse Proxy API calls to Node.js backend
    location /api {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Custom file size limit (allows up to 10MB payloads)
    client_max_body_size 10M;
}
```

### 3. Enable Site and Restart Nginx
```bash
# Enable the configuration
sudo ln -s /etc/nginx/sites-available/chronicle /etc/nginx/sites-enabled/

# Remove default page
sudo rm -f /etc/nginx/sites-enabled/default

# Test configuration syntax
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### 4. Adjust permissions so Nginx can read the directory
```bash
chmod 755 /home/ubuntu
chmod 755 /home/ubuntu/app
chmod -R 755 /home/ubuntu/app/frontend/dist
```

Now open `http://<YOUR-EC2-PUBLIC-IP>` in your web browser. Your website is live!

---

## Step 9: Allocate an AWS Elastic IP

By default, an EC2 instance's public IP address changes whenever the server is stopped or restarted. An **Elastic IP** provides a permanent public IP:

1. In the AWS Console, open **EC2 > Network & Security > Elastic IPs**.
2. Click **Allocate Elastic IP address** > Click **Allocate**.
3. Select the allocated IP.
4. Click **Actions > Associate Elastic IP address**.
5. Select your running instance (`chronicle-production`) and click **Associate**.

---

## Step 10: Custom Domain & Free SSL (Let's Encrypt)

### 1. Point DNS Records
In your domain registrar (GoDaddy, Namecheap, Cloudflare, Route 53):
- **A Record**: Host `@` ➔ Value: `<YOUR-ELASTIC-IP>`
- **A Record**: Host `www` ➔ Value: `<YOUR-ELASTIC-IP>`

### 2. Install Certbot
On your EC2 terminal:
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 3. Generate and Install SSL Certificate
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
- Enter your email address.
- Agree to terms (`Y`).
- When asked about redirecting HTTP to HTTPS, select **2** (Redirect all traffic to HTTPS).

### 4. Verify Auto-Renewal
```bash
sudo certbot renew --dry-run
```

### 5. Update Backend `CLIENT_URL`
Update `backend/.env` with your secure HTTPS domain:
```ini
CLIENT_URL=https://yourdomain.com
```
Then reload PM2:
```bash
pm2 restart chronicle-api --update-env
```

---

## Step 11: One-Command Updates with deploy.sh

Whenever you push code updates to GitHub, you can update your live server with a single command using the included `deploy.sh` script:

```bash
cd /home/ubuntu/app
chmod +x deploy.sh
./deploy.sh
```

This automated script:
1. Pulls the latest commits (`git pull origin main`).
2. Installs backend dependencies.
3. Reloads the backend with zero downtime via PM2 (`pm2 reload chronicle-api`).
4. Installs frontend dependencies and builds the production bundle with Vite.
5. Reloads Nginx.

---

## Troubleshooting & Maintenance

### Essential PM2 Commands
```bash
pm2 list                   # View all running processes
pm2 logs chronicle-api     # View real-time application logs
pm2 restart chronicle-api  # Restart backend
pm2 stop chronicle-api     # Stop backend
pm2 monit                  # Interactive CPU/memory dashboard
```

### Common Errors & Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| **Site can't be reached (Timeout)** | EC2 Security Group is missing ports 80/443 | Open AWS Console > Security Groups > Add Inbound rules for HTTP (80) and HTTPS (443) from `0.0.0.0/0`. |
| **502 Bad Gateway** | Node.js backend is not running or crashed | Check `pm2 status` and `pm2 logs chronicle-api`. Make sure port 5000 is listening: `sudo netstat -tulpn \| grep 5000`. |
| **403 Forbidden on static assets** | Nginx does not have read permissions to `/home/ubuntu` | Run `chmod 755 /home/ubuntu && chmod -R 755 /home/ubuntu/app/frontend/dist`. |
| **Build fails with "JavaScript heap out of memory"** | Insufficient RAM during `npm run build` | Setup the 2GB Swap file in Step 3 (`free -h`). |
| **CORS Error in browser console** | `CLIENT_URL` in `backend/.env` does not match URL | Change `CLIENT_URL` to exact domain (e.g. `https://yourdomain.com` without trailing slash) and run `pm2 restart chronicle-api --update-env`. |
| **MongoDB connection refused** | MongoDB service is stopped | Run `sudo systemctl restart mongod && sudo systemctl status mongod`. |
