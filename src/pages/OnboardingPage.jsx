import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveUserData, loadUserData } from '../services/puterService';

// Icons
const Icons = {
  arrow: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  brand: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>,
  niche: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l-5.5 9h11L12 2zm0 3.84L13.93 9h-3.87L12 5.84zM17.5 13c-2.49 0-4.5 2.01-4.5 4.5s2.01 4.5 4.5 4.5 4.5-2.01 4.5-4.5-2.01-4.5-4.5-4.5zm0 7c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5zM3 21.5h8v-8H3v8zm2-6h4v4H5v-4z"/></svg>,
  voice: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>,
  write: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>,
  save: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 14c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-14H5V5h10v2z"/></svg>
};

const STEPS = [
  { id: 'welcome', title: 'Welcome' },
  { id: 'brand', title: 'Your Brand' },
  { id: 'niche', title: 'Your Niche' },
  { id: 'voice', title: 'Brand Voice' },
  { id: 'providers', title: 'AI Provider' },
  { id: 'complete', title: 'Ready!' }
];

const NICHE_OPTIONS = [
  { id: 'spiritual', name: 'Spiritual/Dark Stories', desc: 'African folklore, mythology, sacred traditions' },
  { id: 'tech', name: 'Tech & AI', desc: 'Software, AI, programming content' },
  { id: 'business', name: 'Business', desc: 'Entrepreneurship, marketing, finance' },
  { id: 'lifestyle', name: 'Lifestyle', desc: 'Health, wellness, personal growth' },
  { id: 'entertainment', name: 'Entertainment', desc: 'Movies, music, pop culture' },
  { id: 'education', name: 'Education', desc: 'Learning, tutorials, courses' },
  { id: 'other', name: 'Other', desc: 'Something else' }
];

function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    brandName: '',
    niche: '',
    nicheOther: '',
    brandVoice: '',
    provider: 'puter',
    model: 'gpt-4o'
  });
  const [loading, setLoading] = useState(false);

  const currentStep = STEPS[step];

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      completeOnboarding();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const completeOnboarding = async () => {
    setLoading(true);
    try {
      // Save onboarding data
      await saveUserData('brand', { name: formData.brandName || 'My Brand' });
      await saveUserData('niche', { 
        name: formData.niche === 'other' ? formData.nicheOther : NICHE_OPTIONS.find(n => n.id === formData.niche)?.name,
        id: formData.niche,
        desc: NICHE_OPTIONS.find(n => n.id === formData.niche)?.desc
      });
      await saveUserData('instructions', { 
        brandVoice: formData.brandVoice || 'Professional yet engaging',
        onboardingComplete: true
      });
      await saveUserData('onboarding_complete', true);
      
      navigate('/');
    } catch (error) {
      console.error('Onboarding error:', error);
    }
    setLoading(false);
  };

  return (
    <div className="page-container" style={{ maxWidth: 500, margin: '0 auto', paddingTop: 40 }}>
      {/* Progress */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          {STEPS.map((s, i) => (
            <div 
              key={s.id}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: i <= step ? 'var(--cyan)' : 'var(--bg-secondary)',
                transition: 'all 0.3s'
              }}
            />
          ))}
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center' }}>
          Step {step + 1} of {STEPS.length}: {currentStep.title}
        </p>
      </div>

      {/* Welcome */}
      {step === 0 && (
        <div style={{ textAlign: 'center' }}>
          <div className="neon-glow" style={{ width: 100, height: 100, borderRadius: '50%', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icons.brand style={{ width: 50, height: 50 }} />
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16 }}>Welcome to NEXUS AGENT</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
            Let's set up your AI-powered social media system in just a few steps.
          </p>
        </div>
      )}

      {/* Brand Name */}
      {step === 1 && (
        <div className="glass card">
          <h2 style={{ marginBottom: 16 }}>What's your brand name?</h2>
          <input
            className="input-field"
            placeholder="My Awesome Brand"
            value={formData.brandName}
            onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
            autoFocus
          />
        </div>
      )}

      {/* Niche */}
      {step === 2 && (
        <div className="glass card">
          <h2 style={{ marginBottom: 16 }}>What niche are you in?</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {NICHE_OPTIONS.map(niche => (
              <button
                key={niche.id}
                className={`btn-icon ${formData.niche === niche.id ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, niche: niche.id })}
                style={{ textAlign: 'left', padding: '16px', borderColor: formData.niche === niche.id ? 'var(--cyan)' : undefined }}
              >
                <div style={{ fontWeight: 600 }}>{niche.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{niche.desc}</div>
              </button>
            ))}
          </div>
          {formData.niche === 'other' && (
            <input
              className="input-field"
              placeholder="Your niche..."
              value={formData.nicheOther}
              onChange={(e) => setFormData({ ...formData, nicheOther: e.target.value })}
              style={{ marginTop: 12 }}
            />
          )}
        </div>
      )}

      {/* Brand Voice */}
      {step === 3 && (
        <div className="glass card">
          <h2 style={{ marginBottom: 8 }}>How should your brand sound?</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Describe your brand voice in a few words.
          </p>
          <textarea
            className="input-field"
            placeholder="Professional, witty, trustworthy..."
            value={formData.brandVoice}
            onChange={(e) => setFormData({ ...formData, brandVoice: e.target.value })}
            rows={3}
            style={{ resize: 'none' }}
          />
          <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Professional', 'Witty', 'Friendly', 'Authoritative', 'Casual', 'Inspirational'].map(v => (
              <button
                key={v}
                className="btn-icon"
                onClick={() => setFormData({ ...formData, brandVoice: formData.brandVoice ? `${formData.brandVoice}, ${v.toLowerCase()}` : v.toLowerCase() })}
                style={{ padding: '8px 12px', fontSize: 12 }}
              >
                + {v}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AI Provider */}
      {step === 4 && (
        <div className="glass card">
          <h2 style={{ marginBottom: 16 }}>Choose your AI</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              className={`btn-icon ${formData.provider === 'puter' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, provider: 'puter' })}
              style={{ textAlign: 'left', padding: 16, borderColor: formData.provider === 'puter' ? 'var(--cyan)' : undefined }}
            >
              <div style={{ fontWeight: 600 }}>Puter.ai</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Free tier, no API key needed</div>
            </button>
            <button
              className={`btn-icon ${formData.provider === 'google' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, provider: 'google' })}
              style={{ textAlign: 'left', padding: 16, borderColor: formData.provider === 'google' ? 'var(--cyan)' : undefined }}
            >
              <div style={{ fontWeight: 600 }}>Google Gemini</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Fast, good reasoning</div>
            </button>
            <button
              className={`btn-icon ${formData.provider === 'openai' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, provider: 'openai' })}
              style={{ textAlign: 'left', padding: 16, borderColor: formData.provider === 'openai' ? 'var(--cyan)' : undefined }}
            >
              <div style={{ fontWeight: 600 }}>OpenAI</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>GPT-4o (requires API key)</div>
            </button>
          </div>
        </div>
      )}

      {/* Complete */}
      {step === 5 && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: 80, 
            height: 80, 
            borderRadius: '50%', 
            background: 'var(--success)', 
            margin: '0 auto 24px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <Icons.check style={{ width: 40, height: 40, color: '#fff' }} />
          </div>
          <h1 style={{ fontSize: 28, marginBottom: 16 }}>You're all set!</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
            Brand: {formData.brandName || 'My Brand'}
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
            Provider: {formData.provider}
          </p>
        </div>
      )}

      {/* Navigation */}
      <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
        {step > 0 && step < 5 && (
          <button className="btn-icon" onClick={handleBack} style={{ flex: 1 }}>
            Back
          </button>
        )}
        <button 
          className="btn-primary" 
          onClick={handleNext}
          disabled={loading}
          style={{ flex: step === 0 || step === 5 ? 1 : 2 }}
        >
          {loading ? 'Saving...' : step === 5 ? 'Get Started' : step === 0 ? 'Let\'s Go' : 'Continue'}
        </button>
      </div>
    </div>
  );
}

export default OnboardingPage;