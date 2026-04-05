// Content Engine - Advanced content generation with platform optimization
import { chatWithAI, generateImage } from './aiService.js';
import { loadMemory, getSkills } from './memoryService.js';
import { getPlatformStatus, formatForPlatform, getCharCount } from './platformService.js';
import { buildQualityPrompt, validateImage } from './mediaValidator.js';

// Content types
export const CONTENT_TYPES = {
  post: { name: 'Post', maxLength: 280, platform: 'twitter' },
  thread: { name: 'Thread', maxLength: 2800, platform: 'twitter' },
  caption: { name: 'Caption', maxLength: 2200, platform: 'instagram' },
  reel_script: { name: 'Reel Script', maxLength: 2200, platform: 'tiktok' },
  linkedin_post: { name: 'LinkedIn Post', maxLength: 3000, platform: 'linkedin' },
  newsletter: { name: 'Newsletter', maxLength: 10000, platform: 'email' },
  bio: { name: 'Bio', maxLength: 160, platform: 'twitter' }
};

// Generate content with full pipeline
export async function generateContentPipeline(type, params) {
  const { topic, niche, platform, tone, style } = params;
  const memory = await loadMemory();
  
  // Step 1: Strategy
  const strategy = await buildStrategy(type, topic, niche || memory.niche?.name, tone || memory.instructions?.brandVoice);
  
  // Step 2: Generate
  const generated = await generateWithStrategy(type, topic, strategy, platform);
  
  // Step 3: Validate
  const validated = await validateContent(generated, type);
  
  // Step 4: Format for platform
  if (platform) {
    validated.formatted = formatForPlatform(validated.content, platform);
  }
  
  return validated;
}

// Build content strategy
async function buildStrategy(type, topic, niche, brandVoice) {
  const prompt = `You are an elite social media strategist. Create a content strategy for:

Topic: ${topic}
Content Type: ${type}
Niche: ${niche}
Brand Voice: ${brandVoice}

Provide a brief strategy (2-3 sentences) covering:
1. Main angle/perspective
2. Emotional hook
3. Call to action

Return ONLY the strategy.`;

  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return result.message || result.text || '';
}

// Generate with strategy
async function generateWithStrategy(type, topic, strategy, platform) {
  let prompt = '';
  const contentType = CONTENT_TYPES[type.toLowerCase()] || CONTENT_TYPES.post;
  
  switch (type.toLowerCase()) {
    case 'post':
      prompt = generatePostPrompt(topic, strategy, platform);
      break;
    case 'thread':
      prompt = generateThreadPrompt(topic, strategy, platform);
      break;
    case 'caption':
      prompt = generateCaptionPrompt(topic, strategy);
      break;
    case 'reel_script':
      prompt = generateReelPrompt(topic, strategy);
      break;
    case 'linkedin_post':
      prompt = generateLinkedInPrompt(topic, strategy);
      break;
    default:
      prompt = `Write engaging ${contentType.name} content about: ${topic}`;
  }
  
  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return {
    content: result.message || result.text || '',
    strategy: strategy
  };
}

// Generate post prompt
function generatePostPrompt(topic, strategy, platform) {
  return `Write 1 high-engagement Twitter post about "${topic}"

STRATEGY: ${strategy}
${platform ? `Target: ${platform}` : ''}

Requirements:
- Platform-optimal length (max 280 chars)
- Grab attention in first 20 characters
- Include 1-2 relevant hashtags naturally placed
- End with engagement question or CTA
- Match brand voice

Return ONLY the post content, no explanations.`;
}

// Generate thread prompt
function generateThreadPrompt(topic, strategy, platform) {
  return `Write a 5-tweet thread about "${topic}"

STRATEGY: ${strategy}

Format:
Tweet 1 (Hook): Grab attention, introduce topic
Tweets 2-3 (Body): Value, story, insights
Tweet 4 (Build): Deepen engagement
Tweet 5 (CTA): Question or call to action

Number each tweet. Return full thread with numbering.`;
}

// Generate caption prompt
function generateCaptionPrompt(topic, strategy) {
  return `Write 3 Instagram captions for: "${topic}"

STRATEGY: ${strategy}

Requirements:
- Each caption different angle on the topic
- Include 3-5 relevant hashtags at end
- Use emoji naturally (not overdone)
- Conversational tone
- Under 2200 characters each

Format: Number 1., 2., 3. Return all three.`;
}

// Generate reel script
function generateReelPrompt(topic, strategy) {
  return `Write a 30-second Reel/TikTok script about "${topic}"

STRATEGY: ${strategy}

Format:
[0-3s]: Hook - grab attention immediately
[3-15s]: Value - main content
[15-25s]: Build - deeper insight
[25-30s]: CTA - follow for more / comment

Include timing markers. Return script only.`;
}

// Generate LinkedIn post
function generateLinkedInPrompt(topic, strategy) {
  return `Write a LinkedIn post about "${topic}"

STRATEGY: ${strategy}

Requirements:
- Professional but personal tone
- Start with personal story or hook
- Share insights/value
- End with thought-provoking question
- 3-5 relevant hashtags
- Add line breaks for readability

Return post content only.`;
}

// Validate content quality
async function validateContent(content, type) {
  const contentType = CONTENT_TYPES[type.toLowerCase()];
  const issues = [];
  
  // Check length
  if (contentType && content.length > contentType.maxLength) {
    issues.push(`Exceeds ${contentType.maxLength} character limit`);
  }
  
  // Check for common quality issues
  if (content.match(/^(here are|here is|below is|check out)/i)) {
    issues.push('Weak opening (avoid "here are")');
  }
  
  if (content.match(/click the link|click here/i)) {
    issues.push('Avoid "click here" - be specific');
  }
  
  if (content.length < 20) {
    issues.push('Content too short');
  }
  
  return {
    content,
    valid: issues.length === 0,
    issues,
    charCount: content.length
  };
}

// Generate variations
export async function generateVariations(type, content, count = 3) {
  const memory = await loadMemory();
  
  const prompt = `Generate ${count} variations of this ${type}:

"${content}"

Brand Voice: ${memory.instructions?.brandVoice || 'engaging'}

Requirements:
- Each variation should be meaningfully different
- Maintain core message
- Vary openings and CTAs
- Keep same platform-optimized length

Number each variation 1-${count}. Return all at once.`;

  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  
  // Parse variations (basic)
  const lines = (result.message || result.text || '').split('\n');
  const variations = lines.filter(l => l.match(/^[\d]\./)).map(l => l.replace(/^[\d]\.\s*/, ''));
  
  return variations.length > 0 ? variations : [content];
}

// Repurpose content for different platforms
export async function repurposeContent(content, targetPlatforms) {
  const memory = await loadMemory();
  
  const results = {};
  
  for (const platform of targetPlatforms) {
    const prompt = `Repurpose this content for ${platform}:

"${content}"

Platform rules:
- Adjust length for ${platform}
- Use platform-appropriate hashtags
- Match platform tone
- Keep core message

Return repurposed content only.`;

    const result = await chatWithAI([{ role: 'user', content: prompt }]);
    results[platform] = result.message || result.text || '';
  }
  
  return results;
}

// Best time to post calculator (simple version)
export function calculateBestTime(platform, timezone = 'UTC') {
  // Basic optimal times by platform
  const optimalTimes = {
    twitter: ['9:00', '12:00', '15:00', '18:00', '21:00'],
    instagram: ['11:00', '13:00', '19:00', '21:00'],
    linkedin: ['7:00', '8:00', '12:00', '17:00'],
    tiktok: ['6:00', '10:00', '14:00', '18:00', '21:00']
  };
  
  return optimalTimes[platform] || ['12:00', '18:00'];
}

// AI-powered best time (uses analytics if available)
export async function getAITime(platform) {
  const analytics = await loadMemory().then(m => m.analytics);
  
  if (!analytics?.postingHistory?.length) {
    return calculateBestTime(platform);
  }
  
  const prompt = `Analyze this posting data and recommend the best times to post on ${platform}:

${JSON.stringify(analytics.postingHistory.slice(-20))}}

Consider:
- Day of week patterns
- Time of day engagement
- Platform-specific peak times

Return top 3 optimal times as a simple list.`;

  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return result.message || result.text || '';
}

// Trending topic finder (placeholder)
export async function findTrending(niche) {
  const prompt = `Find 3 trending topics for "${niche}" niche that would make engaging social media content.

Format: Each as a short phrase or question.
Return just the 3 topics, one per line.`;

  const result = await chatWithAI([{ role: 'user', content: prompt }]);
  return (result.message || result.text || '').split('\n').filter(t => t.trim());
}