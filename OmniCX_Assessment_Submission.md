# OmniCX: AI-Powered Omnichannel Customer Experience Platform
**Role:** Senior Product Manager + AI Architect
**Deliverable:** Product Internship Assessment

---

## 1. PRODUCT REQUIREMENTS DOCUMENT (PRD)

### Problem Statement
In modern B2C environments, customers interact across a fragmented landscape of channels (Voice, WhatsApp, Email, Web Chat, Social). Because these systems operate in silos, the customer context is lost upon channel switching. This results in **"The Repeated Input Problem,"** forcing customers to re-explain their issues, driving up Average Handle Time (AHT) and obliterating Customer Satisfaction (CSAT/NPS). Simultaneously, agents suffer from massive cognitive load, constantly Alt-Tabbing across disjointed CRMs. 

The lack of a unified memory layer and real-time intelligence means businesses spend millions on manual triaging and repetitive resolutions that could otherwise be automated or heavily accelerated.

### Target Users, Behaviors, and Pain Points
1. **The Disconnected Customer (End-User)**
   - *Behavior*: Submits an email complaint, gets anxious waiting, and follows up via WhatsApp or Voice 2 hours later.
   - *Pain Point*: Being treated like a stranger on the follow-up. Friction, slow resolution, and lack of personalization.
2. **The Fatigued Agent (Frontline Worker)**
   - *Behavior*: Handles 50+ tickets daily. Reads long threads to gain context, manually searches knowledge bases (KBs), and types out repetitive responses.
   - *Pain Point*: Context switching, disjointed tooling, and manually executing multi-step workflows (e.g., pulling billing up in Stripe while chatting in Zendesk).
3. **The Efficiency-Driven CS Manager**
   - *Behavior*: Monitors dashboard SLAs, FCR (First Contact Resolution), and seat count budgets.
   - *Pain Point*: High operational costs holding back scalability. 

### User Journey 

**Before OmniCX:**
1. Customer emails support about a missing refund. 
2. 3 hours later, the customer calls support.
3. The IVR routes them to an agent who asks for their account number. The agent has no context of the email.
4. The agent puts the user on hold, switches to the email CRM, finds the ticket, switches to Stripe to issue the refund. Handle time: 12 minutes. Customer is frustrated.

**After OmniCX:**
1. Customer emails support. OmniCX ingests the email, tags Intent (`Refund`) and Sentiment (`Frustrated`).
2. 3 hours later, the customer calls. OmniCX recognizes the phone number, links it to the email, and routes exactly to the Agent Dashboard.
3. The Agent answers: *"Hi! I see you emailed us earlier about the missing refund. I have the workflow ready, let's process it now."*
4. The Agent clicks the AI-recommended `[1-Click Execute Refund]` button. Handle time: 2 minutes. Customer is delighted.

### MVP Features (Realistic for V1)
- **Universal Event Bus:** Normalizes WhatsApp, Webchat, and Email into a single chronological unified timeline.
- **Real-Time Context Engine:** Classifies incoming messages via an LLM to extract Intent, Sentiment, and Urgency.
- **Agent Copilot (Drafts & NBA):** Generates draft responses and recommends a "Next Best Action" (NBA) based on the user's intent.

### Future / Advanced Features
- **Voice-to-Text Action Parsing:** Ingesting real-time Voice streams to suggest actions mid-call.
- **Proactive Empathy:** If a customer is flagged as a churn risk (LTV > $5k, Sentiment > 90% Frustrated), the platform proactively auto-texts them a discount code before they even complain.

### Edge Cases & Failure Scenarios
- *Edge Case*: Identity resolution failure (Customer texts from an unknown number). *Fallback*: Prompt a quick OTP or verification link before merging the session into their master profile.
- *Failure*: LLM Hallucinates a refund policy. *Guardrail*: The MVP restricts the AI strictly to *suggestion status*. A human agent must click "Execute" (Human-in-the-Loop).

### Success Metrics
- **Business**: Decrease Average Handle Time (AHT) by >30%. Increase First Contact Resolution (FCR) by >15%.
- **Product**: 80% Agent Adoption of the AI-suggested Next Best Actions. 
- **AI**: >92% Intent Classification Precision.

---

## 2. AI SYSTEM BLUEPRINT

### End-to-End Data Flow
1. **Ingestion Layer:** Webhooks (Twilio for WhatsApp, SendGrid for Email) hit the API Gateway.
2. **Normalization & ID Resolution:** Payload translated to standard schema. Engine queries the **Customer Profile Store** to link the WhatsApp number to a master `User_ID`.
3. **AI Pipeline (Real-Time)**:
   - *Retrieve*: Query vector store (RAG) for the user's past 5 interactions and KB policy.
   - *Process (LLM)*: Extract structured JSON: `{ intent: "Billing", sentiment: "Angry", urgency_score: 85 }`.
4. **Decision Engine**: Combines the LLM intent with hardcoded business logic (e.g., *If Intent=Billing AND LTV>$100, NextBestAction = Authorize_Refund*).
5. **State Broadcast:** The updated ticket state and AI drafts are pushed via WebSockets to the React frontend.

### Component Design & LLM Usage
- **LLM vs. Traditional ML:** Use a fast LLM (e.g., Llama 3 8B or GPT-4o-mini) for Intent, Sentiment, and Auto-Drafting. Why? Because generative extraction requires zero training overhead compared to fine-tuning dozens of NLP models per intent.
- **RAG (Retrieval Augmented Generation):** Essential to prevent hallucinations. The LLM is injected with strict context: *"You are an assistant. The user is asking about shoes. Our inventory API shows we have 14 in stock. Draft a reply."*
- **Database Architecture:** Document-based DB (MongoDB) or JSON store for flexible multi-channel schemas.

### Tradeoffs & Decisions
- **Real-time vs Batch:** All customer-facing ingestion must be **Real-time** (latency < 2s) to facilitate live web chat. Batch processing is reserved for nightly analytics (e.g., calculating aggregate sentiment trends).
- **Latency Considerations:** LLM calls can be slow. Therefore, the UI will load the message instantly, and the AI features (Sentiment badge, Copilot draft) display a skeleton loader until the LLM returns.

### Safety & Accuracy Guardrails
- **Human-in-the-Loop (HITL):** LLMs cannot directly hit the Stripe API to refund money. They stage the payload, and an authenticated agent clicks "Approve."
- **Grounding Prompts:** LLM prompts explicitly contain: `Answer ONLY using the provided customer history. If you do not know, output ACTION: ESCALATE.`

---

## 3. UX / WIREFRAMES

**The OmniCX Agent Interface** is divided into a rapid-glance 3-Pane Layout to minimize context switching.

**Pane 1: The Intelligent Queue (Left Sidebar)**
- A list of active tickets sorted dynamically by AI-calculated *Urgency*, not just timestamps.
- Each item shows the Customer Name, Time, and an AI-generated Tag (e.g., `[High SLA Risk]`, `[Billing Issue]`).

**Pane 2: The Unified Timeline (Center Canvas)**
- The chronological chat interface. 
- *Distinguishing Channels*: Each message bubble has a tiny icon indicating origin (WhatsApp logo, Email envelope). 
- *System Events*: Inline gray pills clearly noting actions (e.g., `[System: Password Reset Email Dispatched]`).
- *Composer*: Below the chat, a single text box with a dropdown to select the outbound channel (reply via Email vs reply via SMS).

**Pane 3: The AI Copilot (Right Sidebar)**
- **Customer 360**: High-level data (LTV: $4,250 | Status: VIP | Frustration: 80%).
- **Context Summary**: 3 bullet points generated by the AI explaining the thread so the agent doesn't have to read the whole backlog.
- **Draft & Execute**: A pre-written text area reflecting the recommended response, resting directly above a large purple `[ ✨ Execute $10 Refund Workflow ]` button.

---

## 4. BUSINESS CASE

### Target Market
- **TAM**: The global Contact Center as a Service (CCaaS) and CRM market ($300B+). 
- **SAM**: Mid-Market to Enterprise B2C companies (E-commerce, FinTech, Telcos) handling >100k tickets/month.

### Cost Savings & ROI
- **The Math**: A 500-seat contact center paying agents $20/hr costs ~$20M/year natively.
- **The Savings**: Reducing AHT by 30% through zero-context-switching and 1-click executions allows the enterprise to handle the same volume with 350 agents, saving **$6,000,000 annually**.
- **ROI**: At a SaaS cost of $200/seat/month ($1.2M annually), the software pays for itself 5x over in operational savings alone, ignoring CSAT pipeline retention.

### Revenue Model
- **Platform Fee**: Base platform API access and storage.
- **Seat License**: $150 - $250 per agent/month.
- **Usage-Based (AI)**: $0.10 per AI-automated resolution (deflection) to align our incentives with the customer's cost savings.

### Competitive Differentiation
Legacy platforms (Zendesk, Salesforce) bolted AI onto aging relational databases as an afterthought (chatbots). **OmniCX is AI-Native:** We are not just summarizing text, we are extracting programmable *Intents* and marrying them with *Execution APIs* to build a true action-engine, not just a chatbot.
