// Media Validator - Image quality control and validation
import { chatWithAI } from './aiService.js';

// Strict anatomy requirements
const ANATOMY_REQUIREMENTS = {
  hands: {
    minimum: 5,
    maximum: 5,
    description: 'Exactly 5 fingers per hand'
  },
  face: {
    symmetry: true,
    features: ['eyes', 'nose', 'mouth', 'ears'],
    description: 'Symmetrical, anatomically correct face'
  },
  body: {
    limbs: 4,
    description: 'Exactly 4 limbs (2 arms, 2 legs)'
  }
};

// Negative prompts for generation
export const STRICT_NEGATIVE_PROMPT = `extra fingers, missing fingers, fused fingers, mutated hands, bad anatomy, deformed, disfigured, extra limbs, extra arms, extra legs, distorted face, unrealistic proportions, blurry, low quality, cartoon, CGI, AI-generated, watermark, text, signature, username, deformed hands, malformed hands, missing fingers, fused fingers, extra fingers, wrong number of fingers, distorted anatomy, asymmetric face, malformed face, mutation, genetic defect`;

// Build quality prompt
export function buildQualityPrompt(subject, style = 'photorealistic') {
  return {
    positive: `${subject}, ${style}, ultra-realistic detail, soft studio lighting, professional photography, high quality, sharp focus, detailed texture, natural proportions, anatomically correct, cinematic composition`,
    negative: STRICT_NEGATIVE_PROMPT
  };
}

// Validate image for defects
export async function validateImage(imageUrl) {
  const validationPrompt = `You are a strict quality control inspector. Analyze this image for anatomical correctness.

CHECK FOR:
1. HANDS: Count fingers on each visible hand. Must be exactly 5 per hand. Report any: extra fingers, missing fingers, fused fingers, mutated fingers.
2. FACE: Check for symmetry, correct features (2 eyes, 1 nose, 1 mouth, 2 ears). Report any deformities.
3. BODY: Check for correct number of limbs. Report any extra or missing limbs.
4. OVERALL: Report any distortions, mutations, or unnatural elements.

RESPOND WITH EXACTLY ONE FORMAT:
If PASS: "PASS"
If FAIL: "FAIL: [specific defect 1], [specific defect 2]"

Be extremely strict. Only PASS if perfectly anatomically correct.`;

  try {
    const response = await chatWithAI([
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: imageUrl } },
          { type: 'text', text: validationPrompt }
        ]
      }
    ], { model: 'gpt-4o' });
    
    const result = response.message || response.text || '';
    const passed = result.includes('PASS');
    
    return {
      passed: passed,
      defects: passed ? [] : result.replace('FAIL:', '').split(',').map(s => s.trim()),
      reason: result
    };
  } catch (error) {
    console.error('Validation error:', error);
    return { passed: false, defects: ['validation_error'], reason: error.message };
  }
}

// Generate with retry
export async function generateWithRetry(promptFn, maxRetries = 3) {
  let attempts = 0;
  let lastResult = null;
  let lastDefects = [];
  
  while (attempts < maxRetries) {
    attempts++;
    
    // Generate
    const { positive, negative } = promptFn();
    const result = await generateImage(positive, { quality: 'high', negative: negative });
    
    if (!result.success) {
      lastResult = result;
      continue;
    }
    
    // Validate
    const validation = await validateImage(result.imageUrl);
    
    if (validation.passed) {
      return {
        success: true,
        imageUrl: result.imageUrl,
        attempts: attempts
      };
    }
    
    lastDefects = validation.defects;
    lastResult = result;
    console.log(`Attempt ${attempts} failed:`, validation.defects);
  }
  
  return {
    success: false,
    error: 'Failed after ' + maxRetries + ' attempts',
    lastImageUrl: lastResult?.imageUrl,
    defects: lastDefects
  };
}

// Batch validate multiple images
export async function validateMultiple(imageUrls) {
  const results = await Promise.all(
    imageUrls.map(async (url) => ({
      url,
      ...await validateImage(url)
    }))
  );
  
  const passed = results.filter(r => r.passed);
  const failed = results.filter(r => !r.passed);
  
  return {
    total: imageUrls.length,
    passed: passed.length,
    failed: failed.length,
    results
  };
}

// Select best image from variations
export async function selectBest(images) {
  if (images.length === 0) return null;
  if (images.length === 1) return images[0];
  
  // Validate all
  const validated = await validateMultiple(images);
  
  // Return first passing image, or best failed one
  const pass = validated.results.find(r => r.passed);
  return pass?.url || images[0];
}

// Image metadata extractor
export async function getImageMetadata(imageUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height,
        aspectRatio: img.width / img.height,
        isSquare: img.width === img.height,
        isPortrait: img.height > img.width,
        isLandscape: img.width > img.height
      });
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

// Placeholder for actual image generation
async function generateImage(prompt, options = {}) {
  const { puter } = await import('@heyputer/puter.js');
  
  try {
    const response = await puter.ai.image(prompt, {
      model: 'dalle-3',
      quality: options.quality || 'high',
      size: '1024x1024',
      negative: options.negative
    });
    
    return {
      success: true,
      imageUrl: response.url
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}