// Local stand-in for the Apps Script web app. Runs the real apps-script/Code.gs
// against an in-memory sheet and answers the way Google does: the POST returns a
// 302 to a second origin, which serves the result with an open CORS header.
//
//   npm run test:form
//   then: VITE_LEAD_ENDPOINT=http://localhost:3012/exec in .env.local, npm run dev
//
// GET /rows shows saved rows. POST /mode/<ok|html404|slow|nosheet> changes behaviour.
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import vm from 'node:vm';

const HEAD = ['Enquiry Date', 'Customer Name', 'Mobile Number', 'Email Address', 'Preferred Configuration', 'Budget Range', 'Project Name', 'Lead Source'];
let mode = 'ok';
const rows = [[...HEAD]];
const sheet = {appendRow: (r) => rows.push(r)};
const ctx = vm.createContext({
  console,
  LockService: {getScriptLock: () => ({waitLock() {}, hasLock: () => true, releaseLock() {}})},
  PropertiesService: {getScriptProperties: () => ({getProperty: () => null})},
  SpreadsheetApp: {getActiveSpreadsheet: () => ({getSheetByName: (n) => (n === 'Sheet1' && mode !== 'nosheet' ? sheet : null)})},
  ContentService: {MimeType: {JSON: 'json'}, createTextOutput: (t) => ({setMimeType: () => t})},
});
vm.runInContext(readFileSync('apps-script/Code.gs', 'utf8'), ctx);

const results = new Map();
createServer(async (req, res) => {
  if (req.url === '/rows') return res.end(JSON.stringify({rows}, null, 1));
  if (req.url.startsWith('/mode/')) return (mode = req.url.slice(6)), res.end(mode);
  if (req.method !== 'POST') return res.writeHead(405).end(); // also refuses OPTIONS, like Apps Script
  let body = '';
  for await (const c of req) body += c;
  if (mode === 'html404') return res.writeHead(404, {'Content-Type': 'text/html'}).end('<h1>Page not found</h1>');
  if (mode === 'slow') await new Promise((r) => setTimeout(r, 1500));
  const id = String(results.size);
  results.set(id, ctx.doPost({postData: {contents: body}}));
  res.writeHead(302, {Location: `http://localhost:3013/echo/${id}`, 'Access-Control-Allow-Origin': '*'}).end();
}).listen(3012);
createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'}).end(results.get(req.url.split('/').pop()));
}).listen(3013);
console.log('Mock lead endpoint: http://localhost:3012/exec  (rows: http://localhost:3012/rows)');
