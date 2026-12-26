# Registration Data Storage & Access

## 📍 Storage Location

**Local Development:**
```
/Users/himanshukatwal/Desktop/Tournament/data/registrations.jsonl
```

**Production (Render):**
```
/opt/render/project/src/data/registrations.jsonl
```

**Production (Railway):**
```
/app/data/registrations.jsonl
```

## 📄 File Format: JSON Lines (.jsonl)

Each registration is stored as **one line of JSON** (newline-delimited JSON). This format is perfect for append-only operations.

### Example Entry:
```json
{"id":"GFT-A3F2B871","submittedAt":"2027-01-15T14:23:45.123Z","name":"Rajesh Kumar","sex":"Male","address":"123 Main St, Kathmandu, Nepal 44600","dojo":"Dragon Kickboxing Academy","coach":"Suresh Sharma","phone":"+977 9841234567","email":"rajesh@example.com","event":"Kick light","guardian":"","age":25,"weight":68.5}
```

### Data Fields:
- **id**: Unique reference (GFT-XXXXXXXX format)
- **submittedAt**: ISO 8601 timestamp
- **name**: Fighter's full name
- **sex**: Male or Female
- **address**: Full address (max 500 chars)
- **dojo**: Dojo/gym name
- **coach**: Coach's name
- **phone**: Contact number
- **email**: Email (optional, may be empty)
- **event**: "Kick light" or "Low kick"
- **guardian**: Parent/guardian name (required if age < 18)
- **age**: Integer (7-120)
- **weight**: Number in kg (15-300)

## 🔒 Security

- **File permissions**: `0o600` (owner read/write only)
- **Directory permissions**: `0o700` (owner full access only)
- **Not publicly accessible** via web (not in `/public` folder)
- **Git ignored** (see `.gitignore`)

## 📥 Access Methods

### 1. Local Development (Current Setup)

**View all registrations:**
```bash
cat data/registrations.jsonl
```

**Pretty print:**
```bash
cat data/registrations.jsonl | jq '.'
```

**Count registrations:**
```bash
wc -l < data/registrations.jsonl
```

**Export to CSV:**
```bash
cat data/registrations.jsonl | jq -r '[.id,.submittedAt,.name,.age,.sex,.event,.phone,.dojo] | @csv' > registrations.csv
```

### 2. Production (Render)

**Option A: Web Shell**
1. Go to Render dashboard → Your service
2. Click **"Shell"** tab
3. Run: `cat /opt/render/project/src/data/registrations.jsonl`

**Option B: Download via CLI**
```bash
# Install Render CLI
brew install render

# Login
render login

# SSH into your service
render ssh gorkha-fight-tournament

# View or download
cat /opt/render/project/src/data/registrations.jsonl > ~/Downloads/registrations.jsonl
```

**Option C: Add Download Endpoint** (see below)

### 3. Production (Railway)

**Via Railway CLI:**
```bash
# Install
npm install -g @railway/cli

# Login
railway login

# Connect to project
railway link

# Run command
railway run cat data/registrations.jsonl
```

## 🔧 Add Admin Download Endpoint (Optional)

Add this to `server.js` after line 30 for password-protected downloads:

```javascript
// Admin download endpoint (add before the main server handler)
if (url.pathname === '/admin/download' && req.method === 'GET') {
  const auth = req.headers.authorization;
  const token = process.env.ADMIN_TOKEN || 'change-me-in-production';
  
  if (!auth || auth !== `Bearer ${token}`) {
    res.writeHead(401, { 'WWW-Authenticate': 'Bearer' });
    return res.end('Unauthorized');
  }
  
  try {
    const data = await readFile(path.join(dataDir, 'registrations.jsonl'), 'utf-8');
    res.writeHead(200, { 
      'Content-Type': 'application/x-ndjson',
      'Content-Disposition': 'attachment; filename="registrations.jsonl"'
    });
    return res.end(data);
  } catch {
    return send(res, 404, { error: 'No data found' });
  }
}
```

Then download with:
```bash
curl -H "Authorization: Bearer YOUR_SECRET_TOKEN" \
  https://your-site.onrender.com/admin/download \
  -o registrations.jsonl
```

**Set environment variable in Render:**
- Dashboard → Service → Environment
- Add: `ADMIN_TOKEN` = `your-secure-random-token-here`

## 📊 Analysis Examples

### Count by Event Category:
```bash
cat data/registrations.jsonl | jq -r '.event' | sort | uniq -c
```

### List all fighters by age:
```bash
cat data/registrations.jsonl | jq -r '[.name,.age,.event] | @tsv' | sort -t$'\t' -k2 -n
```

### Export specific fields to Excel-friendly CSV:
```bash
echo "ID,Submitted,Name,Age,Sex,Weight,Event,Dojo,Coach,Phone,Email,Guardian" > registrations.csv
cat data/registrations.jsonl | jq -r '[.id,.submittedAt,.name,.age,.sex,.weight,.event,.dojo,.coach,.phone,.email,.guardian] | @csv' >> registrations.csv
```

### Filter by event:
```bash
cat data/registrations.jsonl | jq 'select(.event == "Kick light")'
```

## 🗄️ Database Migration (Future)

If you need a database later, here's how to import JSONL to common databases:

**PostgreSQL:**
```sql
CREATE TABLE registrations (
    id TEXT PRIMARY KEY,
    submitted_at TIMESTAMPTZ,
    name TEXT,
    age INTEGER,
    sex TEXT,
    -- ... other fields
);

COPY registrations FROM '/path/to/registrations.jsonl' WITH (FORMAT csv, DELIMITER E'\t');
```

**MongoDB:**
```bash
mongoimport --db tournament --collection registrations \
  --file registrations.jsonl --type json
```

## 🔄 Backup Strategy

**Automated backup script** (run daily via cron):
```bash
#!/bin/bash
DATE=$(date +%Y%m%d)
cp data/registrations.jsonl "backups/registrations-$DATE.jsonl"
# Optional: upload to cloud storage
```

## ❓ Current Status

- **File exists**: ✅ Yes
- **Current registrations**: 0 (file is empty)
- **Ready to receive**: ✅ Yes

The file is currently empty because no registrations have been submitted yet. Once someone submits the form, entries will appear as newline-separated JSON objects.

## 🧪 Test Registration

To test locally, submit the form at:
http://localhost:3000/#register

Or use curl:
```bash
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
```

Then check: `cat data/registrations.jsonl`
