// Platform Service - Social media connections
import { saveUserData, loadUserData } from './puterService.js';

// Platform configs
export const PLATFORMS = {
  twitter: {
    id: 'twitter',
    name: 'Twitter/X',
    icon: '𝕏',
    color: '#000000',
    maxLength: 280,
    supportsVideo: true,
    supportsImages: true,
    supportsThreads: true
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    icon: '📷',
    color: '#E4405F',
    maxLength: 2200,
    supportsVideo: true,
    supportsImages: true,
    supportsCarousel: true
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    icon: '🎵',
    color: '#ff0050',
    maxLength: 2200,
    supportsVideo: true
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: '💼',
    color: '#0077B5',
    maxLength: 3000,
    supportsVideo: true,
    supportsImages: true
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    icon: '👤',
    color: '#1877F2',
    maxLength: 63206,
    supportsVideo: true,
    supportsImages: true
  },
  threads: {
    id: 'threads',
    name: 'Threads',
    icon: '🧵',
    color: '#000000',
    maxLength: 500,
    supportsVideo: true,
    supportsImages: true
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    icon: '▶️',
    color: '#FF0000',
    maxLength: 5000,
    supportsVideo: true
  }
};

// Connection status storage
const CONNECT_KEY = 'platform_connections';

// Get all connections
export async function getConnections() {
  const connections = await loadUserData(CONNECT_KEY) || {};
  return connections;
}

// Connect to a platform (OAuth placeholder)
export async function connectPlatform(platformId, authToken = null) {
  const connections = await getConnections();
  
  // Placeholder for OAuth flow
  // In production, this would redirect to platform's OAuth
  connections[platformId] = {
    connected: true,
    connectedAt: new Date().toISOString(),
    username: null,
    profilePic: null,
    accessToken: authToken // NOTE: Should be encrypted, never stored plainly
  };
  
  await saveUserData(CONNECT_KEY, connections);
  return connections[platformId];
}

// Disconnect from a platform
export async function disconnectPlatform(platformId) {
  const connections = await getConnections();
  
  if (connections[platformId]) {
    delete connections[platformId];
    await saveUserData(CONNECT_KEY, connections);
  }
  
  return connections;
}

// Check if connected
export async function isConnected(platformId) {
  const connections = await getConnections();
  return connections[platformId]?.connected || false;
}

// Get connection status for all platforms
export async function getPlatformStatus() {
  const connections = await getConnections();
  
  return Object.keys(PLATFORMS).map(id => ({
    ...PLATFORMS[id],
    connected: connections[id]?.connected || false,
    username: connections[id]?.username || null
  }));
}

// Post to platform (placeholder - requires OAuth)
export async function postToPlatform(platformId, content, media = []) {
  const connections = await getConnections();
  const platform = PLATFORMS[platformId];
  
  if (!connections[platformId]?.connected) {
    return { success: false, error: `Not connected to ${platform.name}` };
  }
  
  // Validate content length
  if (content.length > platform.maxLength) {
    return { success: false, error: `Content exceeds ${platform.name} limit of ${platform.maxLength} characters` };
  }
  
  // Placeholder for actual API call
  // In production: call platform's API with access token
  console.log(`Posting to ${platform.name}:`, content);
  
  return {
    success: true,
    platform: platformId,
    postId: `post_${Date.now()}`,
    content: content,
    postedAt: new Date().toISOString()
  };
}

// Schedule post
export async function schedulePost(platformId, content, scheduledTime, media = []) {
  const { addToQueue } = await import('./memoryService.js');
  
  await addToQueue({
    platform: platformId,
    content: content,
    media: media,
    scheduledTime: scheduledTime,
    status: 'scheduled'
  });
  
  return {
    success: true,
    message: `Scheduled for ${platformId} at ${scheduledTime}`
  };
}

// Format content for platform
export function formatForPlatform(content, platformId) {
  const platform = PLATFORMS[platformId];
  if (!platform) return content;
  
  let formatted = content;
  
  // Truncate if needed
  if (formatted.length > platform.maxLength) {
    formatted = formatted.slice(0, platform.maxLength - 3) + '...';
  }
  
  return formatted;
}

// Get character count status
export function getCharCount(content, platformId) {
  const platform = PLATFORMS[platformId];
  if (!platform) return null;
  
  const current = content.length;
  const max = platform.maxLength;
  
  return {
    current,
    max,
    remaining: max - current,
    over: current > max
  };
}

// Platform-specific posting hints
export function getPostingHints(platformId) {
  const hints = {
    twitter: [
      'Keep hooks under 280 characters',
      'Use 1-2 relevant hashtags',
      'Threads work great for longer content',
      'Add media to boost engagement'
    ],
    instagram: [
      'Use 3-5 strategic hashtags',
      'First comment with more hashtags',
      'Carousels work well for stories',
      'Tag relevant accounts'
    ],
    tiktok: [
      'Hooks in first 3 seconds',
      'Use trending sounds',
      'Captions help with discoverability',
      'Post consistently for algorithm'
    ],
    linkedin: [
      'Professional tone works best',
      'Use 3-5 relevant hashtags',
      'Long-form content performs well',
      'Add a clear call to action'
    ]
  };
  
  return hints[platformId] || [];
}