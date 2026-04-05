import React, { useState } from 'react';
import { speakWithWebSpeech, stopSpeaking, isSpeaking } from '../services/voiceService';

// Icons
const Icons = {
  play: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>,
  stop: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h12v12H6z"/></svg>,
  speaker: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
};

// Voice Playback Button
function VoicePlaybackButton({ text, voiceIndex = 0 }) {
  const [playing, setPlaying] = useState(false);
  
  const handlePlay = async () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    
    if (!text) return;
    
    setPlaying(true);
    
    try {
      await speakWithWebSpeech(text, voiceIndex, 1, 1);
    } catch (e) {
      console.error('Playback error:', e);
    }
    
    setPlaying(false);
  };
  
  if (!text) return null;
  
  return (
    <button
      onClick={handlePlay}
      className="btn-icon"
      style={{
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 13
      }}
      title={playing ? 'Stop' : 'Listen'}
    >
      {playing ? <><Icons.stop style={{ width: 14, height: 14 }} /> Stop</> : <><Icons.speaker style={{ width: 14, height: 14 }} /> Listen</>}
    </button>
  );
}

// Compact voice button
function VoiceButton({ text, compact = false }) {
  const [playing, setPlaying] = useState(false);
  
  const handlePlay = async () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    
    setPlaying(true);
    
    try {
      await speakWithWebSpeech(text, 0, 1.1, 1);
    } catch (e) {
      console.error(e);
    }
    
    setPlaying(false);
  };
  
  return (
    <button
      onClick={handlePlay}
      title={playing ? 'Stop' : 'Listen'}
      style={{
        width: compact ? 32 : 36,
        height: compact ? 32 : 36,
        borderRadius: '50%',
        background: playing ? 'var(--error)' : 'var(--bg-secondary)',
        border: '1px solid rgba(255,255,255,0.1)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: playing ? '#fff' : 'var(--text-secondary)',
        transition: 'all 0.2s'
      }}
    >
      {playing ? (
        <Icons.stop style={{ width: 14, height: 14 }} />
      ) : (
        <Icons.speaker style={{ width: 14, height: 14 }} />
      )}
    </button>
  );
}

// Voice settings
function VoiceSettings({ onSave }) {
  const [selectedVoice, setSelectedVoice] = useState(0);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [previewText, setPreviewText] = useState('Hello! This is how your voice will sound.');
  const [testing, setTesting] = useState(false);
  
  const handleTest = async () => {
    setTesting(true);
    try {
      await speakWithWebSpeech(previewText, selectedVoice, rate, pitch);
    } catch (e) {
      console.error(e);
    }
    setTesting(false);
  };
  
  const handleSave = () => {
    onSave?.({ voiceIndex: selectedVoice, rate, pitch });
  };
  
  return (
    <div className="glass card">
      <h3 style={{ marginBottom: 16 }}>Voice Settings</h3>
      
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Preview</label>
        <textarea
          className="input-field"
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
          rows={2}
          style={{ resize: 'none' }}
        />
      </div>
      
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
          Speed: {rate}x
        </label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={rate}
          onChange={(e) => setRate(parseFloat(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>
      
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
          Pitch: {pitch}
        </label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={pitch}
          onChange={(e) => setPitch(parseFloat(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>
      
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn-primary" onClick={handleTest} disabled={testing} style={{ flex: 1 }}>
          {testing ? 'Playing...' : 'Test Voice'}
        </button>
        <button className="btn-icon" onClick={handleSave}>
          Save
        </button>
      </div>
    </div>
  );
}

export { VoicePlaybackButton, VoiceButton, VoiceSettings };