// Export/Import Service - Backup and restore data
import { loadUserData, saveUserData } from './puterService.js';

// Export all user data
export async function exportAllData() {
  const keys = ['brand', 'niche', 'instructions', 'analytics', 'skills', 'drafts', 'queue', 'chat-history'];
  const data = {};
  
  for (const key of keys) {
    try {
      const value = await loadUserData(key);
      if (value) {
        data[key] = value;
      }
    } catch (e) {
      console.log(`Export: ${key} not found`);
    }
  }
  
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    app: 'nexus-agent',
    data
  };
}

// Export to file
export async function exportToFile() {
  const data = await exportAllData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `nexus-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
  return true;
}

// Import from file
export async function importFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const json = e.target.result;
        const data = JSON.parse(json);
        
        // Validate
        if (!data.version || !data.data) {
          throw new Error('Invalid backup file');
        }
        
        // Import each key
        for (const [key, value] of Object.entries(data.data)) {
          await saveUserData(key, value);
        }
        
        resolve({ success: true, imported: Object.keys(data.data) });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

// Export settings only (lightweight)
export async function exportSettings() {
  const settings = {
    provider: await loadUserData('provider'),
    model: await loadUserData('model'),
    theme: localStorage.getItem('theme'),
    customProvider: await loadUserData('customProvider')
  };
  
  return {
    version: '1.0',
    type: 'settings',
    exportedAt: new Date().toISOString(),
    data: settings
  };
}

// Import settings
export async function importSettings(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const json = e.target.result;
        const settings = JSON.parse(json);
        
        if (settings.type !== 'settings') {
          throw new Error('Not a settings file');
        }
        
        const { data } = settings;
        
        if (data.provider) await saveUserData('provider', data.provider);
        if (data.model) await saveUserData('model', data.model);
        if (data.theme) localStorage.setItem('theme', data.theme);
        if (data.customProvider) await saveUserData('customProvider', data.customProvider);
        
        resolve({ success: true });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

// Export single item
export async function exportItem(key) {
  const data = await loadUserData(key);
  if (!data) return null;
  
  return {
    key,
    data,
    exportedAt: new Date().toISOString()
  };
}

// Import single item
export async function importItem(key, data) {
  await saveUserData(key, data);
  return true;
}

// Clear all data
export async function clearAllData() {
  const keys = ['brand', 'niche', 'instructions', 'analytics', 'skills', 'drafts', 'queue', 'chat-history'];
  
  for (const key of keys) {
    try {
      await saveUserData(key, null);
    } catch (e) {
      console.log(`Clear: ${key} failed`);
    }
  }
  
  return true;
}

// Get storage usage estimate
export async function getStorageUsage() {
  const keys = ['brand', 'niche', 'instructions', 'analytics', 'skills', 'drafts', 'queue', 'chat-history'];
  let totalSize = 0;
  
  for (const key of keys) {
    try {
      const data = await loadUserData(key);
      if (data) {
        totalSize += JSON.stringify(data).length;
      }
    } catch (e) {
      // Ignore
    }
  }
  
  return {
    used: totalSize,
    usedFormatted: formatBytes(totalSize),
    keysCount: keys.length
  };
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}