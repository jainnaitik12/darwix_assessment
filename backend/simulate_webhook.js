// backend/simulate_webhook.js
const http = require('http');

// A highly nuanced, non-hardcoded scenario to prove the LLM is actually reading the text
const body = JSON.stringify({
  userId: "usr_alice",
  name: "Alice M.",
  content: "I got an email yesterday saying my subscription was auto-renewed for $149. I never agreed to that! I literally just lost my job and I can't afford this. I want my money back safely in my account by morning or I am reporting you to my bank.",
  channel: "email"
});

const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/webhook/incoming',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  }
}, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  res.on('data', (chunk) => { console.log(`BODY: ${chunk}`); });
});

req.on('error', (e) => { console.error(`problem with request: ${e.message}`); });
req.write(body);
req.end();

console.log("Simulated Email webhook sent to OmniCX system.");
