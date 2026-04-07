// backend/store.js
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

// Default initial state
const initialState = {
  queue: [
    { id: "usr_sarah", user: "Sarah Jenkins", intent: "Delayed Delivery", urgency: "High SLA Target", time: "Just now" },
    { id: "usr_marcus", user: "Marcus T.", intent: "Password Reset", urgency: "Medium", time: "15m ago" },
    { id: "usr_elena", user: "Elena R.", intent: "Product Inquiry", urgency: "Low", time: "1h ago" }
  ],
  users: {
    "usr_sarah": {
      customer: { name: "Sarah Jenkins", id: "usr_sarah", ltv: "$4,250.00", status: "VIP Tier", frustrationLevel: 80 },
      timeline: [
        { id: "m1", channel: "twitter", type: "customer", timestamp: "10:14 AM", content: "@OmniCX My order #88219 is missing! Absolutely ridiculous.", sentiment: "angry" }
      ],
      copilot: {
        summary: ["Order #88219 is missing.", "Customer frustrated."],
        autoDraft: "I am so sorry for the delay, Sarah. Let me authorize a refund immediately.",
        nextBestAction: { actionId: "act_10_credit", title: "Authorize Refund", description: "Calls Billing API to refund #88219." }
      }
    },
    "usr_marcus": {
      customer: { name: "Marcus T.", id: "usr_marcus", ltv: "$200.00", status: "Standard", frustrationLevel: 30 },
      timeline: [
        { id: "m1", channel: "email", type: "customer", timestamp: "11:00 AM", content: "I cannot log into my account. Could you send a reset link?", sentiment: "neutral" }
      ],
      copilot: {
        summary: ["User locked out of account."],
        autoDraft: "Hi Marcus, I've just sent a secure password reset link to your registered email address.",
        nextBestAction: { actionId: "act_pwd_reset", title: "Send Reset Link", description: "Triggers Auth0 password reset email." }
      }
    },
    "usr_elena": {
      customer: { name: "Elena R.", id: "usr_elena", ltv: "$0.00", status: "Prospect", frustrationLevel: 10 },
      timeline: [
        { id: "m1", channel: "webchat", type: "customer", timestamp: "11:30 AM", content: "Do you have the Omni Shoes in size 8?", sentiment: "positive" }
      ],
      copilot: {
        summary: ["Asking about Omni Shoes inventory.", "Size 8."],
        autoDraft: "Hi Elena! Let me check the warehouse inventory for size 8 really quick.",
        nextBestAction: { actionId: "act_check_inv", title: "Run Inventory Query", description: "Queries ERP for 'Omni Shoes Size 8'" }
      }
    }
  }
};

const loadDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2));
    return initialState;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};

const saveDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

const getDashboardData = (userId) => {
  const db = loadDB();
  return {
    queue: db.queue,
    activeUser: db.users[userId] || null
  };
};

const appendTimeline = (userId, msg) => {
  const db = loadDB();
  if (!db.users[userId]) return;
  msg.id = 'm' + (db.users[userId].timeline.length + 1);
  msg.timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  db.users[userId].timeline.push(msg);
  saveDB(db);
  return msg;
};

const updateCopilot = (userId, newSummary, newAutoDraft, newAction) => {
  const db = loadDB();
  if (!db.users[userId]) return;
  if (newSummary) db.users[userId].copilot.summary = newSummary;
  if (newAutoDraft !== undefined) db.users[userId].copilot.autoDraft = newAutoDraft;
  if (newAction) db.users[userId].copilot.nextBestAction = newAction;
  saveDB(db);
};

const updateCustomer = (userId, updates) => {
  const db = loadDB();
  if (!db.users[userId]) return;
  db.users[userId].customer = { ...db.users[userId].customer, ...updates };
  saveDB(db);
};

const pushToQueue = (ticket) => {
  const db = loadDB();
  db.queue.unshift(ticket);
  saveDB(db);
};

const initNewUser = (userId, name, ltv) => {
  const db = loadDB();
  if (!db.users[userId]) {
    db.users[userId] = {
      customer: { name, id: userId, ltv, status: "New", frustrationLevel: 0 },
      timeline: [],
      copilot: { summary: [], autoDraft: "", nextBestAction: { actionId: "none", title: "Wait", description: "No clear action." } }
    };
    saveDB(db);
  }
};

module.exports = {
  getDashboardData,
  appendTimeline,
  updateCopilot,
  updateCustomer,
  pushToQueue,
  initNewUser
};
