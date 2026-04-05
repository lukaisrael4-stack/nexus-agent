import React, { useState, useEffect } from 'react';
import { getDrafts, getQueue, getChatHistory } from '../services/memoryService';

// Icons
const Icons = {
  history: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>,
  draft: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>,
  clock: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-9H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  delete: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>,
  copy: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
};

function HistoryPage() {
  const [tab, setTab] = useState('drafts');
  const [drafts, setDrafts] = useState([]);
  const [history, setHistory] = useState([]);
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setDrafts(await getDrafts());
    setQueue(await getQueue());
    setHistory(await getChatHistory());
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>History</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['drafts', 'queue', 'chat'].map(t => (
          <button
            key={t}
            className={`btn-icon ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
            style={{ flex: 1, textTransform: 'capitalize', borderColor: tab === t ? 'var(--cyan)' : undefined }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Drafts Tab */}
      {tab === 'drafts' && (
        drafts.length === 0 ? (
          <div className="glass card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-secondary)' }}>No drafts yet</p>
          </div>
        ) : (
          drafts.map((draft, i) => (
            <div key={draft.id || i} className="glass card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--violet)', textTransform: 'uppercase' }}>
                    Draft v{(draft.version || 1)}
                  </span>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {formatDate(draft.createdAt)}
                </span>
              </div>
              
              <p style={{ fontSize: 14, marginBottom: 12 }}>
                {draft.content?.slice(0, 150)}
                {draft.content?.length > 150 && '...'}
              </p>
              
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-icon" style={{ flex: 1, padding: '8px 12px' }}>
                  <Icons.edit /> Edit
                </button>
                <button className="btn-icon" style={{ flex: 1, padding: '8px 12px' }}>
                  <Icons.copy /> Copy
                </button>
              </div>
            </div>
          ))
        )
      )}

      {/* Queue Tab */}
      {tab === 'queue' && (
        queue.length === 0 ? (
          <div className="glass card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-secondary)' }}>Queue is empty</p>
          </div>
        ) : (
          queue.map((item, i) => (
            <div key={item.id || i} className="glass card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--cyan)' }}>
                  {item.status || 'pending'}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {formatDate(item.queuedAt)}
                </span>
              </div>
              
              <p style={{ fontSize: 14 }}>
                {item.content?.slice(0, 100)}
                {item.content?.length > 100 && '...'}
              </p>
              
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 8 }}>
                Scheduled: {item.scheduledTime || 'Not set'} • {item.platform || 'twitter'}
              </div>
            </div>
          ))
        )
      )}

      {/* Chat History Tab */}
      {tab === 'chat' && (
        history.length === 0 ? (
          <div className="glass card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-secondary)' }}>No chat history</p>
          </div>
        ) : (
          history.slice(-20).reverse().map((msg, i) => (
            <div key={i} className="glass card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ 
                  fontSize: 11, 
                  color: msg.role === 'user' ? 'var(--cyan)' : 'var(--violet)',
                  textTransform: 'uppercase'
                }}>
                  {msg.role}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {formatDate(msg.timestamp)}
                </span>
              </div>
              
              <p style={{ fontSize: 14 }}>
                {msg.content?.slice(0, 200)}
                {msg.content?.length > 200 && '...'}
              </p>
            </div>
          ))
        )
      )}
    </div>
  );
}

export default HistoryPage;