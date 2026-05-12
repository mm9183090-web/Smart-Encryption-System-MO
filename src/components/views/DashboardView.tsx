import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Key, Activity, Zap } from 'lucide-react';
import { formatDate, cn } from '../../lib/utils';

interface DashboardViewProps {
  user: any;
  stats: {
    encryptedFiles: number;
    passwordsScanned: number;
    threatsBlocked: number;
    lastActivity: string;
  };
  activities: any[];
}

const getIntegrityStatus = (score: number) => {
  if (score > 75) return { label: 'SECURE', color: 'text-[var(--cyber-green)]', glow: 'rgba(34,197,94,0.2)' };
  if (score > 40) return { label: 'WARNING', color: 'text-yellow-300', glow: 'rgba(251,191,36,0.2)' };
  return { label: 'CRITICAL', color: 'text-[var(--cyber-red)]', glow: 'rgba(248,113,113,0.2)' };
};

const IntegrityMeter: React.FC<{ score: number }> = ({ score }) => {
  const normalizedScore = Math.max(0, Math.min(100, score));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - normalizedScore / 100);
  const details = getIntegrityStatus(normalizedScore);
  const ringColor = normalizedScore > 75
    ? 'rgb(34 197 94)'
    : normalizedScore > 40
      ? 'rgb(251 191 36)'
      : 'rgb(248 113 113)';

  return (
    <div className="flex items-center gap-4">
      <motion.div
        className="relative rounded-3xl bg-slate-950/70 border border-slate-800 p-4 shadow-[0_0_30px_rgba(15,23,42,0.45)]"
        style={{ boxShadow: `0 0 30px ${details.glow}` }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <svg width="110" height="110" viewBox="0 0 110 110" className="block">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.12)"
            strokeWidth="10"
          />
          <motion.circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
          />
        </svg>
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center text-center"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <span className="text-3xl font-black text-white tracking-tight">{normalizedScore.toFixed(0)}%</span>
          <span className={"text-[10px] uppercase tracking-[0.35em] mt-1 " + details.color}>{details.label}</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

const DashboardView: React.FC<DashboardViewProps> = ({ user, stats, activities }) => {
  const safeStats = stats ?? {
    encryptedFiles: 0,
    passwordsScanned: 0,
    threatsBlocked: 0,
    lastActivity: 'N/A',
  };
  const safeActivities = Array.isArray(activities) ? activities : [];

  // Calculate dynamic values from activities
  const scanCount = safeActivities.filter(activity => activity?.type === 'scan').length;
  const threatCount = safeActivities.filter(activity =>
    activity?.status === 'blocked' ||
    activity?.status === 'warning' ||
    activity?.type === 'threat'
  ).length;

  // Find the most recent scan or threat log to determine current security posture
  const latestScanLog = safeActivities.find(activity =>
    activity?.type === 'scan' || activity?.type === 'threat'
  );

  let securityPosture = 'SAFE';
  let postureColor = 'text-[var(--cyber-green)]';
  let threatBarColor = 'bg-[var(--cyber-green)]';
  let threatText = 'System operating normally. No active malware threats detected.';

  // Determine posture based on latest scan/threat log status
  if (latestScanLog) {
    if (latestScanLog.status === 'blocked' || latestScanLog.type === 'threat') {
      securityPosture = 'THREAT DETECTED';
      postureColor = 'text-[var(--cyber-red)]';
      threatBarColor = 'bg-[var(--cyber-red)]';
      threatText = 'Threat activity detected. Immediate review recommended.';
    } else if (latestScanLog.status === 'warning') {
      securityPosture = 'SUSPICIOUS';
      postureColor = 'text-yellow-400';
      threatBarColor = 'bg-yellow-500';
      threatText = 'Suspicious activity detected. Review recent security logs.';
    }
    // else status === 'secure' or other, keep SAFE
  }

  const secureCount = safeActivities.filter(activity => activity?.status === 'secure').length;
  const totalLogs = safeActivities.length;

  // Calculate System Integrity starting from 100% and adjusting based on scan results
  let systemIntegrity = 100;
  const scanLogs = safeActivities.filter(activity => activity?.type === 'scan' || activity?.type === 'threat');
  for (const log of scanLogs) {
    if (log.status === 'blocked' || log.type === 'threat') {
      systemIntegrity -= 10;
    } else if (log.status === 'warning') {
      systemIntegrity -= 5;
    } else if (log.status === 'failed') {
      systemIntegrity -= 3;
    } else if (log.status === 'secure') {
      systemIntegrity += 2;
    }
  }
  // Clamp between 0 and 100
  systemIntegrity = Math.max(0, Math.min(100, systemIntegrity));
  const systemIntegrityStr = systemIntegrity.toFixed(1);

  const cards = [
    { label: 'Encrypted Files', value: safeStats.encryptedFiles ?? 0, icon: Lock, color: 'text-[var(--cyber-blue)]' },
    { label: 'Malware Scans', value: scanCount ?? 0, icon: Key, color: 'text-[var(--cyber-green)]' },
    { label: 'Threats Detected', value: threatCount ?? 0, icon: Shield, color: 'text-[var(--cyber-red)]' },
    { label: 'System Integrity', value: typeof systemIntegrity === 'number' ? systemIntegrity : 0, icon: Activity, color: 'text-yellow-400' },
  ];

  const lastVerified = safeStats.lastActivity && safeStats.lastActivity !== 'N/A'
    ? safeStats.lastActivity
    : formatDate(Date.now());
  const lastVerifiedSuffix = lastVerified.includes(',') ? lastVerified.split(',')[1].trim() : lastVerified;

  // Fallback activities for UI demo if empty
  const displayActivities = safeActivities.length > 0 ? safeActivities : [
    { type: 'auth', description: 'Initializing system protocols...', time: Date.now(), status: 'secure' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <div className="glass-card p-5 border border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Security Posture</div>
            <div className="flex items-center gap-3">
              <Shield className={cn("w-5 h-5", postureColor)} />
              <div>
                <div className={cn("text-2xl font-bold", postureColor)}>{securityPosture}</div>
                <div className="text-sm text-slate-400">Perimeter integrity verified.</div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Last Verified</div>
            <div className="text-sm text-slate-300">{lastVerified}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          card.label === 'System Integrity' ? (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-4"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <div className="metric-label">{card.label}</div>
                      <div className="text-xs uppercase tracking-[0.35em] text-slate-500 mt-1">Platform health overview</div>
                    </div>
                    <card.icon className={cn('w-5 h-5', card.color)} />
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-slate-400">
                      The integrity meter reflects current security health across scan and threat telemetry.
                    </div>
                  </div>
                </div>
                <IntegrityMeter score={typeof card.value === 'number' ? card.value : 0} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="metric-label">{card.label}</div>
                <card.icon className={cn('w-5 h-5', card.color)} />
              </div>
              <div className="metric-value">{card.value}</div>
              <div className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                <Activity className="w-3 h-3" /> System verified at {lastVerifiedSuffix}
              </div>
            </motion.div>
          )
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="glass-card flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[var(--border)] flex justify-between items-center bg-slate-900/40">
              <h3 className="text-sm font-semibold">Security Operations Logs</h3>
              <span className="text-[10px] text-[var(--neon)] px-2 py-1 bg-[rgba(0,242,255,0.1)] rounded font-bold uppercase tracking-widest">REAL-TIME MONITORING</span>
            </div>
            
            <div className="p-4 space-y-3 overflow-y-auto max-h-[400px] scrollbar-hide">
              {displayActivities.map((activity, i) => (
                <div key={i} className="flex items-start gap-3 border-b border-slate-800 pb-3 last:border-0 group">
                  <div className={cn(
                    "w-1 h-10 rounded shrink-0 transition-transform group-hover:scale-x-150",
                    activity.status === 'secure' ? "bg-[var(--cyber-green)]" : (activity.status === 'blocked' ? "bg-[var(--cyber-red)]" : "bg-yellow-500")
                  )} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs font-mono text-slate-300 uppercase tracking-tighter">{activity.type}</p>
                      <span className={cn(
                        "text-[10px] uppercase tracking-[0.35em] font-bold",
                        activity.status === 'secure' ? "text-[var(--cyber-green)]" : (activity.status === 'blocked' ? "text-[var(--cyber-red)]" : "text-yellow-400")
                      )}>
                        {activity.status?.toUpperCase() || 'UNKNOWN'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">{activity.description}</p>
                  </div>
                  <div className="text-[10px] text-slate-600 font-mono pt-1">
                    {formatDate(activity.time)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-card p-4 flex flex-col flex-1">
            <h3 className="text-sm font-semibold mb-3">Security Infrastructure</h3>
            <div className="space-y-3">
              <ProtectionItem label="AES-256 Encryption" active={true} desc="Real-time encryption module" />
              <ProtectionItem label="ClamAV Antivirus Engine" active={true} desc="Real-time malware detection active" />
              <ProtectionItem label="VirusTotal URL Scanner" active={true} desc="Real-time URL reputation analysis active" />
              <ProtectionItem label="Endpoint Shield" active={true} desc="Local host protection" />
            </div>

            <div className="mt-8 pt-4 border-t border-[var(--border)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Threat Posture</span>
                <span className={cn("text-xs font-bold", postureColor)}>{securityPosture}</span>
              </div>
              <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className={cn("absolute top-0 left-0 h-full w-full", threatBarColor)} />
              </div>
              <p className="text-[10px] text-slate-600 mt-2 font-mono">{threatText}</p>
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

export default DashboardView;
