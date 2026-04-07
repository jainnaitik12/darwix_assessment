# OmniCX: AI-Powered Omnichannel Customer Experience Platform

## 1. Product Requirements Document (PRD)

### Problem Statement
Customers today interact with businesses across multiple channels—voice, WhatsApp, email, social media, and web chat. In most organizations, these channels are siloed. When a customer switches from web chat to voice, they are forced to repeat their issue, endure long wait times, and experience inconsistent resolutions. Support agents suffer from high cognitive load, constantly switching between disjointed CRMs, email clients, and telephony dashboards without a unified context or intelligent assistance.

### Target Users
1. **End Customers**: Users seeking quick, frictionless, and accurate resolutions to their inquiries without having to repeat their problems. Pain points: high wait times, siloed interactions, repetitive inputs.
2. **Support Agents**: The frontline workers interacting with customers. Pain points: context switching, navigating outdated systems, manual data entry, fatigue from repetitive tasks.
3. **CS Managers / Operations**: Supervisors monitoring SLAs, CSAT, and operational efficiency. Pain points: lack of visibility across channels, expensive scaling of human teams.

### User Journey (Before vs. After)
* **Before**: A customer emails a complaint. Two hours later, impatient, they call. The IVR routes them to a voice agent who has no context of the email. The customer gets frustrated, the agent manually searches the CRM, and the call takes 10+ minutes.
* **After (OmniCX)**: A customer emails a complaint. OmniCX extracts intent (Refund) and sentiment (Frustrated). When they call 2 hours later, OmniCX identifies the user, links it to their email, and the Voice AI / Agent greets them: *"Hi, I see you recently emailed us about a refund. Let's get that sorted right now."* The agent dashboard already displays a drafted response and a 1-click execution button to issue the refund. Handle time drops to 2 minutes.

### Key User Stories
- **P0**: As an agent, I want to see a unified chronological timeline of all customer interactions (WhatsApp, Voice, Email) so I don't have to ask the customer to repeat themselves.
- **P0**: As an agent, I want the system to automatically analyze incoming customer messages, extract the main intent, and predict urgency (sentiment) so I can prioritize correctly.
- **P0**: As an agent, I want the AI to draft the "Next Best Action" (e.g., generating a refund link, suggesting an email response) so I can resolve tickets in a single click.
- **P1**: As a customer, I want to seamlessly transition a conversation from an automated WhatsApp bot to a human agent without losing the context of what I already typed.

### MVP Features
- Unified Multichannel Timeline (Web chat, Email, Social)
- Real-time LLM-driven Intent & Sentiment classification
- Agent Copilot (Auto-drafting replies based on context)
- Next Best Action Recommendation Engine (1-click workflows)
- Mock Data Integration (No external CRM credentials required for prototype)

### Success Metrics
- **Business**: Reduction in Average Handle Time (AHT) by 30-40%; 15% increase in First Contact Resolution (FCR).
- **Product**: 80% Agent Adoption Rate of AI-suggested Next Best Actions; CSAT improvement.
- **AI**: >90% Intent Classification Accuracy; <5% Hallucination rate in generated drafts.

---

## 2. AI System Blueprint

### End-to-End Data Flow
1. **Ingestion Layer**: Webhooks receive messages from WhatsApp, Email servers, or Web Chat.
2. **Normalization**: Messages are translated into a standardized schema `(userId, timestamp, channel, content)` and piped into a queue.
3. **AI Triage & Context Retrieval (RAG)**: 
   - Retrieve historical user data from the Customer Profile Store.
   - LLM processes the payload: extracting sentiment (Negative/Neutral/Positive) and intent (e.g., Billing, Support, Sales).
4. **Action Engine**: Rule-based + LLM heuristics evaluate the intent against the user state to compute the **Next Best Action** (e.g., "Issue $10 Credit", "Send Password Reset").
5. **Real-time Broadcast**: The unified dashboard state is updated via WebSockets (or polling in MVP) to notify the Agent's UI.

### Component Design
- **Intent Classification & Sentiment Detection**: Fast, low-latency LLM usage (or smaller models like BERT for production, but LLM for MVP).
- **Customer Profile Store**: Stores a unified graph of identity across handles (Phone, Email, Web ID).
- **Decision Engine**: Combines strict business guardrails (cannot refund >$50 without approval) with LLM recommendations.
- **Safety & Guardrails**: Human-in-the-loop (HITL). In MVP, the AI *suggests* actions and drafts, but the Agent *executes* them. Hallucination prevention is handled by grounding the LLM in existing customer data.

---

## 3. UX / Wireframes

### The Agent Dashboard (Unified Interface)
- **Left Sidebar (Customer Context)**: Displays Customer Profile (Name, lifetime value, contact info) and Active Status.
- **Center Canvas (Omnichannel Timeline)**: A chat UI, but each bubble indicates the source channel via an icon (WhatsApp icon, Email icon, Web icon). System events (e.g., "AI automatically created ticket") are interleaved inline as gray status cards.
- **Right Sidebar (AI Copilot / Next Best Action)**:
  - **Sentiment Indicator**: Visual badge (e.g., Red = Frustrated, Green = Happy).
  - **Identified Intent**: Tag (e.g., "Return Request").
  - **Suggested Response**: A text box pre-filled by the LLM that the agent can edit or send immediately.
  - **Action Buttons**: Fast execution triggers (e.g., `[ Process $10 Refund ]`, `[ Escalate to Tier 2 ]`).

---

## 4. Business Case

- **Target Market**: Mid-market to Enterprise B2C companies (E-commerce, FinTech, Telcos). TAM is effectively the $300B+ Customer Experience / CCaaS market.
- **Cost Savings**: By reducing AHT by 30% and deflecting 20% of tickets via automation, a 500-seat contact center saves millions annually in operational costs.
- **Revenue Model**: SaaS model based on a per-seat agent license + Usage-based pricing on AI inferences (per conversation resolved by AI).
- **Competitive Differentiation**: Unlike legacy CRMs (Zendesk, Salesforce) that *bolt on* AI as an afterthought, OmniCX is designed AI-native from the ground up prioritizing action execution over text-generation.

---

## Prototype Implementation Plan

### Technical Architecture for Prototype
Because we cannot use real external API keys, the prototype will be built locally end-to-end to perfectly simulate this environment.

* **Backend**: Node.js + Express.
  * In-memory / SQLite Data Store representing the Customer Data, Webhook states, and timelines.
  * A Mock "Heuristic LLM" service to inspect messages and generate Intent, Sentiment, and Actions without needing OpenAI keys.
* **Frontend**: React (using Vite) + Tailwind CSS / Vanilla CSS framework.
  * Agent Dashboard UI with glassmorphism, responsive grids, and modern typography.
  * Real-time sync (or short-polling) simulating live inbound chats and webhooks.

### Proposed Changes
If you approve this plan, I will review the existing `backend` and `src` directories to ensure:
1. The backend perfectly models the NLP triage (mocked), state management, and unified timelines.
2. The frontend is transformed into a high-fidelity, visually stunning dashboard (incorporating modern aesthetics, animations, and the 3-pane layout outlined in UX).
3. Scripts are provided to simulate inbound user traffic from WhatsApp/Email to demonstrate the system live.

> [!IMPORTANT]
> Please review the PM deliverables above. Are you satisfied with the PRD, System Blueprint, UX rules, and Business case? Once approved, we will finalize the codebase to reflect this full-stack prototype.
