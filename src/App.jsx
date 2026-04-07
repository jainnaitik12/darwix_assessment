import React, { useState, useEffect } from 'react';
import { 
  Inbox, Activity, Users, Settings, Search, Phone, 
  Mail, MessageSquare, AlertCircle, Sparkles, Send, Box, RefreshCw
} from 'lucide-react';
import './index.css';

const ChannelIcon = ({ channel, size = 16 }) => {
  switch(channel) {
    case 'twitter': return <MessageSquare size={size} color="#1da1f2" />;
    case 'webchat': return <MessageSquare size={size} color="#10b981" />;
    case 'email': return <Mail size={size} color="#8b92a5" />;
    case 'whatsapp': return <Phone size={size} color="#25D366" />;
    case 'system': return <RefreshCw size={size} color="#8b92a5" />;
    default: return <MessageSquare size={size} />;
  }
};

const App = () => {
  const [composerText, setComposerText] = useState("");
  const [channelSelect, setChannelSelect] = useState("webchat");
  const [dashboardData, setDashboardData] = useState(null);
  const [activeUserId, setActiveUserId] = useState("usr_sarah");

  const fetchState = async (userId = activeUserId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/dashboard/${userId}`);
      const data = await res.json();
      setDashboardData(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchState(activeUserId);
    const interval = setInterval(() => fetchState(activeUserId), 3000);
    return () => clearInterval(interval);
  }, [activeUserId]);

  // Inject auto-draft when switching users
  useEffect(() => {
    if (dashboardData?.activeUser?.copilot?.autoDraft) {
      setComposerText(dashboardData.activeUser.copilot.autoDraft);
    }
  }, [dashboardData?.activeUser?.id]);

  const handleAction = async () => {
    if (!dashboardData?.activeUser) return;
    await fetch(`http://localhost:5000/api/actions/execute/${activeUserId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actionId: dashboardData.activeUser.copilot.nextBestAction.actionId })
    });
    fetchState(activeUserId);
  };

  const handleSend = async () => {
    if (!composerText.trim() || !dashboardData?.activeUser) return;
    await fetch(`http://localhost:5000/api/agent/reply/${activeUserId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: composerText, channel: channelSelect })
    });
    setComposerText("");
    fetchState(activeUserId);
  };

  if (!dashboardData) return <div style={{padding: 20, color: 'white'}}>Loading OmniCX End-to-End Multi-Customer Engine...</div>;

  const { queue, activeUser } = dashboardData;
  const { customer, timeline, copilot } = activeUser || {}; // fallback if null

  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
      <nav className="sidebar">
        <div className="sidebar-icon"><Box size={24} /></div>
        <div style={{ margin: "20px 0", borderTop: "1px solid #272a33", width: "30px" }}></div>
        <div className="sidebar-icon active"><Inbox size={20} /></div>
        <div className="sidebar-icon"><Activity size={20} /></div>
        <div className="sidebar-icon"><Users size={20} /></div>
        <div style={{flex: 1}}></div>
        <div className="sidebar-icon"><Settings size={20} /></div>
      </nav>

      {/* Pane 1: Queue */}
      <div className="pane queue-pane">
        <div className="pane-header">
          <span>Unified Queue</span>
          <Search size={16} color="#8b92a5" />
        </div>
        <div className="queue-list">
          {queue.map(item => (
            <div key={item.id} className={`queue-item ${item.id === activeUserId ? 'active' : ''}`} onClick={() => setActiveUserId(item.id)}>
               <div className="queue-item-top">
                  <span className="queue-user">{item.user}</span>
                  <span className="queue-time">{item.time}</span>
               </div>
               <div className="queue-intent">{item.intent}</div>
               <span className={`badge ${item.urgency.includes('High') ? '' : item.urgency === 'Medium' ? 'medium' : 'low'}`}>
                 {item.urgency}
               </span>
            </div>
          ))}
        </div>
      </div>

      {/* Pane 2: Timeline */}
      <div className="pane timeline-pane">
        {activeUser ? (
          <>
            <div className="pane-header">
              <div style={{display: "flex", gap: "10px", alignItems: "center"}}>
                <span className="sentiment-dot"></span>
                <span>{customer.name}</span>
                <span style={{color: "#8b92a5", fontSize: "13px"}}>{customer.id}</span>
              </div>
              <div style={{display: "flex", gap: "12px", color: "#8b92a5"}}>
                <Phone size={18} cursor="pointer" />
                <Mail size={18} cursor="pointer" />
              </div>
            </div>
            
            <div className="timeline-feed">
              {timeline.map(msg => (
                <div key={msg.id} className={`message-wrapper ${msg.type}`}>
                  {msg.type !== 'system' ? (
                    <>
                      <div className="message-meta">
                        <ChannelIcon channel={msg.channel} />
                        <span>{msg.type === 'agent' ? 'You' : customer.name}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <div className="message-bubble">{msg.content}</div>
                    </>
                  ) : (
                    <div className="system-pill">
                        <ChannelIcon channel={msg.channel} size={14} />
                        {msg.content}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Composer */}
            <div className="composer-container">
              <div className="composer-input-area">
                  <textarea 
                    className="composer-textarea" 
                    placeholder="Type your reply here..."
                    value={composerText}
                    onChange={e => setComposerText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                  />
                  <div className="composer-actions">
                    <select className="channel-selector" value={channelSelect} onChange={(e) => setChannelSelect(e.target.value)}>
                      <option value="webchat">Web Chat</option>
                      <option value="email">Email</option>
                      <option value="twitter">Twitter DM</option>
                      <option value="whatsapp">WhatsApp</option>
                    </select>
                    <button className="btn-send" onClick={handleSend}><Send size={16} /></button>
                  </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#8b92a5'}}>
            Select a ticket from the queue
          </div>
        )}
      </div>

      {/* Pane 3: AI Copilot */}
      <div className="pane copilot-pane">
        <div className="pane-header" style={{backgroundColor: "#0a0b0d", borderBottom: "none"}}>
          <span style={{display: "flex", alignItems: "center", gap: "8px"}}>
            <Sparkles size={16} className="sparkle-icon" /> AI Copilot
          </span>
        </div>

        {activeUser && (
          <>
            <div className="copilot-section">
              <div className="copilot-section-title">Customer 360</div>
              <div className="customer-360">
                <div className="data-row"><span className="data-label">LTV</span><span className="data-value">{customer.ltv}</span></div>
                <div className="data-row"><span className="data-label">Status</span><span className="data-value" style={{color: "#10b981"}}>{customer.status}</span></div>
                <div className="data-row"><span className="data-label">Frustration</span><span className="data-value" style={{color: "#ef4444"}}>{customer.frustrationLevel}/100</span></div>
              </div>
            </div>

            <div className="copilot-section">
              <div className="copilot-section-title">Context Summary</div>
              <div className="ai-summary-box">
                <ul className="summary-list">
                    {copilot.summary.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="copilot-section" style={{ borderBottom: "none" }}>
              <div className="copilot-section-title" style={{color: "#8b5cf6"}}>Recommended Action</div>
              <div className="nba-card">
                  <div className="nba-title">{copilot.nextBestAction.title}</div>
                  <div className="nba-desc">{copilot.nextBestAction.description}</div>
                  {copilot.nextBestAction.actionId !== 'none' && (
                    <button className="btn-primary" onClick={handleAction}>
                      <Sparkles size={16} /> Execute Workflow
                    </button>
                  )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default App;
