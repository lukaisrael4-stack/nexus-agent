import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { initPuter, loginWithPuter, logoutFromPuter } from './services/puterService';
import { nexusAgentRouter, processFile } from './services/nexusAgent';
import { loadMemory, saveDraft, getQueue, removeFromQueue, getAnalytics } from './services/memoryService';
import { chatWithAI } from './services/aiService';
import { getPlatformStatus, connectPlatform, disconnectPlatform, PLATFORMS } from './services/platformService';
import { ApprovalGate, NotificationBanner } from './components/ApprovalGate';
import { showNotification, requestPermission, checkPermission } from './services/notificationService';
import SkillsPage from './pages/SkillsPage';
import HistoryPage from './pages/HistoryPage';
import OnboardingPage from './pages/OnboardingPage';

// Icons as SVG
const Icons = {
  home: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
  create: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-4v-6H5v-4h6V5h4v6h6v4z"/></svg>,
  calendar: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>,
  analytics: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>,
  agent: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.35z"/></svg>,
  close: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  send: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>,
  attach: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  history: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.67V8H12z"/></svg>,
  skill: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
};

// Main App
function App() {
  const [initMode, setInitMode] = useState('loading');
  const [initialized, setInitialized] = useState(false);
  const [notification, setNotification] = useState(null);
  
  useEffect(() => {
    // Request notification permission on load
    checkPermission();
    
    // Listen for in-app notifications
    const handleNotification = (e) => {
      setNotification({ title: e.detail.title, message: e.detail.message });
      setTimeout(() => setNotification(null), e.detail.duration || 5000);
    };
    window.addEventListener('nexus-notification', handleNotification);
    
    initPuter().then(ok => {
      setInitialized(ok);
      setInitMode(ok ? 'ready' : 'login');
    });
    
    return () => window.removeEventListener('nexus-notification', handleNotification);
  }, []);
  
  if (initMode === 'loading') {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="neon-glow" style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'breathe 2s infinite' }}>
            <Icons.agent />
          </div>
          <p style={{ color: 'var(--cyan)' }}>Initializing NEXUS AGENT...</p>
        </div>
      </div>
    );
  }
  
  if (initMode === 'login') {
    return <Login onLogin={() => setInitMode('ready')} />;
  }
  
  return (
    <BrowserRouter>
      <div className="app">
        {notification && (
          <NotificationBanner 
            title={notification.title} 
            message={notification.message}
            onClose={() => setNotification(null)}
          />
        )}
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/social" element={<SocialHubPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
        <NexusAgentFAB />
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

// Login Screen
function Login({ onLogin }) {
  return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="glass card" style={{ width: '100%', maxWidth: 360, textAlign: 'center', padding: 40 }}>
        <div className="neon-glow" style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icons.agent style={{ width: 40, height: 40 }} />
        </div>
        <h1 style={{ fontSize: 28, marginBottom: 8, background: 'linear-gradient(135deg, var(--cyan), var(--violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>NEXUS AGENT</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Autonomous AI Social Media System</p>
        
        <button className="btn-primary" style={{ width: '100%' }} onClick={async () => {
          await loginWithPuter();
          onLogin();
        }}>
          Connect with Puter
        </button>
        
        <p style={{ marginTop: 24, fontSize: 13, color: 'var(--text-secondary)' }}>
          User-pays model • No backend • No API storage
        </p>
      </div>
    </div>
  );
}

// Dashboard
function Dashboard() {
  const [suggestion, setSuggestion] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [queue, setQueue] = useState([]);
  
  useEffect(() => {
    loadMemory().then(mem => {
      setAnalytics(mem.analytics);
      setQueue(mem.queue || []);
    });
  }, []);
  
  const handleSuggestion = async (input) => {
    setSuggestion('thinking');
    await nexusAgentRouter(input);
    setSuggestion('');
  };
  
  return (
    <div className="page-container">
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Your AI-powered command center</p>
      </header>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 16 }}>
        <div className="glass card">
          <div className="stat-value">{analytics?.totalPosts || 0}</div>
          <div className="stat-label">Posts</div>
        </div>
        <div className="glass card">
          <div className="stat-value">{analytics?.totalEngagement || 0}</div>
          <div className="stat-label">Engagement</div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="glass card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          <NavLink to="/create" className="btn-icon" style={{ textAlign: 'center', padding: 12 }}>
            <div style={{ fontSize: 20 }}>✍️</div>
            <div style={{ fontSize: 11, marginTop: 4 }}>Write</div>
          </NavLink>
          <NavLink to="/create" className="btn-icon" style={{ textAlign: 'center', padding: 12 }}>
            <div style={{ fontSize: 20 }}>🖼️</div>
            <div style={{ fontSize: 11, marginTop: 4 }}>Image</div>
          </NavLink>
          <NavLink to="/create" className="btn-icon" style={{ textAlign: 'center', padding: 12 }}>
            <div style={{ fontSize: 20 }}>🎬</div>
            <div style={{ fontSize: 11, marginTop: 4 }}>Video</div>
          </NavLink>
          <NavLink to="/calendar" className="btn-icon" style={{ textAlign: 'center', padding: 12 }}>
            <div style={{ fontSize: 20 }}>📅</div>
            <div style={{ fontSize: 11, marginTop: 4 }}>Schedule</div>
          </NavLink>
        </div>
      </div>
      
      {queue.length > 0 && (
        <div className="glass card">
          <div className="card-title">Up Next</div>
          {queue.slice(0, 3).map(item => (
            <div key={item.id} style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <p style={{ fontSize: 14 }}>{item.content?.slice(0, 50)}...</p>
              <p style={{ fontSize: 12, color: 'var(--cyan)' }}>{item.scheduledTime || 'pending'}</p>
            </div>
          ))}
          <NavLink to="/calendar" style={{ color: 'var(--cyan)', fontSize: 14 }}>View all →</NavLink>
        </div>
      )}
      
      <div className="glass card">
        <div className="card-title">✨ AI Suggestion</div>
        {suggestion === 'thinking' ? (
          <p style={{ color: 'var(--text-secondary)' }}>Thinking...</p>
        ) : (
          <button className="btn-primary" style={{ width: '100%' }} onClick={() => handleSuggestion('What should I post today?')}>
            Get Suggestion
          </button>
        )}
      </div>
    </div>
  );
}

// Create Page
function CreatePage() {
  const [mode, setMode] = useState('post');
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [approvalOpen, setApprovalOpen] = useState(false);
  
  const handleGenerate = async () => {
    if (!input.trim()) return;
    setGenerating(true);
    setResult(null);
    
    const type = mode === 'image' ? 'create_image' : mode === 'video' ? 'make_video' : mode === 'thread' ? 'thread' : 'content';
    const response = await nexusAgentRouter(`${type}: ${input}`);
    
    setResult(response);
    setGenerating(false);
  };
  
  const handlePostWithApproval = () => {
    setApprovalOpen(true);
  };
  
  return (
    <div className="page-container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Create</h1>
      
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['post', 'thread', 'image', 'video'].map(m => (
          <button
            key={m}
            className={`btn-icon ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}
            style={{ flex: 1, textTransform: 'capitalize', borderColor: mode === m ? 'var(--cyan)' : undefined }}
          >
            {m}
          </button>
        ))}
      </div>
      
      <div className="glass card">
        <textarea
          className="input-field"
          placeholder={mode === 'image' ? 'Describe what you want to generate...' : `What do you want to create?`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          style={{ resize: 'none', minHeight: 100 }}
        />
        
        <button className="btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={handleGenerate} disabled={generating}>
          {generating ? 'Generating...' : `Generate ${mode}`}
        </button>
      </div>
      
      {result && (
        <div className="glass card">
          <div style={{ marginBottom: 12 }}>{result.message}</div>
          
          {result.type === 'image' && result.imageUrl && (
            <img src={result.imageUrl} alt="Generated" style={{ width: '100%', borderRadius: 12, marginBottom: 12 }} />
          )}
          
          {result.type !== 'image' && result.content && (
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: 14, marginBottom: 12 }}>{result.content}</pre>
          )}
          
          <div style={{ display: 'flex', gap: 8 }}>
            {result.actions?.includes('Post Now') && (
              <button className="btn-primary" style={{ flex: 1 }} onClick={handlePostWithApproval}>
                Post Now
              </button>
            )}
            {result.actions?.map(action => (
              <button key={action} className="btn-icon" style={{ flex: 1, padding: '10px 12px', fontSize: 13 }}>
                {action}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <ApprovalGate 
        isOpen={approvalOpen} 
        onClose={() => setApprovalOpen(false)}
        content={result?.content}
        type={mode}
        onApprove={async () => {
          await showNotification('Post Published', { body: 'Your post is now live!' });
        }}
      />
    </div>
  );
}

// Calendar Page
function CalendarPage() {
  const [queue, setQueue] = useState([]);
  
  useEffect(() => {
    getQueue().then(setQueue);
  }, []);
  
  const handleRemove = async (id) => {
    await removeFromQueue(id);
    setQueue(queue.filter(q => q.id !== id));
  };
  
  return (
    <div className="page-container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Queue</h1>
      
      {queue.length === 0 ? (
        <div className="glass card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--text-secondary)' }}>No posts in queue</p>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Ask the Agent to schedule something</p>
        </div>
      ) : (
        queue.map(item => (
          <div key={item.id} className="glass card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <p style={{ marginBottom: 8 }}>{item.content}</p>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="status-dot status-connected" />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.scheduledTime || 'Pending'}</span>
                  <span style={{ fontSize: 13, color: 'var(--violet)' }}>{item.platform}</span>
                </div>
              </div>
              <button className="btn-icon" onClick={() => handleRemove(item.id)}>✕</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// Analytics Page
function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    getAnalytics().then(data => {
      setAnalytics(data);
      setLoading(false);
    });
  }, []);
  
  if (loading) {
    return (
      <div className="page-container">
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Analytics</h1>
        <div className="glass card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
        </div>
      </div>
    );
  }
  
  const weeklyData = [
    { day: 'Mon', posts: 2, engagement: 150 },
    { day: 'Tue', posts: 1, engagement: 80 },
    { day: 'Wed', posts: 3, engagement: 220 },
    { day: 'Thu', posts: 2, engagement: 190 },
    { day: 'Fri', posts: 1, engagement: 60 },
    { day: 'Sat', posts: 2, engagement: 140 },
    { day: 'Sun', posts: 1, engagement: 95 }
  ];
  
  const maxEngagement = Math.max(...weeklyData.map(d => d.engagement));
  
  return (
    <div className="page-container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Analytics</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="glass card">
          <div className="stat-value">{analytics?.totalPosts || 0}</div>
          <div className="stat-label">Total Posts</div>
        </div>
        <div className="glass card">
          <div className="stat-value">{analytics?.totalEngagement || 0}</div>
          <div className="stat-label">Engagement</div>
        </div>
      </div>
      
      <div className="glass card">
        <div className="card-title">This Week</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 150, paddingTop: 20, gap: 8 }}>
          {weeklyData.map((d, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div 
                style={{ 
                  width: '100%', 
                  height: `${(d.engagement / maxEngagement) * 100}px`, 
                  background: 'linear-gradient(180deg, var(--cyan), var(--violet))',
                  borderRadius: '4px 4px 0 0',
                  minHeight: 4
                }} 
              />
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{d.day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Social Hub Page
function SocialHubPage() {
  const [platforms, setPlatforms] = useState([]);
  const [connecting, setConnecting] = useState(null);
  
  useEffect(() => {
    getPlatformStatus().then(setPlatforms);
  }, []);
  
  const handleConnect = async (platformId) => {
    setConnecting(platformId);
    await connectPlatform(platformId);
    const updated = await getPlatformStatus();
    setPlatforms(updated);
    setConnecting(null);
  };
  
  const handleDisconnect = async (platformId) => {
    await disconnectPlatform(platformId);
    const updated = await getPlatformStatus();
    setPlatforms(updated);
  };
  
  const platformList = Object.values(PLATFORMS);
  
  return (
    <div className="page-container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Social Hub</h1>
      
      <div className="glass card" style={{ marginBottom: 16 }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Connect accounts for one-click posting.
        </p>
      </div>
      
      {platformList.map(platform => {
        const connected = platforms.find(p => p.id === platform.id)?.connected || false;
        
        return (
          <div key={platform.id} className="glass card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: platform.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24
              }}>
                {platform.icon}
              </div>
              
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{platform.name}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {connected ? 'Connected' : 'Not connected'}
                </p>
              </div>
              
              {connecting === platform.id ? (
                <button className="btn-icon" disabled style={{ opacity: 0.5 }}>Connecting...</button>
              ) : connected ? (
                <button 
                  className="btn-icon" 
                  onClick={() => handleDisconnect(platform.id)}
                  style={{ color: 'var(--warning)' }}
                >
                  ✕
                </button>
              ) : (
                <button 
                  className="btn-primary" 
                  onClick={() => handleConnect(platform.id)}
                  style={{ padding: '10px 16px', fontSize: 13 }}
                >
                  Connect
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Settings Page
function SettingsPage() {
  const [memory, setMemory] = useState(null);
  const [model, setModel] = useState('gemini-2.5-flash');
  
  useEffect(() => {
    loadMemory().then(setMemory);
  }, []);
  
  return (
    <div className="page-container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Settings</h1>
      
      <div className="glass card">
        <div className="card-title">AI Model</div>
        <select className="select-field" value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
          <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
          <option value="gpt-4o">GPT-4o</option>
          <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
        </select>
      </div>
      
      <div className="glass card">
        <div className="card-title">Brand</div>
        <p style={{ fontSize: 14, marginBottom: 8 }}>Name: {memory?.brand?.name || 'Sacred Dark'}</p>
        <p style={{ fontSize: 14, marginBottom: 8 }}>Niche: {memory?.niche?.name || 'Not set'}</p>
        <p style={{ fontSize: 14 }}>Voice: {memory?.instructions?.brandVoice || 'Not set'}</p>
      </div>
      
      <div className="glass card">
        <div className="card-title">Notifications</div>
        <button 
          className="btn-primary" 
          style={{ width: '100%' }}
          onClick={async () => {
            const perm = await requestPermission();
            alert(perm === 'granted' ? 'Notifications enabled!' : 'Permission denied');
          }}
        >
          Enable Push Notifications
        </button>
      </div>
      
      <div className="glass card">
        <div className="card-title">Account</div>
        <button className="btn-primary" style={{ width: '100%', background: 'var(--error)', color: '#fff' }} onClick={() => {
          logoutFromPuter();
          window.location.reload();
        }}>
          Disconnect Puter
        </button>
      </div>
    </div>
  );
}

// Bottom Navigation
function BottomNav() {
  const location = useLocation();
  
  return (
    <nav className="nav-bottom">
      <NavLink to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
        <span className="nav-icon">{Icons.home}</span>
        Home
      </NavLink>
      <NavLink to="/create" className={`nav-item ${location.pathname === '/create' ? 'active' : ''}`}>
        <span className="nav-icon">{Icons.create}</span>
        Create
      </NavLink>
      <NavLink to="/calendar" className={`nav-item ${location.pathname === '/calendar' ? 'active' : ''}`}>
        <span className="nav-icon">{Icons.calendar}</span>
        Queue
      </NavLink>
      <NavLink to="/analytics" className={`nav-item ${location.pathname === '/analytics' ? 'active' : ''}`}>
        <span className="nav-icon">{Icons.analytics}</span>
        Stats
      </NavLink>
      <NavLink to="/settings" className={`nav-item ${location.pathname === '/settings' ? 'active' : ''}`}>
        <span className="nav-icon">{Icons.settings}</span>
        More
      </NavLink>
    </nav>
  );
}

// NEXUS AGENT FAB
function NexusAgentFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const panelRef = useRef(null);
  const fileInputRef = useRef(null);
  
  useEffect(() => {
    const handleResize = () => {
      const fab = document.querySelector('.fab-container');
      if (fab) {
        const offset = window.innerHeight - window.visualViewport?.height || 0;
        fab.style.bottom = `calc(24px + ${offset}px + env(safe-area-inset-bottom))`;
      }
    };
    
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => window.visualViewport?.removeEventListener('resize', handleResize);
  }, []);
  
  const handleSend = async () => {
    if (!input.trim() || isThinking) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsThinking(true);
    
    const response = await nexusAgentRouter(userMsg);
    
    setMessages(prev => [...prev, { role: 'assistant', content: response.message || response.content || 'Processing...' }]);
    setIsThinking(false);
  };
  
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];
      const fileData = {
        name: file.name,
        mimeType: file.type,
        data: base64
      };
      
      setMessages(prev => [...prev, { role: 'user', content: `[Shared file: ${file.name}]` }]);
      setIsThinking(true);
      
      const response = await processFile(fileData, 'Analyze this file');
      setMessages(prev => [...prev, { role: 'assistant', content: response.message || 'Analyzed file' }]);
      setIsThinking(false);
    };
    reader.readAsDataURL(file);
  };
  
  return (
    <>
      <div className="fab-container">
        {isThinking && (
          <div style={{
            position: 'absolute',
            width: 60,
            height: 60,
            borderRadius: '50%',
            border: '2px solid var(--cyan)',
            animation: 'pulse-ring 1.5s infinite'
          }} />
        )}
        
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--cyan), var(--violet))',
            border: 'none',
            boxShadow: '0 0 30px var(--cyan-glow)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#000'
          }}
        >
          <Icons.agent style={{ width: 28, height: 28 }} />
        </button>
      </div>
      
      {isOpen && (
        <div className="agent-panel" ref={panelRef}>
          <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--cyan), var(--violet))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icons.agent style={{ width: 18, height: 18, color: '#000' }} />
              </div>
              <span style={{ fontWeight: 700 }}>NEXUS AGENT</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <NavLink to="/skills" onClick={() => setIsOpen(false)} style={{ color: 'var(--cyan)', fontSize: 12 }}>Skills</NavLink>
              <NavLink to="/history" onClick={() => setIsOpen(false)} style={{ color: 'var(--cyan)', fontSize: 12 }}>History</NavLink>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <Icons.close />
              </button>
            </div>
          </div>
          
          <div className="agent-messages">
            {messages.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 40 }}>
                Ask me anything.<br/>I can generate content, images, videos, schedule posts, and more.
              </p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`message-bubble ${msg.role === 'user' ? 'message-user' : 'message-agent'}`}>
                {msg.content}
              </div>
            ))}
            {isThinking && (
              <div className="message-bubble message-agent">
                <span style={{ animation: 'breathe 1s infinite' }}>Thinking...</span>
              </div>
            )}
          </div>
          
          <div className="agent-input">
            <button className="btn-icon" onClick={() => fileInputRef.current?.click()}>
              <Icons.attach />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.txt,.csv,.json,.mp3,.mp4"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            
            <input
              className="input-field"
              placeholder="Message NEXUS..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              style={{ flex: 1 }}
            />
            
            <button className="btn-icon" onClick={handleSend} disabled={!input.trim() || isThinking}>
              <Icons.send />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default App;