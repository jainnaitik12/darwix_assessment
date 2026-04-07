// backend/server.js
const express = require('express');
const cors = require('cors');
const store = require('./store');
const aiEngine = require('./aiEngine');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/dashboard/:userId?', (req, res) => {
  const userId = req.params.userId || "usr_sarah";
  res.json(store.getDashboardData(userId));
});

app.post('/api/agent/reply/:userId', (req, res) => {
  const userId = req.params.userId;
  const { content, channel } = req.body;
  if (!content) return res.status(400).json({ error: 'Content missing' });

  store.appendTimeline(userId, { channel: channel || 'email', type: 'agent', content: content });
  
  // Clear auto-draft once replied
  store.updateCopilot(userId, null, "", null);
  
  res.json({ success: true });
});

app.post('/api/webhook/incoming', (req, res) => {
  const { userId, name, content, channel } = req.body;
  aiEngine.processNewMessage(userId, name, content, channel);
  res.json({ success: true, message: 'Ingested and processed successfully via Heuristic Engine' });
});

app.post('/api/actions/execute/:userId', (req, res) => {
  const userId = req.params.userId;
  const { actionId } = req.body;
  
  if (!actionId || actionId === 'none') {
    return res.json({ success: false, message: 'No executable action.' });
  }

  let systemEvent = "";
  let newSummary = ["Action Complete."];
  let autoResponse = "";

  switch (actionId) {
    case 'act_10_credit':
      systemEvent = "Stripe API & Billing Module triggered. Refund processed successfully and $10 credit attached to account ledger.";
      newSummary = ["Refund processed successfully", "Credit applied."];
      autoResponse = "I have fully refunded your order and issued a complimentary $10 credit to your account. You'll see the email receipt shortly.";
      break;
    case 'act_pwd_reset':
      systemEvent = "Auth0 Secure Link API triggered. Reset token dispatched to user email.";
      newSummary = ["Password reset dispatched", "Pending email click."];
      autoResponse = "The secure password reset link has been dispatched to your email on file. Let me know if you have trouble accessing it!";
      break;
    case 'act_check_inv':
      systemEvent = "ERP Inventory System queried. Result: 14 units of 'Omni Shoes Size 8' located in central warehouse.";
      newSummary = ["Inventory check complete", "Item is in stock."];
      autoResponse = "Great news! I checked our warehouse and we have 14 pairs of the Omni Shoes in size 8 ready to ship.";
      break;
    case 'act_dynamic_escalate':
      systemEvent = "Service Desk Queue updated. Priority escalated and routed to Tier 2 specialist.";
      newSummary = ["Ticket Escalated", "Awaiting Tier 2 Pickup."];
      autoResponse = "I have raised the urgency of this ticket and am transferring you to a senior specialist to get this sorted out immediately.";
      break;
    default:
      systemEvent = `API integration via [${actionId}] fired.`;
  }

  // Record system event
  store.appendTimeline(userId, { channel: 'system', type: 'event', content: systemEvent });

  // Auto-draft agent's confirmation message to the user timeline
  if (autoResponse) {
     store.appendTimeline(userId, { channel: 'system', type: 'agent', content: autoResponse });
  }

  // Clear out Copilot to signify completion
  store.updateCopilot(userId, newSummary, "", { actionId: "none", title: "Resolved", description: "No further action necessary." });

  res.json({ success: true });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`[OmniCX Backend] Listening on http://localhost:${PORT}`);
});
