// Mock auth service for local development without Firebase
export const auth = {
  currentUser: JSON.parse(localStorage.getItem('smartcrypto_user') || 'null')
};

export const onAuthStateChanged = (authObj: any, callback: (user: any) => void) => {
  const user = JSON.parse(localStorage.getItem('smartcrypto_user') || 'null');
  setTimeout(() => {
    callback(user);
  }, 100);
  
  return () => {}; // Unsubscribe
};

export const signOut = async (authObj: any) => {
  localStorage.removeItem('smartcrypto_user');
  window.location.reload();
};

export const signInWithPopup = async (authObj: any, provider: any) => {
  // Mock login
  const mockUser = {
    uid: 'local-user-123',
    email: 'admin@local.com',
    displayName: 'Local Admin'
  };
  localStorage.setItem('smartcrypto_user', JSON.stringify(mockUser));
  window.location.reload();
  return { user: mockUser };
};

export const GoogleAuthProvider = class {};
