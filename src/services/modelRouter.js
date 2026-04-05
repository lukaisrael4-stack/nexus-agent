// Intelligent Model Router - Picks the best model for each task
import { PROVIDERS, setProvider, setApiKey, getConfig, chatWithAI } from './aiService.js';
import { loadMemory } from './memoryService.js';

// Task types and optimal model selection
const TASK_MODELS = {
  // Fast, simple tasks
  simple: {
    description: 'Quick edits, short content, boolean questions',
    models: [
      { provider: 'google', model: 'gemini-2.5-flash', reason: 'Fast, cheap' },
      { provider: 'openai', model: 'gpt-4o-mini', reason: 'Fast' },
      { provider: 'openrouter', model: 'openai/gpt-4o-mini', reason: 'Cheapest' }
    ]
  },
  
  // Complex reasoning
  reasoning: {
    description: 'Analysis, strategy, complex prompts',
    models: [
      { provider: 'google', model: 'gemini-2.5-pro', reason: 'Best reasoning' },
      { provider: 'anthropic', model: 'claude-sonnet-4-20250514', reason: 'Top reasoning' },
      { provider: 'anthropic', model: 'claude-3-5-sonnet-20241022', reason: 'Reliable' }
    ]
  },
  
  // Creative writing
  creative: {
    description: 'Stories, hooks, engaging content',
    models: [
      { provider: 'openai', model: 'gpt-4o', reason: 'Creative best' },
      { provider: 'google', model: 'gemini-2.5-pro', reason: 'Very creative' },
      { provider: 'anthropic', model: 'claude-opus-4-20250514', reason: 'Most creative' }
    ]
  },
  
  // Code/technical
  code: {
    description: 'Scripts, technical content',
    models: [
      { provider: 'anthropic', model: 'claude-sonnet-4-20250514', reason: 'Best code' },
      { provider: 'google', model: 'gemini-2.5-pro', reason: 'Good code' },
      { provider: 'openai', model: 'gpt-4o', reason: 'Reliable' }
    ]
  },
  
  // Image prompts (needs detail)
  image: {
    description: 'Image generation prompts',
    models: [
      { provider: 'google', model: 'gemini-2.5-pro', reason: 'Best image prompts' },
      { provider: 'openai', model: 'gpt-4o', reason: 'Detailed prompts' },
      { provider: 'anthropic', model: 'claude-sonnet-4-20250514', reason: 'Creative prompts' }
    ]
  },
  
  // Video scripting
  video: {
    description: 'Video scripts, scene planning',
    models: [
      { provider: 'google', model: 'gemini-2.5-pro', reason: 'Best for video' },
      { provider: 'openai', model: 'gpt-4o', reason: 'Good structure' },
      { provider: 'anthropic', model: 'claude-3-5-sonnet-20241022', reason: 'Story focus' }
    ]
  },
  
  // Voice optimization
  voice: {
    description: 'TTS script optimization',
    models: [
      { provider: 'google', model: 'gemini-2.5-flash', reason: 'Fast optimization' },
      { provider: 'openai', model: 'gpt-4o-mini', reason: 'Quick' },
      { provider: 'openrouter', model: 'anthropic/claude-3-haiku', reason: 'Budget option' }
    ]
  },
  
  // Analytics/summaries
  analytics: {
    description: 'Data analysis, plain language reports',
    models: [
      { provider: 'google', model: 'gemini-2.5-flash', reason: 'Fast analysis' },
      { provider: 'anthropic', model: 'claude-3-haiku-20240307', reason: 'Quick summaries' },
      { provider: 'openrouter', model: 'google/gemini-flash-1.5', reason: 'Free' }
    ]
  },
  
  // Default/fallback
  default: {
    description: 'General content',
    models: [
      { provider: 'puter', model: 'gpt-4o', reason: 'Default, no key needed' },
      { provider: 'google', model: 'gemini-2.5-flash', reason: 'Fallback' }
    ]
  }
};

// Detect task type from input
export function detectTaskType(input) {
  const lower = input.toLowerCase();
  
  // Code/technical
  if (lower.match(/code|script|function|program|api|technical/)) {
    return 'code';
  }
  
  // Creative
  if (lower.match(/story|tell|hook|creative|engaging|funny/)) {
    return 'creative';
  }
  
  // Image
  if (lower.match(/image|picture|photo|visual|generate.*image/)) {
    return 'image';
  }
  
  // Video
  if (lower.match(/video|reel|clip|scene|script/)) {
    return 'video';
  }
  
  // Voice
  if (lower.match(/voice|speak|listen|script|audio/)) {
    return 'voice';
  }
  
  // Analytics
  if (lower.match(/analytics|stats|analyze|performance|engagement|how.*doing/)) {
    return 'analytics';
  }
  
  // Simple
  if (lower.match(/^[a-z\s]{0,50}\?$/i) || 
      lower.match(/^what is|^is the|^do i|^can i|^should i/i) ||
      lower.length < 50) {
    return 'simple';
  }
  
  // Reasoning
  if (lower.match(/why|how come|explain|analysis|research|compare/i)) {
    return 'reasoning';
  }
  
  return 'default';
}

// Get model for task
export function getModelForTask(taskType) {
  const task = TASK_MODELS[taskType] || TASK_MODELS.default;
  return task.models[0]; // Return best available
}

// Get all available models for task
export function getModelsForTask(taskType) {
  const task = TASK_MODELS[taskType] || TASK_MODELS.default;
  return task.models;
}

// Chat with automatic model selection
export async function smartChat(messages, options = {}) {
  const { autoDetect = true, preferModel = null } = options;
  
  // Get last user message for detection
  const lastMsg = messages[messages.length - 1]?.content || '';
  
  // Detect task type
  const taskType = autoDetect ? detectTaskType(lastMsg) : 'default';
  
  // Get optimal model
  let modelConfig;
  if (preferModel) {
    modelConfig = { model: preferModel };
  } else {
    modelConfig = getModelForTask(taskType);
  }
  
  // Set provider
  setProvider(modelConfig.provider, modelConfig.model);
  
  // Chat
  const result = await chatWithAI(messages, { model: modelConfig.model });
  
  return {
    ...result,
    taskType,
    modelUsed: modelConfig.model,
    providerUsed: modelConfig.provider
  };
}

// Smart content generation
export async function smartGenerate(type, params) {
  let taskType = 'default';
  
  switch (type) {
    case 'post':
      taskType = 'creative';
      break;
    case 'thread':
      taskType = 'creative';
      break;
    case 'caption':
      taskType = 'creative';
      break;
    case 'image':
      taskType = 'image';
      break;
    case 'video':
      taskType = 'video';
      break;
    case 'script': // Voice script
      taskType = 'voice';
      break;
    case 'analytics':
      taskType = 'analytics';
      break;
  }
  
  const modelConfig = getModelForTask(taskType);
  setProvider(modelConfig.provider, modelConfig.model);
  
  return {
    ...result,
    taskType,
    modelUsed: modelConfig.model
  };
}

// Fallback chain - try models in order if one fails
export async function fallbackChat(messages, taskType = 'default') {
  const models = getModelsForTask(taskType);
  let lastError = null;
  
  for (const modelConfig of models) {
    try {
      setProvider(modelConfig.provider, modelConfig.model);
      const result = await chatWithAI(messages);
      
      if (result.success) {
        return {
          ...result,
          modelUsed: modelConfig.model,
          providerUsed: modelConfig.provider,
          attempts: models.indexOf(modelConfig) + 1
        };
      }
      
      lastError = result.error;
    } catch (e) {
      lastError = e.message;
      // Continue to next model
    }
  }
  
  // All failed
  return {
    success: false,
    error: lastError || 'All models failed',
    attempts: models.length
  };
}

// Get task explanation
export function getTaskInfo(taskType) {
  return TASK_MODELS[taskType] || TASK_MODELS.default;
}

// List all task types
export function getAllTaskTypes() {
  return Object.entries(TASK_MODELS).map(([key, value]) => ({
    id: key,
    ...value
  }));
}

// Preferences
let preferences = {
  preferFree: true,
  customModels: {}
};

export function setPreferences(prefs) {
  preferences = { ...preferences, ...prefs };
}

export function getPreferences() {
  return preferences;
}

// Custom model for specific task
export function setCustomModel(taskType, provider, model) {
  preferences.customModels[taskType] = { provider, model };
}

export function getCustomModel(taskType) {
  return preferences.customModels[taskType];
}