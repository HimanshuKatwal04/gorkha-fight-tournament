# Deployment Guide

This guide covers three deployment options for the Gorkha Fight Tournament website.

## Prerequisites

- Push this code to a Git repository (GitHub, GitLab, or Bitbucket)

## Option 1: Render (Recommended - Easiest)

**Free tier includes**: 750 hours/month, persistent disk storage

1. Go to [render.com](https://render.com) and sign up
2. Click "New +" → "Web Service"
3. Connect your Git repository
4. Render will auto-detect settings from `render.yaml`
5. Click "Create Web Service"
6. Your site will be live at `https://gorkha-fight-tournament.onrender.com`

**Persistent storage**: The `render.yaml` configures a 1GB disk for registration data.

## Option 2: Railway

**Free tier includes**: $5 credit/month

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway auto-detects Node.js and uses `railway.json`
5. Your site deploys automatically
6. Get your URL from the deployment dashboard

**Note**: Railway provides ephemeral storage. For production, add a persistent volume.

## Option 3: Manual VPS Deployment

For full control and permanent storage:

```bash
# On your server (Ubuntu/Debian)
sudo apt update
sudo apt install -y nodejs npm

# Clone and setup
git clone <your-repo-url>
cd Tournament
npm start

# For production, use PM2
npm install -g pm2
pm2 start server.js --name tournament
pm2 startup
pm2 save
```

Set up Nginx reverse proxy:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Environment Variables

Both Render and Railway support these optional variables:

- `PORT` - Automatically set by platform (don't override)
- `HOST` - Set to `0.0.0.0` (default in deployment config)
- `NODE_ENV` - Set to `production`

## Post-Deployment

1. **Test the registration form** - Submit a test entry
2. **Access registration data**:
   - Render: Connect via SSH to access `/opt/render/project/src/data/registrations.jsonl`
   - Railway: Set up persistent volume in dashboard
   - VPS: Access directly at `data/registrations.jsonl`

3. **Custom domain**: Configure in platform settings
4. **SSL/HTTPS**: Automatically provided by Render and Railway

## Registration Data Access

To download registrations:

```bash
# Render (via SSH)
render ssh <service-name>
cat /opt/render/project/src/data/registrations.jsonl

# Railway (via CLI)
railway run cat data/registrations.jsonl

# VPS (via SCP)
scp user@server:/path/to/Tournament/data/registrations.jsonl ./
```

Each line is a JSON object with fighter details and submission timestamp.

## Monitoring

- **Render**: Built-in logs and metrics dashboard
- **Railway**: Real-time logs in project dashboard  
- **VPS**: `pm2 logs tournament` or check server logs

## Support

For issues, check:
1. Build logs on your platform
2. Runtime logs for errors
3. Ensure Node.js version ≥20.0.0
