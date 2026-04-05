// Memory Service - Long-term memory with Puter Storage
import { saveUserData, loadUserData } from './puterService.js';

// Memory keys
const MEMORY_KEYS = {
  niche: 'niche',
  skills: 'skills',
  instructions: 'instructions',
  analytics: 'analytics',
  brand: 'brand',
  drafts: 'drafts',
  queue: 'queue',
  chatHistory: 'chat-history'
};

// Initialize default memory
async function initMemory() {
  const defaults = {
    niche: {
      name: 'Sacred Dark African Storytelling',
      description: 'Dark African folklore, mythology, sacred/spiritual traditions',
      tags: ['african', 'folklore', 'mythology', 'spiritual', 'dark stories']
    },
    skills: [
      {
        id: 'viral-hooks',
        name: 'Viral Hooks',
        prompts: [
          'Start with a controversial claim',
          'Ask a provocative question',
          'Drop a shocking fact'
        ]
      },
      {
        id: 'storytelling',
        name: 'Storytelling',
        prompts: [
          'Begin in the middle of action',
          'Use sensory details',
          'Build tension before reveal'
        ]
      },
      {
        id: 'conversion',
        name: 'Conversion',
        prompts: [
          'Create urgency',
          'Offer clear value',
          'Use social proof'
        ]
      }
    ],
    instructions: {
      brandVoice: 'Enigmatic, wise, storytelling, mysterious but welcoming',
      contentRules: [
        'Never use generic motivational quotes',
        'Always include cultural context',
        'End with thought-provoking question'
      ],
      prohibitions: [
        'No clickbait',
        'No AI-like language',
        'No generic content'
      ]
    },
    brand: {
      name: 'Sacred Dark',
      tagline: 'Stories from the African darkness',
      colors: ['#080B14', '#00F5FF', '#BF5FFF'],
      platforms: ['twitter', 'instagram', 'tiktok']
    },
    analytics: {
      totalPosts: 0,
      totalEngagement: 0,
      followerGrowth: {},
      topContent: []
    },
    drafts: [],
    queue: []
  };
  
  // Save defaults
  for (const [key, value] of Object.entries(defaults)) {
    await saveUserData(key, value);
  }
  
  return defaults;
}

// Load all memory
export async function loadMemory() {
  let memory = {};
  
  for (const key of Object.values(MEMORY_KEYS)) {
    memory[key] = await loadUserData(key);
  }
  
  // If empty, initialize
  if (!memory.niche) {
    memory = await initMemory();
  }
  
  return memory;
}

// Update specific memory
export async function updateMemory(key, updates) {
  const current = await loadUserData(key) || {};
  const updated = { ...current, ...updates };
  await saveUserData(key, updated);
  return updated;
}

// Add to chat history
export async function addToHistory(role, content) {
  const history = await loadUserData(MEMORY_KEYS.chatHistory) || [];
  
  history.push({
    role,
    content,
    timestamp: Date.now()
  });
  
  // Keep last 100 messages
  const trimmed = history.slice(-100);
  await saveUserData(MEMORY_KEYS.chatHistory, trimmed);
}

// Get chat history
export async function getChatHistory() {
  return await loadUserData(MEMORY_KEYS.chatHistory) || [];
}

// Clear chat history
export async function clearHistory() {
  await saveUserData(MEMORY_KEYS.chatHistory, []);
}

// Save draft
export async function saveDraft(draft) {
  const drafts = await loadUserData(MEMORY_KEYS.drafts) || [];
  drafts.unshift({
    ...draft,
    id: Date.now(),
    createdAt: new Date().toISOString()
  });
  await saveUserData(MEMORY_KEYS.drafts, drafts);
  return drafts;
}

// Get drafts
export async function getDrafts() {
  return await loadUserData(MEMORY_KEYS.drafts) || [];
}

// Delete draft
export async function deleteDraft(id) {
  const drafts = await loadUserData(MEMORY_KEYS.drafts) || [];
  const filtered = drafts.filter(d => d.id !== id);
  await saveUserData(MEMORY_KEYS.drafts, filtered);
  return filtered;
}

// Add to queue
export async function addToQueue(item) {
  const queue = await loadUserData(MEMORY_KEYS.queue) || [];
  queue.push({
    ...item,
    id: Date.now(),
    queuedAt: new Date().toISOString(),
    status: 'pending'
  });
  await saveUserData(MEMORY_KEYS.queue, queue);
  return queue;
}

// Get queue
export async function getQueue() {
  return await loadUserData(MEMORY_KEYS.queue) || [];
}

// Remove from queue
export async function removeFromQueue(id) {
  const queue = await loadUserData(MEMORY_KEYS.queue) || [];
  const filtered = queue.filter(q => q.id !== id);
  await saveUserData(MEMORY_KEYS.queue, filtered);
  return filtered;
}

// Update analytics
export async function updateAnalytics(stats) {
  const current = await loadUserData(MEMORY_KEYS.analytics) || {};
  const updated = {
    ...current,
    ...stats,
    lastUpdated: new Date().toISOString()
  };
  await saveUserData(MEMORY_KEYS.analytics, updated);
  return updated;
}

// Get analytics
export async function getAnalytics() {
  return await loadUserData(MEMORY_KEYS.analytics) || {};
}

// Add skill
export async function addSkill(skill) {
  const skills = await loadUserData(MEMORY_KEYS.skills) || [];
  skills.push({
    ...skill,
    id: `skill-${Date.now()}`
  });
  await saveUserData(MEMORY_KEYS.skills, skills);
  return skills;
}

// Get skills
export async function getSkills() {
  return await loadUserData(MEMORY_KEYS.skills) || [];
}