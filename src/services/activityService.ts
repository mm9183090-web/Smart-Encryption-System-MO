// Local implementation using localStorage instead of Firebase
const ACTIVITIES_KEY = 'smartcrypto_activities';
const STATS_KEY = 'smartcrypto_stats';

const getCurrentUserKey = (baseKey: string) => {
  const user = JSON.parse(localStorage.getItem('smartcrypto_user') || 'null');
  const identifier = user?.email || user?.uid || 'guest';
  return `${baseKey}_${identifier}`;
};

const getLocalActivities = () => {
  const stored = localStorage.getItem(getCurrentUserKey(ACTIVITIES_KEY));
  return stored ? JSON.parse(stored) : [];
};

const getLocalStats = () => {
  const stored = localStorage.getItem(getCurrentUserKey(STATS_KEY));
  return stored ? JSON.parse(stored) : {
    encryptedFiles: 0,
    passwordsScanned: 0,
    threatsBlocked: 0
  };
};

export const logActivity = async (
  type: 'encryption' | 'decryption' | 'scan' | 'threat' | 'auth',
  description: string,
  status: 'secure' | 'blocked' | 'warning'
) => {
  const activities = getLocalActivities();
  const newActivity = {
    id: Math.random().toString(36).substring(7),
    type,
    description,
    status,
    timestamp: Date.now(),
    time: Date.now()
  };
  
  activities.unshift(newActivity);
  localStorage.setItem(getCurrentUserKey(ACTIVITIES_KEY), JSON.stringify(activities.slice(0, 50)));

  // Update stats
  const stats = getLocalStats();
  if (type === 'encryption' || type === 'decryption') {
    stats.encryptedFiles = (stats.encryptedFiles || 0) + 1;
  } else if (type === 'scan') {
    stats.passwordsScanned = (stats.passwordsScanned || 0) + 1;
  } else if (type === 'threat') {
    stats.threatsBlocked = (stats.threatsBlocked || 0) + 1;
  }
  localStorage.setItem(getCurrentUserKey(STATS_KEY), JSON.stringify(stats));

  // Trigger callbacks
  triggerListeners();
};

const activityListeners: Set<(data: any[]) => void> = new Set();
const statsListeners: Set<(data: any) => void> = new Set();

const triggerListeners = () => {
  const activities = getLocalActivities();
  const stats = getLocalStats();
  activityListeners.forEach(cb => cb(activities));
  statsListeners.forEach(cb => cb(stats));
};

export const subscribeToActivities = (callback: (activities: any[]) => void) => {
  activityListeners.add(callback);
  // Initial call
  callback(getLocalActivities());
  return () => {
    activityListeners.delete(callback);
  };
};

export const subscribeToStats = (callback: (stats: any) => void) => {
  statsListeners.add(callback);
  // Initial call
  callback(getLocalStats());
  return () => {
    statsListeners.delete(callback);
  };
};
