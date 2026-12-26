# Google Sheets Integration Setup

This guide shows how to save registrations directly to your private Google Sheet.

## 🎯 What You'll Get

- ✅ **Automatic sync**: Every registration instantly appears in Google Sheets
- ✅ **Private & secure**: Only you can access the spreadsheet
- ✅ **Live updates**: No need to download or export data
- ✅ **Easy sharing**: Share with organizers by adding their email
- ✅ **Backup**: Local file still saved as backup

## 📋 Setup Steps (5 minutes)

### Step 1: Create a Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com)
2. Click **"+ Blank"** to create a new spreadsheet
3. Name it: **"Gorkha Fight Tournament Registrations"**
4. Copy the **Spreadsheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_HERE/edit
                                           ^^^^^^^^^^^^^^^^^^^
   ```
   Example: `1a2b3c4d5e6f7g8h9i0j`

### Step 2: Create a Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project: **"Tournament Registration"**
3. Enable the **Google Sheets API**:
   - Click "Enable APIs and Services"
   - Search for "Google Sheets API"
   - Click "Enable"

4. Create a Service Account:
   - Go to: APIs & Services → Credentials
   - Click: **"+ Create Credentials"** → **"Service Account"**
   - Name: `tournament-registrations`
   - Click: **"Create and Continue"**
   - Skip role selection → Click **"Done"**

5. Create a JSON Key:
   - Click on the service account you just created
   - Go to **"Keys"** tab
   - Click: **"Add Key"** → **"Create new key"**
   - Choose: **JSON**
   - Download the file (it will be named like `tournament-registration-xxxxx.json`)

### Step 3: Share Sheet with Service Account

1. Open the JSON key file you downloaded
2. Find the `client_email` field (looks like: `tournament-registrations@project.iam.gserviceaccount.com`)
3. Go back to your Google Sheet
4. Click **"Share"** button (top right)
5. Paste the service account email
6. Set permission to: **Editor**
7. Uncheck: "Notify people" (it's a robot account)
8. Click **"Share"**

### Step 4: Configure Environment Variables

#### For Local Development:

Create `.env` file in project root:
```bash
GOOGLE_SHEET_ID="your_spreadsheet_id_here"
GOOGLE_SERVICE_ACCOUNT='paste_entire_json_content_here'
```

Example `.env` file:
```
GOOGLE_SHEET_ID="1a2b3c4d5e6f7g8h9i0j"
GOOGLE_SERVICE_ACCOUNT={"type":"service_account","project_id":"tournament-registration-123456","private_key_id":"abc123","private_key":"-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n","client_email":"tournament-registrations@project.iam.gserviceaccount.com","client_id":"123456789","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"https://www.googleapis.com/robot/v1/metadata/x509/tournament-registrations%40project.iam.gserviceaccount.com"}
```

**Important**: Add `.env` to `.gitignore` (already done)

#### For Production (Render/Railway):

1. Go to your deployment dashboard
2. Navigate to **Environment Variables** section
3. Add two variables:
   - **Key**: `GOOGLE_SHEET_ID`
     **Value**: Your spreadsheet ID
   
   - **Key**: `GOOGLE_SERVICE_ACCOUNT`
     **Value**: Entire JSON content from the downloaded key file (copy everything from `{` to `}`)

## 🧪 Test It

### Local Test:

```bash
# Install dotenv package to load .env file
npm install dotenv

# Add to top of server.js:
# import 'dotenv/config';

# Restart server
npm start

# Submit a test registration
curl -X POST http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Fighter",
    "age": 25,
    "sex": "Male",
    "address": "123 Test St, Kathmandu",
    "dojo": "Test Dojo",
    "coach": "Test Coach",
    "phone": "+977 9841234567",
    "email": "test@example.com",
    "event": "Kick light",
    "weight": 70,
    "guardian": "",
    "consent": true
  }'

# Check your Google Sheet - should see the entry!
```

### Production Test:

After deploying, submit a registration through the form at your live site. Check your Google Sheet in real-time.

## 📊 Sheet Structure

The sheet will have these columns:
| ID | Submitted At | Name | Age | Sex | Weight (kg) | Event | Dojo | Coach | Phone | Email | Address | Guardian |
|----|--------------|------|-----|-----|-------------|-------|------|-------|-------|-------|---------|----------|

- **Header row**: Automatically formatted (dark background, bold, centered)
- **Timestamps**: ISO 8601 format (sortable)
- **Auto-append**: New registrations added to the bottom

## 🔒 Security

- ✅ Service account email visible, but harmless (can't be used without private key)
- ✅ Private key stored as environment variable (not in code)
- ✅ Sheet is private by default
- ✅ Only shared with your service account
- ✅ You control who can view/edit the sheet

## 👥 Share with Organizers

To give other people access:
1. Open the Google Sheet
2. Click **"Share"**
3. Add their email addresses
4. Set permission: **Viewer** (or Editor if they need to modify)

## 🔄 Backup

Both methods work in parallel:
- **Google Sheets**: Live, easy to access and share
- **Local JSONL file**: Backup in `data/registrations.jsonl`

If Google Sheets fails, registration still succeeds and saves locally.

## 🛠️ Troubleshooting

**"Google Sheets initialization failed"**
- Check that Google Sheets API is enabled
- Verify the JSON key is valid
- Ensure the sheet is shared with the service account email

**"Failed to save to Google Sheets"**
- Registration still succeeds (saved locally)
- Check environment variables are set correctly
- Verify spreadsheet ID is correct

**Can't see the sheet**
- Make sure you're logged into the same Google account
- Check the sheet wasn't moved to trash
- Verify sharing permissions

## 📱 Mobile Access

Google Sheets has mobile apps for:
- iOS: [App Store](https://apps.apple.com/app/google-sheets/id842849113)
- Android: [Play Store](https://play.google.com/store/apps/details?id=com.google.android.apps.docs.editors.sheets)

Access your registrations from anywhere!

## 🎨 Customization

You can customize the sheet:
- Add conditional formatting (highlight certain ages, events)
- Create pivot tables for analysis
- Add charts/graphs
- Filter and sort columns
- Export to Excel anytime

The headers and data structure are set, but formatting is flexible.

---

**Need help?** The integration is optional. If you skip Google Sheets setup, registrations still save to the local JSONL file.
