// Voice Conversation - Real-time speech-to-speech with NEXUS AGENT
import { chatWithAI } from './aiService.js';
import { getWebSpeechVoices, speakWithWebSpeech, stopSpeaking, isSpeaking } from './voiceService.js';

let isConversationActive = false;
let conversationHistory = [];
let mediaRecorder = null;
let audioChunks = [];

// Start conversation mode
export async function startConversation(onTranscript, onResponse) {
  try {
    // Get microphone access
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    // Create speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      throw new Error('Speech recognition not supported');
    }
    
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    let finalTranscript = '';
    
    recognition.onresult = (event) => {
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      if (interimTranscript) {
        onTranscript?.(interimTranscript);
      }
      
      if (finalTranscript) {
        handleUserMessage(finalTranscript, onResponse);
        finalTranscript = '';
      }
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        throw new Error('Microphone permission denied');
      }
    };
    
    recognition.onend = () => {
      // Restart if still in conversation
      if (isConversationActive) {
        try {
          recognition.start();
        } catch (e) {
          console.log('Recognition restart failed');
        }
      }
    };
    
    recognition.start();
    isConversationActive = true;
    
    return {
      stop: () => {
        isConversationActive = false;
        recognition.stop();
        stream.getTracks().forEach(t => t.stop());
      }
    };
  } catch (error) {
    console.error('Start conversation error:', error);
    throw error;
  }
}

// Handle user message
async function handleUserMessage(text, onResponse) {
  if (!text.trim()) return;
  
  // Add to conversation history
  conversationHistory.push({ role: 'user', content: text });
  
  // Get AI response
  const messages = conversationHistory.slice(-10);
  const result = await chatWithAI(messages);
  
  if (result.success) {
    const response = result.message || result.text;
    conversationHistory.push({ role: 'assistant', content: response });
    
    // Speak the response
    await speakResponse(response);
    
    onResponse?.(response);
  }
}

// Speak response with voice
async function speakResponse(text) {
  try {
    await speakWithWebSpeech(text, 0, 1.1, 1);
  } catch (error) {
    console.error('Speak error:', error);
  }
}

// Stop conversation
export function stopConversation() {
  isConversationActive = false;
  stopSpeaking();
  if (mediaRecorder) {
    mediaRecorder.stop();
    mediaRecorder = null;
  }
}

// Check if in conversation
export function isInConversation() {
  return isConversationActive;
}

// Get conversation history
export function getConversationHistory() {
  return conversationHistory;
}

// Clear history
export function clearConversationHistory() {
  conversationHistory = [];
}

// Voice input indicator (for UI)
export function VoiceInputIndicator({ isListening, transcript, onStop }) {
  if (!isListening) return null;
  
  return (
    <div style={{
      position: 'fixed',
      bottom: '50%',
      left: '50%',
      transform: 'translate(-50%, 50%)',
      background: 'var(--bg-card)',
      padding: '20px 30px',
      borderRadius: '20px',
      textAlign: 'center',
      zIndex: 10000,
      boxShadow: '0 0 40px var(--cyan-glow)',
      border: '1px solid var(--cyan)'
    }}>
      {/* Pulsing indicator */}
      <div style={{
        width: 12,
        height: 12,
        borderRadius: '50%',
        background: 'var(--error)',
        margin: '0 auto 12px',
        animation: 'pulse 1s infinite'
      }} />
      
      <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
        {transcript || 'Listening...'}
      </p>
      
      <button 
        onClick={onStop}
        style={{
          marginTop: 16,
          padding: '10px 24px',
          background: 'var(--error)',
          border: 'none',
          borderRadius: '20px',
          color: '#fff',
          cursor: 'pointer'
        }}
      >
        Stop
      </button>
    </div>
  );
}