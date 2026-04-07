// backend/aiEngine.js
const store = require('./store');

const processNewMessage = (userId, name, content, channel) => {
  store.initNewUser(userId, name, "$0.00");

  const text = content.toLowerCase();
  let sentiment = 'neutral';
  let intent = 'General Inquiry';
  let urgencyBonus = 0;
  let urgencyTag = "Low";

  if (text.includes('angry') || text.includes('ridiculous') || text.includes('disaster') || text.includes('reporting you')) {
    sentiment = 'angry';
    urgencyBonus += 40;
    urgencyTag = "High SLA Target";
  } else if (text.includes('urgent') || text.includes('help')) {
    urgencyBonus += 20;
    urgencyTag = "Medium";
  }

  if (text.includes('password') || text.includes('login')) intent = 'Password Reset';
  if (text.includes('billing') || text.includes('charge') || text.includes('refund') || text.includes('renewed')) intent = 'Billing Dispute';
  if (text.includes('flight') || text.includes('booking')) intent = 'Flight Change';

  // Make auto-draft depending on the intent
  let rawDraft = `Hello! How can I assist you with your ${intent} today?`;
  if (intent === 'Billing Dispute') {
    rawDraft = `Hi ${name}, I am so sorry for the confusion regarding the unauthorized charge. I am pulling up your recent invoices now to authorize an immediate reversal.`;
  } else if (intent === 'Flight Change') {
    rawDraft = `Hi ${name}! I'd be happy to help you modify your flight. What is your 6-digit confirmation code?`;
  } else if (sentiment === 'angry') {
    rawDraft = `I apologize for the intense frustration, ${name}. I am escalating this immediately.`;
  }

  // Update logic
  store.appendTimeline(userId, {
    channel: channel,
    type: 'customer',
    content: content,
    sentiment: sentiment
  });

  store.updateCopilot(userId, [
    `Detected new intent: ${intent}`, 
    `Automated sentiment tracking: ${sentiment}`
  ], rawDraft, {
    actionId: intent === 'Billing Dispute' ? "act_10_credit" : "act_dynamic_escalate",
    title: intent === 'Billing Dispute' ? "Authorize Refund" : "Escalate to Tier 2",
    description: intent === 'Billing Dispute' ? "Reverse charge and cancel sub." : "Move ticket to priority specialist queue."
  });

  // Push to unifying queue so it appears on the dashboard
  store.pushToQueue({
    id: userId,
    user: name,
    intent: intent,
    urgency: urgencyTag,
    time: "Just now"
  });
};

module.exports = {
  processNewMessage
};
