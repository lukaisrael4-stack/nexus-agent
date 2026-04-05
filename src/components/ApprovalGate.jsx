import React, { useState, useEffect, useRef } from 'react';
import { checkPermission, requestPermission, showNotification } from '../services/notificationService';

// Icons
const Icons = {
  check: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  close: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  warning: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>,
  bell: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>,
  schedule: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-9H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
};

// Approval Gate Modal
function ApprovalGate({ isOpen, onClose, content, onApprove, onReject, type = 'post', platform = 'twitter' }) {
  const [step, setStep] = useState('review'); // review, confirm, done
  
  if (!isOpen) return null;

  const handleApprove = () => {
    setStep('done');
    onApprove?.();
    setTimeout(() => {
      setStep('review');
      onClose?.();
    }, 1500);
  };

  const handleReject = () => {
    setStep('review');
    onReject?.();
    onClose?.();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 20000,
      padding: 20
    }}>
      <div className="glass" style={{
        width: '100%',
        maxWidth: 400,
        padding: 24,
        borderRadius: 16
      }}>
        {step === 'review' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'var(--warning)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icons.warning style={{ color: '#000' }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18 }}>Human Approval Required</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                  {type} for {platform}
                </p>
              </div>
            </div>

            <div style={{
              background: 'var(--bg-secondary)',
              padding: 16,
              borderRadius: 12,
              marginBottom: 20,
              maxHeight: 200,
              overflow: 'auto'
            }}>
              <p style={{ margin: 0, fontSize: 14, whiteSpace: 'pre-wrap' }}>
                {content?.slice(0, 500)}
                {content?.length > 500 && '...'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button 
                className="btn-primary"
                style={{ flex: 1, background: 'var(--error)' }}
                onClick={handleReject}
              >
                Reject
              </button>
              <button 
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={handleApprove}
              >
                Approve
              </button>
            </div>
          </>
        )}

        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'var(--success)',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Icons.check style={{ width: 30, height: 30, color: '#fff' }} />
            </div>
            <h3 style={{ margin: 0 }}>Approved!</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Post will be published</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Notification Banner
function NotificationBanner({ title, message, onClose }) {
  return (
    <div style={{
      position: 'fixed',
      top: 'env(safe-area-inset-top)',
      left: 0,
      right: 0,
      background: 'linear-gradient(135deg, var(--cyan), var(--violet))',
      padding: '12px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 30000,
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Icons.bell style={{ width: 20, height: 20, color: '#000' }} />
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#000' }}>{title}</p>
          {message && <p style={{ margin: 0, fontSize: 12, color: '#333' }}>{message}</p>}
        </div>
      </div>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <Icons.close style={{ width: 20, height: 20, color: '#000' }} />
      </button>
    </div>
  );
}

export { ApprovalGate, NotificationBanner };