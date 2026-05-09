import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Key, Activity, Clock, FileText, Zap } from 'lucide-react';
import { formatDate } from '../../lib/utils';

interface DashboardViewProps {
  user: any;
  stats: {
    encryptedFiles: number;
    passwordsScanned: number;
    threatsBlocked: number;
  };
  activities: any[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ user, stats, activities }) => {
  const cards = [
    { label: 'Files Encrypted', value: stats.encryptedFiles, icon: Lock, color: 'text-[var(--cyber-blue)]' },
    { label: 'Security Scans', value: stats.passwordsScanned, icon: Key, color: 'text-[var(--cyber-green)]' },
    { label: 'Threats Blocked', value: stats.threatsBlocked, icon: Shield, color: 'text-[var(--cyber-red)]' },
    { label: 'Uptime', value: '99.9%', icon: Activity, color: 'text-yellow-400' },
  ];

  // Fallback activities for UI demo if empty
  const displayActivities = activities.length > 0 ? activities : [
    { type: 'auth', description: 'Initializing system protocols...', time: Date.now(), status: 'secure' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-4"
          >
            <div className="metric-label mb-1">{card.label}</div>
            <div className="metric-value">{card.value}</div>
            <div className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
              <Activity className="w-3 h-3" /> System verified at {formatDate(Date.now()).split(',')[1]}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="glass-card flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[var(--border)] flex justify-between items-center bg-slate-900/40">
              <h3 className="text-sm font-semibold">Security Activity Ledger</h3>
              <span className="text-[10px] text-[var(--neon)] px-2 py-1 bg-[rgba(0,242,255,0.1)] rounded font-bold uppercase tracking-widest">Live Sync</span>
            </div>
            
            <div className="p-4 space-y-3 overflow-y-auto max-h-[400px] scrollbar-hide">
              {displayActivities.map((activity, i) => (
                <div key={i} className="flex items-start gap-3 border-b border-slate-800 pb-3 last:border-0 group">
                  <div className={cn(
                    "w-1 h-10 rounded shrink-0 transition-transform group-hover:scale-x-150",
                    activity.status === 'secure' ? "bg-[var(--cyber-green)]" : (activity.status === 'blocked' ? "bg-[var(--cyber-red)]" : "bg-yellow-500")
                  )} />
                  <div className="flex-1">
                    <p className="text-xs font-mono text-slate-300 uppercase tracking-tighter">{activity.type}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{activity.description}</p>
                  </div>
                  <div className="text-[10px] text-slate-600 font-mono pt-1">
                    {formatDate(activity.time).split(',')[1]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-card p-4 flex flex-col flex-1">
            <h3 className="text-sm font-semibold mb-3">System Persistence</h3>
            <div className="space-y-3">
              <ProtectionItem label="AES-256 Protocol" active={true} desc="Hardware accelerated" />
              <ProtectionItem label="Cloud Persistence" active={true} desc="Firebase Realtime Sync" />
              <ProtectionItem label="Neural Analysis" active={true} desc="Gemini Reasoning Enabled" />
            </div>

            <div className="mt-8 pt-4 border-t border-[var(--border)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Threat Level</span>
                <span className="text-xs font-bold text-[var(--cyber-green)]">SAFE</span>
              </div>
              <div className="relative w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="absolute top-0 left-0 h-full bg-[var(--cyber-green)] w-1/4 translate-x-0" />
              </div>
              <p className="text-[10px] text-slate-600 mt-2 font-mono">No active intrusions detected in local perimeter.</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProtectionItem = ({ label, active, desc }: { label: string, active: boolean, desc: string }) => (
  <div className="flex items-start gap-3">
    <div className={cn(
      "p-1.5 rounded-full mt-0.5",
      active ? "bg-[var(--cyber-green)]/10 text-[var(--cyber-green)]" : "bg-slate-800 text-slate-500"
    )}>
      <Zap className="w-3.5 h-3.5" />
    </div>
    <div>
      <div className="text-sm font-medium flex items-center gap-2">
        {label}
        {active && <span className="w-1 h-1 bg-[var(--cyber-green)] rounded-full animate-pulse" />}
      </div>
      <div className="text-xs text-slate-500">{desc}</div>
    </div>
  </div>
);

import { cn } from '../../lib/utils';
export default DashboardView;
