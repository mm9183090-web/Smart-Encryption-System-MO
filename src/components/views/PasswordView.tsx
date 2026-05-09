import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Key, ShieldAlert, CheckCircle, HelpCircle, Eye, EyeOff, RefreshCcw, Sparkles } from 'lucide-react';
import { analyzePassword, generateSecurePassword } from '../../lib/crypto/password';
import { cn } from '../../lib/utils';
import { logActivity } from '../../services/activityService';

const PasswordView: React.FC = () => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const analysis = analyzePassword(password);

  useEffect(() => {
    if (!password) return;
    const timer = setTimeout(() => {
      logActivity('scan', `Password security scan: ${getScoreText(analysis.score)}`, analysis.score < 2 ? 'warning' : 'secure');
    }, 2000);
    return () => clearTimeout(timer);
  }, [password, analysis.score]);
  
  const getScoreColor = (score: number) => {
    switch (score) {
      case 0: return 'bg-red-500';
      case 1: return 'bg-orange-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-blue-500';
      case 4: return 'bg-[var(--cyber-green)]';
      default: return 'bg-slate-700';
    }
  };

  const getScoreText = (score: number) => {
    switch (score) {
      case 0: return 'DANGEROUSLY WEAK';
      case 1: return 'WEAK';
      case 2: return 'MODERATE';
      case 3: return 'STRONG';
      case 4: return 'SECURITY COMPLIANT';
      default: return 'ENTER PASSWORD';
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold neon-text">Neural Password Analysis</h1>
          <p className="text-slate-400">Advanced entropy evaluation and crack-time prediction.</p>
        </div>
        <button 
          onClick={() => setPassword('')}
          className={cn(
            "text-[10px] font-black uppercase tracking-widest transition-all px-4 py-2 rounded-xl flex items-center gap-2",
            password 
              ? "text-red-500/80 hover:text-red-400 border border-red-900/30 bg-red-950/5 hover:bg-red-950/20 active:scale-95" 
              : "text-slate-600 border border-slate-800 bg-transparent opacity-50 cursor-not-allowed"
          )}
          disabled={!password}
        >
          <RefreshCcw className="w-3 h-3" /> Clear Analysis
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <label className="metric-label mb-2 block">Test Password Integrity</label>
            <div className="relative mb-6">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Analyze your sequence..."
                className="cyber-input py-4 text-lg font-mono"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-2 text-slate-500 hover:text-[var(--cyber-blue)]"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                <button 
                  onClick={() => setPassword(generateSecurePassword())}
                  className="p-2 text-slate-500 hover:text-[var(--cyber-blue)]"
                >
                  <RefreshCcw className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className={cn("text-sm font-bold tracking-widest", getScoreColor(analysis.score).replace('bg-', 'text-'))}>
                  {getScoreText(analysis.score)}
                </span>
                <span className="text-xs text-slate-500 font-mono">ENTROPY SCORE: {analysis.score}/4</span>
              </div>
              <div className="flex gap-1 h-2">
                {[0, 1, 2, 3].map((i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "flex-1 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(0,0,0,0.5)]",
                      password ? (analysis.score >= i + 1 ? getScoreColor(analysis.score) : "bg-slate-800") : "bg-slate-800"
                    )} 
                  />
                ))}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {password && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <StatBox label="Online No Limit" value={analysis.crackTimesDisplay.onlineNoLimit} />
                <StatBox label="Online Throttled" value={analysis.crackTimesDisplay.onlineThrottled} />
                <StatBox label="Offline Slow Hash" value={analysis.crackTimesDisplay.offlineSlowHashing} />
                <StatBox label="Offline Fast Hash" value={analysis.crackTimesDisplay.offlineFastHashing} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 border-[var(--cyber-blue)]/20 shadow-[0_0_20px_var(--cyber-blue-glow)]">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--cyber-blue)]" />
              AI Feedback
            </h3>
            <div className="space-y-4">
              {analysis.feedback.warning ? (
                <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-lg">
                  <div className="flex items-center gap-2 text-red-400 text-xs font-bold mb-1">
                    <ShieldAlert className="w-3 h-3" /> SECURITY ALERT
                  </div>
                  <p className="text-xs text-red-200/70">{analysis.feedback.warning}</p>
                </div>
              ) : (
                <div className="p-3 bg-[var(--cyber-green)]/10 border border-[var(--cyber-green)]/20 rounded-lg">
                  <div className="flex items-center gap-2 text-[var(--cyber-green)] text-xs font-bold mb-1">
                    <CheckCircle className="w-3 h-3" /> NO FLAWS DETECTED
                  </div>
                  <p className="text-xs text-slate-400">Pattern analysis looks solid.</p>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Neural Suggestions:</p>
                {analysis.feedback.suggestions.length > 0 ? (
                  analysis.feedback.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <div className="w-1 h-1 rounded-full bg-[var(--cyber-blue)] mt-1.5 shrink-0" />
                      {s}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">No further actions required.</p>
                )}
              </div>
            </div>
          </div>

          <div className="glass-card p-6 bg-slate-900/20">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" /> Hardening Tips
            </h4>
            <ul className="text-xs space-y-3 text-slate-400">
              <li>• Use a minimum of 16 characters</li>
              <li>• Avoid common dictionary words</li>
              <li>• Mix uppercase, numbers, and symbols</li>
              <li>• Favor meaningless passphrases</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const StatBox = ({ label, value }: { label: string, value: string }) => (
  <div className="glass-card p-4">
    <div className="metric-label mb-1">{label}</div>
    <div className="text-sm font-mono text-white tracking-widest">{value}</div>
  </div>
);

export default PasswordView;
