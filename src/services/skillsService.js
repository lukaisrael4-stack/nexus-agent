// Skills Manager Service
import { loadUserData, saveUserData } from './puterService.js';

const SKILLS_KEY = 'skills';

// Default skills
const DEFAULT_SKILLS = {
  viral_hooks: {
    id: 'viral_hooks',
    name: 'Viral Hooks',
    category: 'writing',
    templates: [
      'The most underrated thing about [topic] is...',
      'I spent 10 years learning [topic]. Here\'s what I wish I knew sooner.',
      'Stop doing [topic] this way. Do this instead.',
      'Hot take: [topic] is overrated.',
      'Nobody talks about how [topic] actually works.'
    ],
    color: '#00F5FF'
  },
  storytelling: {
    id: 'storytelling',
    name: 'Storytelling',
    category: 'writing',
    templates: [
      'It was 3am when I first discovered...',
      'My grandmother once told me: [advice]',
      'The story behind [topic] starts in an unexpected place.',
      'I almost quit until...',
      'This changed how I see everything.'
    ],
    color: '#BF5FFF'
  },
  conversion: {
    id: 'conversion',
    name: 'Conversion',
    category: 'growth',
    templates: [
      'Save this for when you need it.',
      'Share with someone who needs to see this.',
      'Follow for more [niche] insights.',
      'Want to go deeper? Drop a comment.',
      'Link in bio for the full guide.'
    ],
    color: '#10B981'
  },
  questions: {
    id: 'questions',
    name: 'Engagement Questions',
    category: 'engagement',
    templates: [
      'What\'s your take on this?',
      'Have you experienced this? Let me know below.',
      'Agree or disagree?',
      'What would you add?',
      'Drop your thoughts.'
    ],
    color: '#F59E0B'
  }
};

// Load all skills
export async function loadSkills() {
  let skills = await loadUserData(SKILLS_KEY);
  
  if (!skills || Object.keys(skills).length === 0) {
    // Initialize with defaults
    skills = DEFAULT_SKILLS;
    await saveUserData(SKILLS_KEY, skills);
  }
  
  return skills;
}

// Get skill by ID
export async function getSkill(id) {
  const skills = await loadSkills();
  return skills[id] || null;
}

// Get skills by category
export async function getSkillsByCategory(category) {
  const skills = await loadSkills();
  return Object.values(skills).filter(s => s.category === category);
}

// Add new skill
export async function addSkill(skill) {
  const skills = await loadSkills();
  
  skills[skill.id] = {
    ...skill,
    createdAt: new Date().toISOString()
  };
  
  await saveUserData(SKILLS_KEY, skills);
  return skills;
}

// Update skill
export async function updateSkill(id, updates) {
  const skills = await loadSkills();
  
  if (skills[id]) {
    skills[id] = {
      ...skills[id],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    await saveUserData(SKILLS_KEY, skills);
  }
  
  return skills[id];
}

// Delete skill
export async function deleteSkill(id) {
  const skills = await loadSkills();
  delete skills[id];
  await saveUserData(SKILLS_KEY, skills);
}

// Apply skill to content
export async function applySkill(skillId, content) {
  const skill = await getSkill(skillId);
  
  if (!skill) {
    return { error: 'Skill not found' };
  }
  
  const templates = skill.templates || [];
  if (templates.length === 0) {
    return { error: 'No templates in skill' };
  }
  
  // Pick random template
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  // Replace placeholders
  let result = template.replace(/\[topic\]/g, content);
  result = result.replace(/\[advice\]/g, content);
  
  return {
    skill: skill.name,
    template: template,
    result: result
  };
}

// Get all categories
export async function getCategories() {
  const skills = await loadSkills();
  const categories = new Set();
  
  Object.values(skills).forEach(skill => {
    categories.add(skill.category);
  });
  
  return Array.from(categories);
}