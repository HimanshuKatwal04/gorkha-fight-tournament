import 'dotenv/config';
import http from 'node:http';
import { readFile, mkdir, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { google } from 'googleapis';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const dataDir = path.join(root, 'data');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml' };
const send = (res, status, value) => {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' });
  res.end(JSON.stringify(value));
};

// Google Sheets integration
let sheets = null;
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

async function initGoogleSheets() {
  if (!SPREADSHEET_ID || !process.env.GOOGLE_SERVICE_ACCOUNT) return null;
  
  try {
    const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    sheets = google.sheets({ version: 'v4', auth });
    
    // Initialize sheet with headers if empty
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Sheet1!A1:O1',
    });
    
    if (!response.data.values || response.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Sheet1!A1:O1',
        valueInputOption: 'RAW',
        resource: {
          values: [['ID', 'Submitted At', 'Name', 'Age', 'Sex', 'Weight (kg)', 'Weight Category', 'Event', 'Dojo', 'Coach', 'Phone', 'Email', 'Address', 'Guardian']],
        },
      });
      
      // Format header row
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        resource: {
          requests: [{
            repeatCell: {
              range: { sheetId: 0, startRowIndex: 0, endRowIndex: 1 },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.2, green: 0.2, blue: 0.2 },
                  textFormat: { foregroundColor: { red: 1, green: 1, blue: 1 }, bold: true },
                  horizontalAlignment: 'CENTER',
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
            },
          }],
        },
      });
    }
    
    console.log('✓ Google Sheets connected');
    return sheets;
  } catch (error) {
    console.error('Google Sheets initialization failed:', error.message);
    return null;
  }
}

async function saveToGoogleSheets(record) {
  if (!sheets || !SPREADSHEET_ID) return;
  
  try {
    const row = [
      record.id,
      record.submittedAt,
      record.name,
      record.age,
      record.sex,
      record.weight,
      record.weightCategory,
      record.event,
      record.dojo,
      record.coach,
      record.phone,
      record.email || '',
      record.address,
      record.guardian || '',
    ];
    
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Sheet1!A:O',
      valueInputOption: 'RAW',
      resource: { values: [row] },
    });
    
    console.log('✓ Saved to Google Sheets:', record.id);
  } catch (error) {
    console.error('Failed to save to Google Sheets:', error.message);
    // Don't fail the registration if Sheets fails
  }
}

// Initialize on startup
initGoogleSheets();

function validate(input) {
  const fields = ['name','sex','address','dojo','coach','phone','email','event','guardian','weightCategory'];
  const record = Object.fromEntries(fields.map(k => [k, typeof input[k] === 'string' ? input[k].trim().slice(0, k === 'address' ? 500 : 150) : '']));
  const age = Number(input.age), weight = Number(input.weight);
  if (!record.name || !record.address || !record.dojo || !record.coach || !record.phone || !record.weightCategory ||
      !Number.isInteger(age) || age < 7 || age > 120 ||
      !Number.isFinite(weight) || weight < 15 || weight > 300 ||
      !['Male','Female'].includes(record.sex) || !['Kick light','Low kick'].includes(record.event) ||
      (age < 18 && !record.guardian) || input.consent !== true ||
      !/^[+\d][\d\s()-]{6,24}$/.test(record.phone) ||
      (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email))) return null;
  return { ...record, age, weight };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/registrations' && req.method === 'POST') {
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 12000) return send(res, 413, { error:'Form is too large.' });
      }
      const input = JSON.parse(body);
      const record = validate(input);
      if (!record) return send(res, 400, { error:'Please check the required fields and try again.' });
      const id = 'GFT-' + randomUUID().slice(0, 8).toUpperCase();
      const submittedAt = new Date().toISOString();
      const fullRecord = { id, submittedAt, ...record };
      
      // Save to local file (backup)
      await mkdir(dataDir, { recursive:true, mode:0o700 });
      await appendFile(path.join(dataDir, 'registrations.jsonl'), JSON.stringify(fullRecord) + '\n', { mode:0o600 });
      
      // Save to Google Sheets
      await saveToGoogleSheets(fullRecord);
      
      return send(res, 201, { id });
    } catch (error) {
      return send(res, error instanceof SyntaxError ? 400 : 500, { error:'Registration could not be saved. Please try again.' });
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error:'Method not allowed.' });
  try {
    const pathname = decodeURIComponent(url.pathname);
    const target = path.resolve(publicDir, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!target.startsWith(publicDir + path.sep)) return send(res, 404, { error:'Not found.' });
    const content = await readFile(target);
    res.writeHead(200, { 'Content-Type':types[path.extname(target)] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    send(res, 404, { error:'Not found.' });
  }
});
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';
server.listen(port, host, () => console.log('Tournament site running on ' + (process.env.RENDER ? 'Render' : process.env.RAILWAY_ENVIRONMENT ? 'Railway' : 'http://localhost:' + port)));
