// Ultra-Persistent Memory - NEVER forgets anything
import { saveUserData, loadUserData } from './puterService.js';

const MEMORY_KEYS = {
  // Core user data
  brand: 'brand',
  niche: 'niche',
  instructions: 'instructions',
  
  // Content tracking (CRITICAL)
  generated: 'generated_content',
  scheduled: 'scheduled_posts',
  published: 'published_posts',
  failed: 'failed_posts',
  
  // Drafts with full history
  drafts: 'drafts',
  
  // Analytics
  analytics: 'analytics',
  
  // Chat history
  chatHistory: 'chat_history',
  
  // User preferences
  preferences: 'preferences',
  
  // Full content archive
  contentArchive: 'content_archive'
};

// Initialize with defaults
export async function initMemory() {
  const defaults = {
    brand: { name: 'My Brand', tagline: '', colors: [] },
    niche: { id: 'general', name: 'General', tags: [] },
    instructions: { 
      brandVoice: 'Professional yet engaging',
      contentRules: [],
      onboardingComplete: false
    },
    generated: [],      // ALL generated content
    scheduled: [],   // ALL scheduled posts
    published: [],  // ALL published posts (with platform, timestamp, post_id)
    failed: [],     // Failed posts with error reason
    drafts: [],    // Versioned drafts
    analytics: {
      totalGenerated: 0,
      totalScheduled: 0,
      totalPublished: 0,
      totalFailed: 0,
      totalEngagement: 0,
      byPlatform: {},
      byDate: {},
      topContent: []
    },
    preferences: {
      provider: 'puter',
      model: 'gpt-4o',
      theme: 'dark',
      voiceRate: 1,
      voicePitch: 1,
      autoApprove: false,
      notifications: true
    },
    contentArchive: [] // EVERY piece of content ever created
  };
  
  for (const [key, value] of Object.entries(defaults)) {
    const existing = await loadUserData(key);
    if (!existing) {
      await saveUserData(key, value);
    }
  }
  
  return defaults;
}

// ============================================
// CONTENT TRACKING (NEVER FORGET)
// ============================================

// Record generated content
export async function recordGenerated(content, type, metadata = {}) {
  const generated = await loadUserData(MEMORY_KEYS.generated) || [];
  
  const record = {
    id: `gen_${Date.now()}`,
    content,
    type, // post, thread, image, video, caption, script
    createdAt: new Date().toISOString(),
    metadata,
    versions: [content], // Track edits
    used: false,
    scheduledAt: null,
    publishedAt: null
  };
  
  generated.unshift(record);
  await saveUserData(MEMORY_KEYS.generated, generated);
  
  // Update analytics
  await updateAnalytics('generated');
  
  // Also archive
  await archiveContent(record);
  
  return record;
}

// Record scheduled post
export async function recordScheduled(content, scheduledTime, platform, metadata = {}) {
  const scheduled = await loadUserData(MEMORY_KEYS.scheduled) || [];
  
  const record = {
    id: `sched_${Date.now()}`,
    content,
    platform,
    scheduledTime,
    scheduledAt: new Date().toISOString(),
    metadata,
    status: 'pending', // pending, posted, failed
    postId: null,
    error: null
  };
  
  scheduled.unshift(record);
  await saveUserData(MEMORY_KEYS.scheduled, scheduled);
  
  // Mark as used in generated
  await markAsUsed(metadata.generatedId);
  
  // Update analytics
  await updateAnalytics('scheduled', platform);
  
  return record;
}

// Record published post (MOST CRITICAL)
export async function recordPublished(content, platform, postId, metadata = {}) {
  const published = await loadUserData(MEMORY_KEYS.published) || [];
  
  const record = {
    id: `pub_${Date.now()}`,
    content,
    platform,
    postId, // External post ID from API
    publishedAt: new Date().toISOString(),
    metadata,
    engagement: null, // Will be updated later
    metrics: {
      likes: 0,
      shares: 0,
      comments: 0,
      reach: 0
    }
  };
  
  published.unshift(record);
  await saveUserData(MEMORY_KEYS.published, published);
  
  // Remove from scheduled
  await removeFromScheduled(metadata.scheduledId);
  
  // Update analytics
  await updateAnalytics('published', platform);
  
  return record;
}

// Record failed post
export async function recordFailed(content, platform, error, metadata = {}) {
  const failed = await loadUserData(MEMORY_KEYS.failed) || [];
  
  const record = {
    id: `fail_${Date.now()}`,
    content,
    platform,
    error,
    failedAt: new Date().toISOString(),
    metadata,
    retryCount: 0,
    willRetry: true
  };
  
  failed.unshift(record);
  await saveUserData(MEMORY_KEYS.failed, failed);
  
  await updateAnalytics('failed', platform);
  
  return record;
}

// ============================================
// QUERIES (NEVER FORGET)
// ============================================

// Get all generated
export async function getAllGenerated() {
  return await loadUserData(MEMORY_KEYS.generated) || [];
}

// Get all scheduled
export async function getAllScheduled() {
  return await loadUserData(MEMORY_KEYS.scheduled) || [];
}

// Get all published
export async function getAllPublished() {
  return await loadUserData(MEMORY_KEYS.published) || [];
}

// Get all failed
export async function getAllFailed() {
  return await loadUserData(MEMORY_KEYS.failed) || [];
}

// Get by date range
export async function getByDateRange(startDate, endDate) {
  const published = await getAllPublished();
  return published.filter(p => {
    const date = new Date(p.publishedAt);
    return date >= startDate && date <= endDate;
  });
}

// Get by platform
export async function getByPlatform(platform) {
  const published = await getAllPublished();
  return published.filter(p => p.platform === platform);
}

// ============================================
// UPDATES
// ============================================

// Mark generated content as used
async function markAsUsed(generatedId) {
  if (!generatedId) return;
  
  const generated = await loadUserData(MEMORY_KEYS.generated) || [];
  const index = generated.findIndex(g => g.id === generatedId);
  
  if (index >= 0) {
    generated[index].used = true;
    generated[index].usedAt = new Date().toISOString();
    await saveUserData(MEMORY_KEYS.generated, generated);
  }
}

// Remove from scheduled
async function removeFromScheduled(scheduledId) {
  if (!scheduledId) return;
  
  const scheduled = await loadUserData(MEMORY_KEYS.scheduled) || [];
  const filtered = scheduled.filter(s => s.id !== scheduledId);
  await saveUserData(MEMORY_KEYS.scheduled, filtered);
}

// Update engagement
export async function updateEngagement(publishedId, engagement) {
  const published = await loadUserData(MEMORY_KEYS.published) || [];
  const index = published.findIndex(p => p.id === publishedId);
  
  if (index >= 0) {
    published[index].engagement = engagement;
    published[index].metrics = engagement;
    await saveUserData(MEMORY_KEYS.published, published);
  }
}

// ============================================
// ANALYTICS
// ============================================

async function updateAnalytics(type, platform = null) {
  const analytics = await loadUserData(MEMORY_KEYS.analytics) || getDefaultAnalytics();
  
  analytics[`total${type.charAt(0).toUpperCase() + type.slice(1)}s`]++;
  
  if (platform) {
    analytics.byPlatform[platform] = (analytics.byPlatform[platform] || 0) + 1;
  }
  
  const today = new Date().toISOString().split('T')[0];
  analytics.byDate[today] = (analytics.byDate[today] || 0) + 1;
  
  await saveUserData(MEMORY_KEYS.analytics, analytics);
}

function getDefaultAnalytics() {
  return {
    totalGenerated: 0,
    totalScheduled: 0,
    totalPublished: 0,
    totalFailed: 0,
    totalEngagement: 0,
    byPlatform: {},
    byDate: {},
    topContent: []
  };
}

// Get analytics
export async function getAnalytics() {
  return await loadUserData(MEMORY_KEYS.analytics) || getDefaultAnalytics();
}

// ============================================
// ARCHIVE (EVERYTHING FOREVER)
// ============================================

async function archiveContent(record) {
  const archive = await loadUserData(MEMORY_KEYS.contentArchive) || [];
  
  archive.unshift({
    ...record,
    archivedAt: new Date().toISOString()
  });
  
  // Keep last 10000
  if (archive.length > 10000) {
    archive.splice(10000);
  }
  
  await saveUserData(MEMORY_KEYS.contentArchive, archive);
}

// Full archive query
export async function getArchive(query = {}) {
  let archive = await loadUserData(MEMORY_KEYS.contentArchive) || [];
  
  if (query.type) {
    archive = archive.filter(a => a.type === query.type);
  }
  
  if (query.platform) {
    archive = archive.filter(a => a.platform === query.platform);
  }
  
  if (query.startDate) {
    archive = archive.filter(a => new Date(a.createdAt) >= query.startDate);
  }
  
  return archive;
}

// ============================================
// PREFERENCES
// ============================================

export async function getPreferences() {
  return await loadUserData(MEMORY_KEYS.preferences) || {};
}

export async function updatePreferences(updates) {
  const current = await getPreferences();
  await saveUserData(MEMORY_KEYS.preferences, { ...current, ...updates });
}

// ============================================
// LOAD EVERYTHING
// ============================================

export async function loadAllMemory() {
  return {
    brand: await loadUserData(MEMORY_KEYS.brand),
    niche: await loadUserData(MEMORY_KEYS.niche),
    instructions: await loadUserData(MEMORY_KEYS.instructions),
    preferences: await getPreferences(),
    analytics: await getAnalytics(),
    generated: await getAllGenerated(),
    scheduled: await getAllScheduled(),
    published: await getAllPublished(),
    failed: await getAllFailed()
  };
}