// NEXUS AGENT - Production Central Brain
// NEVER forgets: generated, scheduled, published
import { smartChat, getModelForTask, detectTaskType, fallbackChat } from './modelRouter.js';
import { generateImage, validateImage, buildImagePrompt } from './aiService.js';
import { recordGenerated, recordScheduled, recordPublished, recordFailed, loadAllMemory, getAllScheduled, getAllPublished, getAnalytics, updatePreferences } from './ultraMemory.js';
import { isConfigured, postToSocial, schedulePost, deletePost, getHistory } from './ayrshareService.js';
import { loadUserData, saveUserData } from './puterService.js';

// Main router - handles ALL input
export async function nexusAgentRouter(input, options = {}) {
  const { track = true, autoApprove = false } = options;
  
  // Detect intent
  const intent = await detectIntent(input);
  
  let result;
  
  switch (intent.type) {
    case 'generate_content':
      result = await generateContentPipeline(intent, track);
      break;
    case 'generate_image':
      result = await generateImagePipeline(intent, track);
      break;
    case 'generate_video':
      result = await generateVideoPipeline(intent, track);
      break;
    case 'schedule':
      result = await schedulePipeline(intent, track);
      break;
    case 'publish':
      result = await publishPipeline(intent, track);
      break;
    case 'analyze':
      result = await analyticsPipeline(intent);
      break;
    case 'query':
      result = await queryPipeline(intent);
      break;
    case 'chat':
    default:
      result = await chatPipeline(input);
  }
  
  return result;
}

// Detect intent from input
async function detectIntent(input) {
  const lower = input.toLowerCase();
  const memory = await loadAllMemory();
  
  // Content generation
  if (lower.match(/write|create|generate|make|post|tweet|content about/)) {
    if (lower.match(/image|picture|photo|visual/)) {
      return { type: 'generate_image', subject: input };
    }
    if (lower.match(/video|reel|clip/)) {
      return { type: 'generate_video', subject: input };
    }
    if (lower.match(/thread/)) {
      return { type: 'generate_content', format: 'thread', subject: input };
    }
    if (lower.match(/schedule|post later|queue for/)) {
      return { type: 'schedule', subject: input };
    }
    return { type: 'generate_content', format: 'post', subject: input };
  }
  
  // Publishing
  if (lower.match(/publish|post now|send|go live/)) {
    return { type: 'publish', subject: input };
  }
  
  // Analytics
  if (lower.match(/analytics|stats|performance|how am i doing|engagement|impressions/)) {
    return { type: 'analyze', subject: input };
  }
  
  // Query history
  if (lower.match(/show|list|get|what did|when did|remember/)) {
    return { type: 'query', subject: input };
  }
  
  // Default to chat
  return { type: 'chat', subject: input };
}

// ============================================
// CONTENT PIPELINE
// ============================================

async function generateContentPipeline(intent, track) {
  const memory = await loadAllMemory();
  const format = intent.format || 'post';
  
  // Build prompt with context
  const prompt = buildContentPrompt(
    intent.subject,
    format,
    memory.instructions?.brandVoice,
    memory.niche?.name
  );
  
  // Smart model selection
  const result = await smartChat([
    { role: 'user', content: prompt }
  ]);
  
  if (result.success && track) {
    await recordGenerated(result.message, format, {
      subject: intent.subject,
      taskType: result.taskType,
      modelUsed: result.modelUsed
    });
  }
  
  return {
    type: 'content',
    format,
    content: result.message,
    message: `Generated ${format}:`,
    taskType: result.taskType,
    modelUsed: result.modelUsed,
    actions: ['Post Now', 'Schedule', 'Save Draft', 'Edit']
  };
}

function buildContentPrompt(subject, format, brandVoice, niche) {
  const nicheStr = niche ? ` Niche: ${niche}` : '';
  const voiceStr = brandVoice ? ` Brand voice: ${brandVoice}` : '';
  
  switch (format) {
    case 'thread':
      return `Write a 5-tweet thread about "${subject}".${nicheStr}${voiceStr} Number each tweet, include hashtags, end with CTA.`;
    case 'caption':
      return `Write 3 engaging Instagram captions for "${subject}".${nicheStr}${voiceStr} Different angles, include hashtags.`;
    case 'script':
      return `Write a 30-second video script about "${subject}".${nicheStr}${voiceStr} Hook, value, CTA.`;
    default:
      return `Write 1 engaging ${format} about "${subject}".${nicheStr}${voiceStr} Platform-optimized, include hashtags, end with question.`;
  }
}

// ============================================
// IMAGE PIPELINE
// ============================================

async function generateImagePipeline(intent, track) {
  // Build quality prompt
  const { positive, negative } = buildImagePrompt(intent.subject);
  
  // Auto-validate for quality
  let attempts = 0;
  let imageUrl = null;
  
  while (attempts < 3 && !imageUrl) {
    attempts++;
    
    const result = await generateImage(positive, { quality: 'high', negative });
    
    if (result.success) {
      // Validate
      const validation = await validateImage(result.imageUrl);
      
      if (validation.passed) {
        imageUrl = result.imageUrl;
      }
    }
  }
  
  if (imageUrl && track) {
    await recordGenerated(intent.subject, 'image', {
      imageUrl,
      attempts
    });
  }
  
  return {
    type: 'image',
    imageUrl: imageUrl || null,
    message: imageUrl ? 'Generated & validated image:' : 'Could not generate valid image',
    actions: ['Use in Post', 'Download', 'Regenerate']
  };
}

// ============================================
// VIDEO PIPELINE
// ============================================

async function generateVideoPipeline(intent, track) {
  const result = await smartChat([
    { role: 'user', content: `Create a 30-second video scene plan for: "${intent.subject}". Include: scenes, camera angles, movements, lighting, voiceover text. Format as numbered list.` }
  ]);
  
  if (result.success && track) {
    await recordGenerated(intent.subject, 'video', {
      scenePlan: result.message
    });
  }
  
  return {
    type: 'video',
    content: result.message,
    message: 'Video scene plan:',
    actions: ['Generate Frames', 'Add Voice', 'Export Plan']
  };
}

// ============================================
// SCHEDULE PIPELINE
// ============================================

async function schedulePipeline(intent, track) {
  // Parse schedule details
  const parseResult = await smartChat([
    { role: 'user', content: `Extract: content, platform, scheduled_time from: "${intent.subject}". Return as JSON with keys: content, platform, time.` }
  ]);
  
  let scheduleData;
  try {
    scheduleData = JSON.parse(parseResult.message);
  } catch {
    scheduleData = {
      content: intent.subject,
      platform: 'twitter',
      time: 'best'
    };
  }
  
  // Find best time if not specified
  if (scheduleData.time === 'best') {
    scheduleData.time = await getBestTime(scheduleData.platform);
  }
  
  // Record as scheduled
  if (track) {
    await recordScheduled(
      scheduleData.content,
      scheduleData.time,
      scheduleData.platform,
      { type: 'scheduled' }
    );
  }
  
  return {
    type: 'scheduled',
    message: `Scheduled for ${scheduleData.platform} at ${scheduleData.time}`,
    details: scheduleData,
    actions: ['Edit', 'Cancel', 'View Queue']
  };
}

async function getBestTime(platform) {
  const analytics = await getAnalytics();
  const platformData = analytics.byDate || {};
  
  // Simple "best time" logic
  const times = {
    twitter: ['9:00', '12:00', '15:00', '18:00'],
    instagram: ['11:00', '13:00', '19:00'],
    linkedin: ['7:00', '8:00', '12:00'],
    tiktok: ['6:00', '10:00', '14:00']
  };
  
  return times[platform]?.[0] || '12:00';
}

// ============================================
// PUBLISH PIPELINE (WITH AYRSHARE)
// ============================================

async function publishPipeline(intent, track) {
  // Need Ayrshare configured
  if (!isConfigured()) {
    return {
      type: 'error',
      message: 'Ayrshare API key not configured. Add in Settings → Social.',
      actions: ['Open Settings']
    };
  }
  
  // Parse post details
  const parseResult = await smartChat([
    { role: 'user', content: `Extract: content, platform from: "${intent.subject}". Return as JSON.` }
  ]);
  
  let postData;
  try {
    postData = JSON.parse(parseResult.message);
  } catch {
    postData = {
      content: intent.subject,
      platform: 'twitter'
    };
  }
  
  // Try to publish
  const result = await postToSocial(postData.platform, postData.content);
  
  if (result.success) {
    if (track) {
      await recordPublished(
        postData.content,
        postData.platform,
        result.postId,
        {}
      );
    }
    
    return {
      type: 'published',
      message: `✅ Published to ${postData.platform}!`,
      postId: result.postId,
      url: result.url,
      actions: ['View Post', 'Analytics']
    };
  }
  
  // Failed
  if (track) {
    await recordFailed(postData.content, postData.platform, result.error);
  }
  
  return {
    type: 'error',
    message: `Failed: ${result.error}`,
    actions: ['Retry', 'Edit', 'Queue']
  };
}

// ============================================
// ANALYTICS PIPELINE
// ============================================

async function analyticsPipeline(intent) {
  const analytics = await getAnalytics();
  const published = await getAllPublished();
  const scheduled = await getAllScheduled();
  
  const summary = await smartChat([
    { role: 'user', content: `Summarize analytics:
- Total Generated: ${analytics.totalGenerated || 0}
- Total Scheduled: ${analytics.totalScheduled || 0}
- Total Published: ${analytics.totalPublished || 0}
- Total Failed: ${analytics.totalFailed || 0}
- Engagement: ${analytics.totalEngagement || 0}

Recent Published: ${JSON.stringify(published.slice(0, 5))}

Provide: brief overview + 2-3 suggestions. Format as plain text.` }
  ]);
  
  return {
    type: 'analytics',
    content: summary.message,
    stats: analytics,
    message: '📊 Your Performance:',
    actions: ['View Details', 'Compare', 'Export']
  };
}

// ============================================
// QUERY PIPELINE
// ============================================

async function queryPipeline(intent) {
  const lower = intent.subject.toLowerCase();
  
  // What did I generate?
  if (lower.match(/generated|created|made/)) {
    const generated = await loadUserData('generated_content') || [];
    return {
      type: 'query',
      content: `You've generated ${generated.length} pieces of content.${generated.length > 0 ? '\n\nMost recent:\n' + generated.slice(0, 3).map(g => g.content?.slice(0, 100)).join('\n') : ''}`,
      message: `Found ${generated.length} items:`,
      actions: ['View All', 'Search'] 
    };
  }
  
  // What's scheduled?
  if (lower.match(/scheduled|queue|upcoming/)) {
    const scheduled = await getAllScheduled();
    return {
      type: 'query',
      content: `You have ${scheduled.length} posts scheduled.${scheduled.length > 0 ? '\n\nUp next:\n' + scheduled.slice(0, 3).map(s => `- ${s.platform}: ${s.content?.slice(0, 50)}...`).join('\n') : ''}`,
      message: `${scheduled.length} scheduled:`,
      actions: ['View Queue', 'Edit']
    };
  }
  
  // What's published?
  if (lower.match(/published|posted|went live/)) {
    const published = await getAllPublished();
    return {
      type: 'query',
      content: `You've published ${published.length} posts.${published.length > 0 ? '\n\nRecent:\n' + published.slice(0, 3).map(p => `- ${p.platform} (${p.publishedAt?.split('T')[0]})`).join('\n') : ''}`,
      message: `${published.length} published:`,
      actions: ['View All', 'Analytics']
    };
  }
  
  return {
    type: 'query',
    content: 'I have all your content tracked. Ask specifically about generated, scheduled, or published posts.',
    message: 'Memory:',
    actions: ['Show All Generated', 'Show Schedule', 'Show Published']
  };
}

// ============================================
// CHAT PIPELINE
// ============================================

async function chatPipeline(input) {
  const memory = await loadAllMemory();
  
  const result = await smartChat([
    { role: 'system', content: `You are NEXUS AGENT, an elite social media strategist. Context: brand=${memory.brand?.name}, niche=${memory.niche?.name}, voice=${memory.instructions?.brandVoice}. You haveFULL memory of all generated, scheduled, and published content.` },
    { role: 'user', content: input }
  ]);
  
  return {
    type: 'chat',
    message: result.message,
    modelUsed: result.modelUsed,
    actions: ['Copy', 'Use as Post', 'Save Draft']
  };
}

// ============================================
// FILE PROCESSING
// ============================================

export async function processFile(file, userMessage = '') {
  const mimeType = file.mimeType || file.type;
  
  if (mimeType.startsWith('image/')) {
    return await processImageFile(file, userMessage);
  }
  
  if (mimeType === 'application/pdf') {
    return await processPDFFile(file, userMessage);
  }
  
  return { type: 'error', message: 'Unsupported file type' };
}

async function processImageFile(file, userMessage) {
  const imageUrl = `data:${file.mimeType};base64,${file.data}`;
  
  const result = await smartChat([
    { role: 'user', content: [
      { type: 'image_url', image_url: { url: imageUrl } },
      { type: 'text', text: userMessage || 'Analyze this image. Describe it, then suggest how to use it for social media content.' }
    ] }
  ]);
  
  return {
    type: 'file_analysis',
    message: result.message,
    actions: ['Write Post', 'Use as Hook', 'Save Context']
  };
}

async function processPDFFile(file, userMessage) {
  // Extract text (simplified - full implementation would use PDF.js)
  const text = atob(file.data).slice(0, 5000);
  
  const result = await smartChat([
    { role: 'user', content: `Analyze this document and suggest content:\n\n${text}` }
  ]);
  
  return {
    type: 'file_analysis',
    message: result.message,
    actions: ['Write Posts', 'Extract Quotes', 'Summarize']
  };
}