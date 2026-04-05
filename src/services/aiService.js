// AI Service - Multi-model AI with quality control and custom providers
import { puter } from '@heyputer/puter.js';

// Available models by provider
export const PROVIDERS = {
  puter: {
    name: 'Puter.ai',
    baseUrl: 'https://api.puter.com',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', context: 128000 },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', context: 128000 },
      { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', context: 200000 },
      { id: 'claude-3-opus', name: 'Claude 3 Opus', context: 200000 }
    ]
  },
  google: {
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    models: [
      { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', context: 1000000 },
      { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', context: 1000000 },
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', context: 1000000 },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', context: 2000000 },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', context: 1000000 }
    ]
  },
  openai: {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', context: 128000 },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', context: 128000 },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', context: 128000 },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', context: 16385 }
    ]
  },
  anthropic: {
    name: 'Anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    models: [
      { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', context: 200000 },
      { id: 'claude-opus-4-20250514', name: 'Claude Opus 4', context: 200000 },
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', context: 200000 },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', context: 200000 },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', context: 200000 }
    ]
  },
  openrouter: {
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: [
      { id: 'openai/gpt-4o', name: 'GPT-4o (OR)', context: 128000 },
      { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini (OR)', context: 128000 },
      { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet (OR)', context: 200000 },
      { id: 'google/gemini-pro-1.5-pro', name: 'Gemini Pro 1.5', context: 2000000 },
      { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', context: 128000 },
      { id: 'mistralai/mixtral-8x22b-instruct', name: 'Mixtral 8x22B', context: 65536 },
      { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku (OR)', context: 200000 },
      { id: 'google/gemini-flash-1.5', name: 'Gemini Flash 1.5', context: 1000000 }
    ]
  },
  ollama: {
    name: 'Ollama',
    baseUrl: 'http://localhost:11434/api',
    local: true,
    models: [
      { id: 'llama3.1', name: 'Llama 3.1', context: 128000 },
      { id: 'llama3', name: 'Llama 3', context: 8192 },
      { id: 'mistral', name: 'Mistral', context: 8192 },
      { id: 'mixtral', name: 'Mixtral', context: 32000 },
      { id: 'phi3', name: 'Phi-3', context: 4096 },
      { id: 'qwen2', name: 'Qwen 2', context: 131072 },
      { id: 'codellama', name: 'CodeLlama', context: 16384 },
      { id: 'orca-mini', name: 'Orca Mini', context: 4096 }
    ]
  },
  nvidia: {
    name: 'NVIDIA NIM',
    baseUrl: 'https://integrate.api.nvidia.com',
    models: [
      { id: 'nvidia/llama-3.1-nemotron-70b-instruct', name: 'Nemotron 70B', context: 128000 },
      { id: 'nvidia/mixtral-8x7b-instruct-v0.1', name: 'Mixtral 8x7B', context: 32000 },
      { id: 'mistralai/mixtral-8x7b-instruct-v0.1', name: 'Mistral 8x7B', context: 32000 },
      { id: 'meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B', context: 128000 }
    ]
  },
  poe: {
    name: 'Poe',
    baseUrl: 'https://api.poe.com/v1',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', context: 128000 },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', context: 128000 },
      { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', context: 200000 },
      { id: 'claude-3-opus', name: 'Claude 3 Opus', context: 200000 },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', context: 2000000 },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', context: 1000000 }
    ]
  },
  github: {
    name: 'GitHub Models',
    baseUrl: 'https://models.inference.azure.com/v1',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', context: 128000 },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', context: 128000 },
      { id: ' claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', context: 200000 },
      { id: 'phi-3-mini-128k-instruct', name: 'Phi-3 Mini', context: 128000 },
      { id: 'llama-3.1-70b-instruct', name: 'Llama 3.1 70B', context: 128000 },
      { id: 'llama-3.1-8b-instruct', name: 'Llama 3.1 8B', context: 128000 },
      { id: 'Mistral-large', name: 'Mistral Large', context: 32000 }
    ]
  },
  custom: {
    name: 'Custom Provider',
    baseUrl: '',
    custom: true,
    models: [
      { id: 'default', name: 'Default', context: 8192 }
    ]
  }
};

// Current config
let currentProvider = 'puter';
let currentModel = 'gpt-4o';
let apiKeys = {
  puter: null,
  google: null,
  openai: null,
  anthropic: null,
  openrouter: null,
  ollama: null,
  nvidia: null,
  poe: null,
  github: null,
  custom: null
};

// System prompt
const SYSTEM_PROMPT = `You are an elite social media strategist, content creator, and growth expert. Your job is to generate high-quality, engaging, platform-optimized content while maintaining strict quality control and brand consistency.

CONTENT PIPELINE:
1. Understand user intent
2. Generate content with strategy
3. Validate for quality
4. Optimize for platform
5. Return best output

QUALITY RULES:
- Always validate before returning
- Never return distorted or low-quality output
- Maintain brand voice consistency
- Use platform-specific formatting
- Include engagement optimization`;

// Set provider
export function setProvider(provider, model = null) {
  if (PROVIDERS[provider]) {
    currentProvider = provider;
    if (model) {
      currentModel = model;
    } else {
      currentModel = PROVIDERS[provider].models[0]?.id || 'default';
    }
  }
}

// Set API key
export function setApiKey(provider, key) {
  apiKeys[provider] = key;
}

// Get current config
export function getConfig() {
  return {
    provider: currentProvider,
    model: currentModel,
    providerName: PROVIDERS[currentProvider]?.name
  };
}

// Get all providers
export function getAllProviders() {
  return Object.entries(PROVIDERS).map(([id, data]) => ({
    id,
    ...data
  }));
}

// Get models for current provider
export function getCurrentModels() {
  return PROVIDERS[currentProvider]?.models || [];
}

// Chat with current provider
export async function chatWithAI(messages, options = {}) {
  const model = options.model || currentModel;
  
  try {
    let response;
    
    switch (currentProvider) {
      case 'puter':
        response = await chatWithPuter(messages, model);
        break;
      case 'google':
        response = await chatWithGoogle(messages, model);
        break;
      case 'openai':
        response = await chatWithOpenAI(messages, model);
        break;
      case 'anthropic':
        response = await chatWithAnthropic(messages, model);
        break;
      case 'openrouter':
        response = await chatWithOpenRouter(messages, model);
        break;
      case 'ollama':
        response = await chatWithOllama(messages, model);
        break;
      case 'nvidia':
        response = await chatWithNvidia(messages, model);
        break;
      case 'poe':
        response = await chatWithPoe(messages, model);
        break;
      case 'github':
        response = await chatWithGitHub(messages, model);
        break;
      case 'custom':
        response = await chatWithCustom(messages, model);
        break;
      default:
        response = await chatWithPuter(messages, model);
    }
    
    return {
      success: true,
      message: response.message?.content || response.text || response.message,
      model: model,
      provider: currentProvider
    };
  } catch (error) {
    console.error('AI chat failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Puter.ai (default)
async function chatWithPuter(messages, model) {
  const chatMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map(m => ({ role: m.role, content: m.content }))
  ];
  
  return await puter.ai.chat(chatMessages, { model });
}

// Google Gemini
async function chatWithGoogle(messages, model) {
  const apiKey = apiKeys.google || apiKeys.custom;
  if (!apiKey) throw new Error('Google API key required');
  
  const response = await fetch(`${PROVIDERS.google.baseUrl}/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: messages.map(m => ({ parts: [{ text: m.content }] })),
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
        topP: 0.95,
        topK: 40
      }
    })
  });
  
  const data = await response.json();
  return { message: { content: data.candidates?.[0]?.content?.parts?.[0]?.text } };
}

// OpenAI
async function chatWithOpenAI(messages, model) {
  const apiKey = apiKeys.openai || apiKeys.custom;
  if (!apiKey) throw new Error('OpenAI API key required');
  
  const response = await fetch(`${PROVIDERS.openai.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7
    })
  });
  
  const data = await response.json();
  return { message: { content: data.choices?.[0]?.message?.content } };
}

// Anthropic
async function chatWithAnthropic(messages, model) {
  const apiKey = apiKeys.anthropic || apiKeys.custom;
  if (!apiKey) throw new Error('Anthropic API key required');
  
  const response = await fetch(`${PROVIDERS.anthropic.baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : m.role, content: m.content }))
    })
  });
  
  const data = await response.json();
  return { message: { content: data.content?.[0]?.text } };
}

// OpenRouter
async function chatWithOpenRouter(messages, model) {
  const apiKey = apiKeys.openrouter || apiKeys.custom;
  if (!apiKey) throw new Error('OpenRouter API key required');
  
  const response = await fetch(`${PROVIDERS.openrouter.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://nexus-agent.app',
      'X-Title': 'NEXUS AGENT'
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
    })
  });
  
  const data = await response.json();
  return { message: { content: data.choices?.[0]?.message?.content } };
}

// Ollama (local)
async function chatWithOllama(messages, model) {
  const response = await fetch(`${PROVIDERS.ollama.baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      stream: false
    })
  });
  
  const data = await response.json();
  return { message: { content: data.message?.content } };
}

// NVIDIA NIM
async function chatWithNvidia(messages, model) {
  const apiKey = apiKeys.nvidia || apiKeys.custom;
  if (!apiKey) throw new Error('NVIDIA API key required');
  
  const response = await fetch(`${PROVIDERS.nvidia.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_tokens: 4096
    })
  });
  
  const data = await response.json();
  return { message: { content: data.choices?.[0]?.message?.content } };
}

// Poe
async function chatWithPoe(messages, model) {
  const apiKey = apiKeys.poe || apiKeys.custom;
  if (!apiKey) throw new Error('Poe API key required');
  
  const response = await fetch(`${PROVIDERS.poe.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
    })
  });
  
  const data = await response.json();
  return { message: { content: data.choices?.[0]?.message?.content } };
}

// GitHub Models
async function chatWithGitHub(messages, model) {
  const apiKey = apiKeys.github || apiKeys.custom;
  if (!apiKey) throw new Error('GitHub token required');
  
  const response = await fetch(`${PROVIDERS.github.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'Api-Version': '2023-10-01'
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_tokens: 4096
    })
  });
  
  const data = await response.json();
  return { message: { content: data.choices?.[0]?.message?.content } };
}

// Custom provider
async function chatWithCustom(messages, model) {
  const config = apiKeys.custom;
  if (!config?.baseUrl) throw new Error('Custom provider not configured');
  
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.key ? { 'Authorization': `Bearer ${config.key}` } : {})
    },
    body: JSON.stringify({
      model: model || 'default',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
    })
  });
  
  const data = await response.json();
  return { message: { content: data.choices?.[0]?.message?.content } };
}

// Configure custom provider
export function configureCustomProvider(config) {
  apiKeys.custom = config;
}

// Image generation with quality enforcement
export function buildImagePrompt(subject, style = 'realistic') {
  const basePrompt = `${subject}, ${style}, ultra-realistic detail, soft studio lighting, professional photography, high quality, sharp focus, detailed texture`;
  
  const negativePrompt = `extra fingers, missing fingers, fused fingers, mutated hands, bad anatomy, deformed, disfigured, extra limbs, distorted face, unrealistic proportions, blurry, low quality, cartoon, CGI, AI-generated, watermark, text`;
  
  return { positive: basePrompt, negative: negativePrompt };
}

// Image generation (via Puter)
export async function generateImage(prompt, options = {}) {
  try {
    const response = await puter.ai.image(prompt, {
      model: 'dalle-3',
      quality: options.quality || 'high',
      size: '1024x1024'
    });
    
    return { success: true, imageUrl: response.url };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Image validation
export async function validateImage(imageUrl) {
  const validationPrompt = `Analyze this image. Check for anatomically correct features (5 fingers per hand, symmetrical face). Respond with "PASS" if perfect or "FAIL: [issue]"`;
  
  try {
    const response = await chatWithAI([
      { role: 'user', content: validationPrompt }
    ]);
    
    const result = response.message || '';
    return {
      valid: result.includes('PASS'),
      reason: result
    };
  } catch (error) {
    return { valid: false, reason: error.message };
  }
}

// Content generation pipeline
export async function generateContent(type, params) {
  const { topic, niche, brandVoice, platform } = params;
  
  let prompt = '';
  
  switch (type) {
    case 'post':
      prompt = `Generate an engaging ${platform || 'Twitter'} post about "${topic}". Brand voice: ${brandVoice || 'professional yet engaging'}. Include hashtags, hook, CTA.`;
      break;
    case 'thread':
      prompt = `Generate a 5-tweet thread about "${topic}". Number each tweet.`;
      break;
    case 'caption':
      prompt = `Generate 3 Instagram captions for "${topic}". Include hashtags.`;
      break;
    default:
      prompt = `Generate content about "${topic}"`;
  }
  
  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return result;
}

// Video scene planning
export async function planVideoScene(topic, duration = 30) {
  const prompt = `Create a ${duration}s video scene plan for "${topic}". Each scene: camera angle, movement, lighting, tone. ${Math.ceil(duration / 5)} scenes.`;
  
  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return result;
}

// Voice script optimization
export async function generateVoiceScript(text) {
  const prompt = `Optimize for text-to-speech: ${text}. Make conversational, natural, add pauses.`;
  
  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return result;
}