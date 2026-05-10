import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar, { ViewType } from './components/layout/Sidebar';
import DashboardView from './components/views/DashboardView';
import EncryptionView from './components/views/EncryptionView';
import PasswordView from './components/views/PasswordView';
import MalwareView from './components/views/MalwareView';
import ChatbotView from './components/views/ChatbotView';
import AuthView from './components/views/AuthView';
import LogsView from './components/views/LogsView';
import SecurityOverviewView from './components/views/SecurityOverviewView';
import { Shield, ChevronRight } from 'lucide-react';
import { cn } from './lib/utils';
import { auth, onAuthStateChanged, signOut } from './lib/mockAuth';
import { subscribeToActivities, subscribeToStats, logActivity } from './services/activityService';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    encryptedFiles: 0,
    passwordsScanned: 0,
    threatsBlocked: 0,
    lastActivity: 'N/A'
  });
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Agent'
        });
        
        // Log login activity
        logActivity('auth', 'Synchronized neural uplink established', 'secure');
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubActivities = subscribeToActivities((data) => {
      setActivities(data);
    });

    const unsubStats = subscribeToStats((data) => {
      setStats(prev => ({ ...prev, ...data }));
    });

    return () => {
      unsubActivities();
      unsubStats();
    };
  }, [user]);

  const handleLogin = (userData: any) => {
    // onAuthStateChanged will handle the UI update
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const headerTitle = activeView === 'dashboard'
    ? 'Cybersecurity Command Center'
    : activeView === 'securityOverview'
      ? 'Security Overview'
      : `System Overview / ${activeView} Dashboard`;

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--cyber-black)] flex flex-col items-center justify-center p-4">
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative mb-6"
        >
          <div className="w-20 h-20 bg-[var(--cyber-blue)]/5 border border-[var(--cyber-blue)]/20 rounded-2xl flex items-center justify-center shadow-[0_0_30px_var(--cyber-blue-glow)]">
            <Shield className="w-10 h-10 text-[var(--cyber-blue)]" />
          </div>
          <div className="absolute inset-[-10px] border border-[var(--cyber-blue)]/20 rounded-full animate-ping" />
        </motion.div>
        <h2 className="text-sm font-mono text-[var(--cyber-blue)] uppercase tracking-[0.4em] animate-pulse">Initialising Security Core...</h2>
      </div>
    );
  }

  if (!user) {
    return <AuthView onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[var(--cyber-black)] text-slate-200 overflow-hidden">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        onLogout={handleLogout} 
      />

      <main className="flex-1 overflow-y-auto relative">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-[var(--cyber-blue)]/5 blur-[120px] pointer-events-none" />
        
        <header className="h-16 border-b border-[var(--border)] flex items-center justify-between px-8 bg-[#010409]">
          <div>
            <h1 className="text-sm font-medium text-slate-400">
              {headerTitle}
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[10px] font-bold font-mono text-[var(--cyber-green)]">
              <span className="status-dot bg-[var(--cyber-green)]"></span> CYBER DEFENSE ACTIVE
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold ring-1 ring-[var(--border)] overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-[var(--neon)] to-blue-600 opacity-20 flex items-center justify-center">
                {user.name?.[0]?.toUpperCase() || 'A'}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {activeView === 'dashboard' && <DashboardView user={user} stats={stats} activities={activities} />}
              {activeView === 'securityOverview' && <SecurityOverviewView />}
              {activeView === 'encryption' && <EncryptionView />}
              {activeView === 'passwords' && <PasswordView />}
              {activeView === 'malware' && <MalwareView />}
              {activeView === 'chatbot' && <ChatbotView />}
              {activeView === 'logs' && <LogsView />}
              {activeView === 'settings' && (
                <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl mb-6">
                    <Shield className="w-12 h-12 text-slate-700" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2 uppercase tracking-tighter italic">Module Restricted</h2>
                  <p className="text-slate-500 max-w-sm">This security layer is currently undergoing maintenance or requires elevated permissions.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Scan Indicator */}
        <div className="fixed bottom-6 right-6 z-50">
          <div className="glass-card flex items-center gap-3 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-[var(--cyber-blue)] shadow-[0_0_20px_rgba(0,0,0,0.5)] border-[var(--cyber-blue)]/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--cyber-blue)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--cyber-blue)]"></span>
            </span>
            REAL-TIME CYBER DEFENSE: ACTIVE
          </div>
        </div>
      </main>
    </div>
  );
}
