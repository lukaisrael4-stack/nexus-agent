// Ayrshare Social API - Professional social media publishing
// https://ayrshare.com

const AYRSHARE_BASE = 'https://api.ayrshare.com';

// Platform IDs
export const PLATFORMS = {
  twitter: { id: 'twitter', name: 'Twitter/X', color: '#000000', maxPhoto: 4 },
  instagram: { id: 'instagram', name: 'Instagram', color: '#E4405F', maxPhoto: 10 },
  instagramStory: { id: 'instagramStory', name: 'Instagram Story', color: '#E4405F', maxPhoto: 1 },
  facebook: { id: 'facebook', name: 'Facebook', color: '#1877F2', maxPhoto: 10 },
  facebookStory: { id: 'facebookStory', name: 'Facebook Story', color: '#1877F2', maxPhoto: 1 },
  linkedin: { id: 'linkedin', name: 'LinkedIn', color: '#0077B5', maxPhoto: 10 },
  tiktok: { id: 'tiktok', name: 'TikTok', color: '#ff0050', maxPhoto: 1 },
  youtube: { id: 'youtube', name: 'YouTube', color: '#FF0000', maxVideo: 1 },
  pinterest: { id: 'pinterest', name: 'Pinterest', color: '#BD081C', maxPhoto: 10 },
  reddit: { id: 'reddit', name: 'Reddit', color: '#FF4500', maxPhoto: 20 }
};

// API Key management
let apiKey = null;
let oauthTokens = {};

// Set API Key
export function setApiKey(key) {
  apiKey = key;
}

// Get API Key
export function getApiKey() {
  return apiKey;
}

// Is configured
export function isConfigured() {
  return !!apiKey;
}

// OAuth tokens management
export function setOauthToken(platform, token) {
  oauthTokens[platform] = token;
}

export function getOauthToken(platform) {
  return oauthTokens[platform];
}

// Get available profiles
export async function getProfiles() {
  if (!apiKey) return { success: false, error: 'API key not set' };
  
  try {
    const response = await fetch(`${AYRSHARE_BASE}/profiles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({})
    });
    
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Post to social media
export async function postToSocial(platform, content, media = []) {
  if (!apiKey) {
    return { success: false, error: 'API key not set. Add in Settings.' };
  }
  
  const platformInfo = PLATFORMS[platform];
  if (!platformInfo) {
    return { success: false, error: `Unknown platform: ${platform}` };
  }
  
  // Validate media count
  if (media.length > platformInfo.maxPhoto) {
    return { 
      success: false, 
      error: `${platform} max ${platformInfo.maxPhoto} media files. You provided ${media.length}.` 
    };
  }
  
  try {
    const postData = {
      post: content,
      platformIds: [platform],
      ...(media.length > 0 && { mediaUrls: media })
    };
    
    const response = await fetch(`${AYRSHARE_BASE}/post`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(postData)
    });
    
    const result = await response.json();
    
    if (result.postIds?.[platform]) {
      return {
        success: true,
        platform,
        postId: result.postIds[platform],
        url: result.urls?.[platform],
        response: result
      };
    }
    
    return {
      success: false,
      error: result.errors?.[0] || 'Post failed',
      response: result
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Schedule post
export async function schedulePost(platform, content, scheduledTime, media = []) {
  if (!apiKey) {
    return { success: false, error: 'API key not set' };
  }
  
  try {
    // Parse time
    const scheduleDate = new Date(scheduledTime);
    const unixTime = Math.floor(scheduleDate.getTime() / 1000);
    
    const postData = {
      post: content,
      platformIds: [platform],
      scheduleDate: unixTime,
      ...(media.length > 0 && { mediaUrls: media })
    };
    
    const response = await fetch(`${AYRSHARE_BASE}/post`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(postData)
    });
    
    const result = await response.json();
    
    if (result.postIds?.[platform]) {
      return {
        success: true,
        platform,
        postId: result.postIds[platform],
        scheduled: true,
        scheduledFor: scheduledTime
      };
    }
    
    return { success: false, error: result.errors?.[0] || 'Schedule failed' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Delete post
export async function deletePost(platform, postId) {
  if (!apiKey) {
    return { success: false, error: 'API key not set' };
  }
  
  try {
    const response = await fetch(`${AYRSHARE_BASE}/post/delete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        postId,
        platform
      })
    });
    
    const result = await response.json();
    return { success: result.postId ? true : false, response: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Get post analytics
export async function getPostAnalytics(postId, platform) {
  if (!apiKey) {
    return { success: false, error: 'API key not set' };
  }
  
  try {
    const response = await fetch(`${AYRSHARE_BASE}/analytics/post`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        postId,
        platform
      })
    });
    
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Get history
export async function getHistory(platform = null, limit = 50) {
  if (!apiKey) {
    return { success: false, error: 'API key not set' };
  }
  
  try {
    const body = { limit };
    if (platform) body.platform = platform;
    
    const response = await fetch(`${AYRSHARE_BASE}/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });
    
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Upload media (returns URL)
export async function uploadMedia(file) {
  if (!apiKey) {
    return { success: false, error: 'API key not set' };
  }
  
  // Note: Actual implementation requires FormData
  // This is a placeholder for the upload endpoint
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${AYRSHARE_BASE}/media/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      },
      body: formData
    });
    
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Check platform connection status
export async function getPlatformStatus() {
  if (!apiKey) {
    return {};
  }
  
  try {
    const response = await fetch(`${AYRSHARE_BASE}/profiles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({})
    });
    
    const data = await response.json();
    
    const status = {};
    if (data.profiles) {
      for (const profile of data.profiles) {
        status[profile.platform] = {
          connected: true,
          username: profile.username,
          handle: profile.handle
        };
      }
    }
    
    return status;
  } catch (error) {
    return {};
  }
}

// Retry failed post
export async function retryPost(postData) {
  return await postToSocial(
    postData.platform, 
    postData.content, 
    postData.media
  );
}