export const mockData = {
  customer: {
    name: "Sarah Jenkins",
    id: "USR-88291",
    ltv: "$4,250.00",
    status: "VIP Tier",
    frustrationLevel: 80, 
  },
  timeline: [
    {
      id: "m1",
      channel: "twitter",
      type: "customer",
      timestamp: "10:14 AM",
      content: "@OmniCX My order was supposed to arrive yesterday! It was a birthday gift. Order #88219. Absolutely ridiculous.",
      sentiment: "angry"
    },
    {
      id: "m2",
      channel: "system",
      type: "event",
      timestamp: "10:14 AM",
      content: "System parsed Intent: 'Shipping Delay'. Matched Twitter handle to User ID 'USR-88291'."
    },
    {
      id: "m3",
      channel: "email",
      type: "agent",
      timestamp: "10:15 AM",
      content: "Hi Sarah, I see your tweet. I'm looking into Order #88219 right now. Apologies for the delay!"
    },
    {
      id: "m4",
      channel: "system",
      type: "event",
      timestamp: "11:25 AM",
      content: "User initiated Web Chat from /returns page."
    },
    {
      id: "m5",
      channel: "webchat",
      type: "customer",
      timestamp: "11:30 AM",
      content: "Hi anyone there??? I tweeted about my order earlier, and I am still waiting for an update."
    }
  ],
  copilot: {
    summary: [
      "Order #88219 is 24 hours delayed.",
      "Item is a time-sensitive birthday gift.",
      "Cross-channel follow-up detected. High frustration."
    ],
    nextBestAction: {
      actionId: "act_10_credit",
      title: "Authorize Immediate Refund & Issue $10 Credit",
      description: "Automatically calls Billing API to refund Order #88219 and emails a $10 apology coupon.",
    }
  }
};

export const queueData = [
  { id: "q1", user: "Sarah Jenkins", intent: "Delayed Delivery", urgency: "High SLA Target", time: "2m ago", active: true },
  { id: "q2", user: "Marcus T.", intent: "Password Reset", urgency: "Medium", time: "15m ago", active: false },
  { id: "q3", user: "Elena R.", intent: "Product Inquiry", urgency: "Low", time: "1h ago", active: false },
];
