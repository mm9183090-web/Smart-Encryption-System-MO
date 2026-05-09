import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Lock, Mail, ArrowRight, Github, Chrome, Terminal, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { 
  auth,
  signInWithPopup, 
  GoogleAuthProvider
} from '../../lib/mockAuth';

interface AuthViewProps {
  onLogin: (user: any) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Mock login for demo/local
      const mockUser = {
        uid: 'local-user-123',
        email: email,
        displayName: email.split('@')[0]
      };
      localStorage.setItem('smartcrypto_user', JSON.stringify(mockUser));
      setTimeout(() => {
        onLogin(mockUser);
        window.location.reload();
      }, 500);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed.');
      setLoading(false);
    }
  };

  const handleOAuth = async (providerType: 'google' | 'github') => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Social authentication failed.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#020617]">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full max-w-md z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-[var(--neon)] rounded flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-[#020617]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">SMART<span className="text-[var(--neon)]">CRYPTO</span></h1>
          <p className="metric-label mt-1">Neural Cybersecurity Platform</p>
        </div>

        <div className="glass-card p-8">
          <div className="flex gap-6 mb-8 border-b border-slate-800">
            <button 
              onClick={() => setIsLogin(true)}
              className={cn(
                "pb-4 text-xs font-bold tracking-widest transition-all relative",
                isLogin ? "text-[var(--neon)]" : "text-slate-500"
              )}
            >
              LOGIN
              {isLogin && <motion.div layoutId="auth-tab" className="absolute bottom-[-1.5px] left-0 w-full h-[3px] bg-[var(--neon)]" />}
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={cn(
                "pb-4 text-xs font-bold tracking-widest transition-all relative",
                !isLogin ? "text-[var(--neon)]" : "text-slate-500"
              )}
            >
              REGISTER
              {!isLogin && <motion.div layoutId="auth-tab" className="absolute bottom-[-1.5px] left-0 w-full h-[3px] bg-[var(--neon)]" />}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="metric-label mb-2 block">Identity Identifier</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="cyber-input"
                placeholder="agent_01@secure.net"
              />
            </div>

            <div>
              <label className="metric-label mb-2 block">Security Clearance</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="cyber-input"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="cyber-button w-full py-3 flex items-center justify-center gap-2"
            >
              {loading ? 'SYNCHRONIZING...' : (isLogin ? 'ESTABLISH LINK' : 'INITIALIZE AGENT')}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-[var(--border)]">
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => handleOAuth('github')}
                className="cyber-button-outline flex items-center justify-center gap-2"
              >
                <Github className="w-4 h-4" /> GITHUB
              </button>
              <button 
                onClick={() => handleOAuth('google')}
                className="cyber-button-outline flex items-center justify-center gap-2"
              >
                <Chrome className="w-4 h-4" /> GOOGLE
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthView;
