// Voice Service - Voice generation with quality control
import { puter } from '@heyputer/puter.js';

// Voice options
export const VOICE_OPTIONS = {
  elevenlabs: {
    voices: [
      { id: 'rachel', name: 'Rachel', gender: 'female' },
      { id: 'domi', name: 'Domi', gender: 'female' },
      { id: 'bella', name: 'Bella', gender: 'female' },
      { id: 'antoni', name: 'Antoni', gender: 'male' },
      { id: 'arnold', name: 'Arnold', gender: 'male' },
      { id: 'adam', name: 'Adam', gender: 'male' }
    ]
  },
  web Speech: {
    voices: [] // Populated at runtime
  }
};

// Get available Web Speech voices
export async function getWebSpeechVoices() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve([]);
      return;
    }
    
    const getVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      resolve(voices);
    };
    
    if (window.speechSynthesis.getVoices().length > 0) {
      getVoices();
    } else {
      window.speechSynthesis.onvoiceschanged = getVoices;
    }
  });
}

// Optimize script for voice
export function optimizeForVoice(text) {
  return `Optimize this text for text-to-speech voiceover. Rules:
- Convert abbreviations (youre -> you are)
- Add natural pauses with ellipsis (...)
- Break long sentences into shorter ones
- Remove robotic phrasing
- Keep contractions (don't, can't, it's)
- Add emphasis with caps for important words
- Sound conversational and natural

Original text:
${text}

Return optimized text only.`;
}

// Generate voice using ElevenLabs (requires user API key)
export async function generateVoiceElevenLabs(text, voiceId = 'rachel', apiKey = null) {
  if (!apiKey) {
    return { success: false, error: 'ElevenLabs API key required' };
  }
  
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text_to_speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75
        }
      })
    });
    
    if (!response.ok) {
      throw new Error('ElevenLabs API error');
    }
    
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    
    return {
      success: true,
      audioUrl: audioUrl,
      voiceId: voiceId
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Web Speech API (free, browser-native)
export function speakWithWebSpeech(text, voiceIndex = 0, rate = 1, pitch = 1) {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      reject(new Error('Web Speech not supported'));
      return;
    }
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > voiceIndex) {
      utterance.voice = voices[voiceIndex];
    }
    
    utterance.rate = rate;
    utterance.pitch = pitch;
    
    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(e);
    
    window.speechSynthesis.speak(utterance);
  });
}

// Stop speaking
export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

// Check if speaking
export function isSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    return window.speechSynthesis.speaking;
  }
  return false;
}

// Audio recorder (for voice notes)
export async function recordVoiceNote() {
  return new Promise(async (resolve, reject) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        resolve({ audioUrl: url, blob: blob });
        stream.getTracks().forEach(t => t.stop());
      };
      
      mediaRecorder.start();
      
      // Auto-stop after 60 seconds
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      }, 60000);
      
    } catch (error) {
      reject(error);
    }
  });
}

// Transcribe audio using Web Speech API
export async function transcribeAudio() {
  return new Promise(async (resolve, reject) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks = [];
      
      mediaRecorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };
      
      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        
        // Try Web Speech API for transcription
        if (window.SpeechRecognition || window.webkitSpeechRecognition) {
          const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
          const recognition = new SpeechRecognition();
          
          recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            resolve(transcript);
            stream.getTracks().forEach(t => t.stop());
          };
          
          recognition.onerror = (e) => {
            reject(e.error);
            stream.getTracks().forEach(t => t.stop());
          };
          
          // NOTE: Actually transcribing recorded audio requires more complex handling
          // This is a placeholder - real implementation would use a transcription API
          resolve('Recording complete - use transcription API for text');
        } else {
          stream.getTracks().forEach(t => t.stop());
          resolve('Speech recognition not available');
        }
      };
      
      mediaRecorder.start();
      
      // Start recognition on the stream
      if (window.SpeechRecognition || window.webkitSpeechRecognition) {
        // Give user time to speak, then stop
        setTimeout(() => mediaRecorder.stop(), 5000);
      } else {
        mediaRecorder.stop();
        resolve('Speech recognition not supported');
      }
      
    } catch (error) {
      reject(error);
    }
  });
}