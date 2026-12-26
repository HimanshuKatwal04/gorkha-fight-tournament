# 🚀 Quick Deploy to Render

Your code is live on GitHub! Deploy in 3 minutes:

## Step 1: Create Render Account
Go to https://render.com and sign up (free, no credit card required)

## Step 2: Deploy
1. Click **"New +"** → **"Web Service"**
2. Click **"Build and deploy from a Git repository"** → **Next**
3. Connect your GitHub account
4. Find and select: **`gorkha-fight-tournament`**
5. Render auto-detects settings from `render.yaml`
6. Click **"Create Web Service"**

## Step 3: Wait for Build
- Build takes ~2 minutes
- Status shows "Live" when ready
- Your URL: `https://gorkha-fight-tournament.onrender.com`

## ✅ That's it!

Your tournament website is now live with:
- ✓ Automatic HTTPS
- ✓ Persistent storage for registrations (1GB disk)
- ✓ Free tier: 750 hours/month
- ✓ Auto-deploy on git push

## Access Registration Data

In Render dashboard:
1. Go to your service
2. Click **"Shell"** tab
3. Run: `cat /opt/render/project/src/data/registrations.jsonl`

Or download via API:
```bash
curl https://your-site.onrender.com/api/registrations
```

## Custom Domain (Optional)

In Render dashboard:
1. Go to **Settings** → **Custom Domains**
2. Add your domain (e.g., `gorkhafight.com`)
3. Update your DNS records as instructed

---

**Repository**: https://github.com/HimanshuKatwal04/gorkha-fight-tournament

Need help? Check `DEPLOY.md` for alternative platforms (Railway, VPS)
