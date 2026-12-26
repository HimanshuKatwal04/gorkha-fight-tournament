# 📊 Google Sheets Setup - Quick Start

Your tournament registrations will now save to a **private Google Sheet** that only you can access!

## ⚡ Quick Setup (5 minutes)

### 1. Create Your Google Sheet
- Go to [sheets.google.com](https://sheets.google.com)
- Create a blank spreadsheet
- Name it: **"Tournament Registrations"**
- Copy the ID from the URL (the long random string between `/d/` and `/edit`)

### 2. Get Google API Credentials

**A. Create Project:**
- Go to [console.cloud.google.com](https://console.cloud.google.com/)
- Create new project: "Tournament"

**B. Enable Sheets API:**
- Click "Enable APIs and Services"
- Search "Google Sheets API" → Enable

**C. Create Service Account:**
- Go to: Credentials → Create Credentials → Service Account
- Name: `registrations`
- Skip roles → Done

**D. Download Key:**
- Click the service account
- Keys tab → Add Key → Create new key → JSON
- Download the JSON file

### 3. Share Sheet with Service Account

- Open the JSON file you downloaded
- Find `client_email` (looks like: `registrations@project.iam.gserviceaccount.com`)
- Go to your Google Sheet → Click "Share"
- Paste the email → Set as "Editor" → Share

### 4. Configure Locally

Create `.env` file in project root:

```bash
GOOGLE_SHEET_ID="paste_your_sheet_id_here"
GOOGLE_SERVICE_ACCOUNT='paste_entire_json_content_here_in_one_line'
```

**Example:**
```
GOOGLE_SHEET_ID="1a2b3c4d5e6f7g8h9i0j"
GOOGLE_SERVICE_ACCOUNT={"type":"service_account","project_id":"tournament-123","private_key":"-----BEGIN PRIVATE KEY-----\nABC...\n-----END PRIVATE KEY-----\n","client_email":"registrations@tournament-123.iam.gserviceaccount.com"}
```

### 5. Test It

```bash
# Restart server
npm start

# Submit test registration
curl -X POST http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Fighter",
    "age": 25,
    "sex": "Male",
    "address": "Kathmandu, Nepal",
    "dojo": "Test Dojo",
    "coach": "Test Coach",
    "phone": "+977 9841234567",
    "email": "test@test.com",
    "event": "Kick light",
    "weight": 70,
    "guardian": "",
    "consent": true
  }'

# Check your Google Sheet - you should see the entry!
```

## 📱 For Production (After Deploying)

In Render/Railway dashboard:
1. Go to Environment Variables
2. Add:
   - **GOOGLE_SHEET_ID**: Your sheet ID
   - **GOOGLE_SERVICE_ACCOUNT**: Entire JSON from downloaded file

That's it! Every registration will instantly appear in your Google Sheet.

## ✅ What You Get

- **Live updates**: Registrations appear instantly
- **Private**: Only you can see the sheet
- **Shareable**: Add organizers' emails anytime
- **Mobile-friendly**: Access via Google Sheets app
- **Backup**: Also saves to local file

## 🔒 Security

- Service account can ONLY write to sheets you've shared with it
- Private key is stored securely as environment variable
- Never committed to git (`.env` is ignored)

---

**Need detailed help?** See `GOOGLE-SHEETS-SETUP.md` for step-by-step screenshots and troubleshooting.

**Skip it?** Registrations still work and save to local file without Google Sheets.
