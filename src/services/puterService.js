// Puter.js Service - Primary backend layer
import { puter } from '@heyputer/puter.js';

let isInitialized = false;

export async function initPuter() {
  if (isInitialized) return true;
  
  try {
    // Check if we have an auth token stored
    const storedToken = localStorage.getItem('puter_auth_token');
    if (storedToken) {
      await puter.restoreAuth(storedToken);
    } else {
      // Try to get the guest token from URL or prompt
      // User-pays model: auth happens via Puter hosted UI
      await puter.init();
    }
    
    // Store auth for persistence
    const token = await puter.getAuthToken();
    if (token) {
      localStorage.setItem('puter_auth_token', token);
    }
    
    isInitialized = true;
    return true;
  } catch (error) {
    console.error('Puter init failed:', error);
    return false;
  }
}

export function isPuterReady() {
  return isInitialized;
}

export async function loginWithPuter() {
  // Opens Puter's auth UI
  await puter.init();
  const token = await puter.getAuthToken();
  if (token) {
    localStorage.setItem('puter_auth_token', token);
    isInitialized = true;
    return true;
  }
  return false;
}

export function logoutFromPuter() {
  localStorage.removeItem('puter_auth_token');
  isInitialized = false;
}

// Storage operations
export async function saveUserData(key, data) {
  try {
    const json = JSON.stringify(data);
    await puter.fs.mkdir('/user-data', { directories: true, createAll: true });
    await puter.fs.write(`/user-data/${key}.json`, json);
    return true;
  } catch (error) {
    console.error('Save failed:', error);
    // Fallback to localStorage
    localStorage.setItem(key, JSON.stringify(data));
    return false;
  }
}

export async function loadUserData(key) {
  try {
    const data = await puter.fs.read(`/user-data/${key}.json`);
    return JSON.parse(data);
  } catch (error) {
    // Fallback to localStorage
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  }
}

export async function saveFile(path, content) {
  try {
    await puter.fs.write(path, content);
    return true;
  } catch (error) {
    console.error('File save failed:', error);
    return false;
  }
}

export async function readFile(path) {
  try {
    return await puter.fs.read(path);
  } catch (error) {
    console.error('File read failed:', error);
    return null;
  }
}

export async function listFiles(dir) {
  try {
    return await puter.fs.list(dir);
  } catch (error) {
    return [];
  }
}