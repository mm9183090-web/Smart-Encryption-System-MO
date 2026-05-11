import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Database, Search, Filter, Download, Shield, Zap, FileText } from 'lucide-react';
import { subscribeToActivities } from '../../services/activityService';
import { formatDate, cn } from '../../lib/utils';

const LogsView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [eventType, setEventType] = useState('all');

  const downloadReport = (log: any) => {
    const reportContent = `
SMARTCRYPTO SECURITY REPORT

Timestamp:
${formatDate(log.time)}

Type:
${log.type}

Description:
${log.description}

Status:
${log.status}

Trace ID:
${log.id?.slice(0, 8) || 'N/A'}

System:
SmartCrypto Cyber Defense Platform
`;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = `security-report-${log.id?.slice(0, 8) || 'log'}.txt`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const unsub = subscribeToActivities((data) => {
      setLogs(data);
    });

    return () => unsub();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.description.toLowerCase().includes(filter.toLowerCase()) ||
      log.type.toLowerCase().includes(filter.toLowerCase());
    const matchesEvent =
      eventType === 'all' || log.type.toLowerCase() === eventType;
    return matchesSearch && matchesEvent;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold neon-text">Activity Ledger</h1>
          <p className="text-slate-400 font-mono text-sm tracking-tight text-slate-500">
            Full immutable audit trail of system operations.
          </p>
        </div>

        <div className="flex items-center gap-2" />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />

            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter by description or type..."
              className="cyber-input py-2 pl-10 bg-black/40"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />

            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-slate-400 focus:ring-0 cursor-pointer"
            >
              <option value="all">ALL EVENTS</option>
              <option value="scan">SCANS</option>
              <option value="threat">THREATS</option>
              <option value="auth">AUTH</option>
              <option value="encryption">ENCRYPTION</option>
              <option value="decryption">DECRYPTION</option>
              <option value="ai">AI ASSISTANT</option>
              <option value="url scan">URL SCANS</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-500 bg-slate-900/20">
                <th className="px-6 py-4 font-bold">Timestamp</th>
                <th className="px-6 py-4 font-bold">Type</th>
                <th className="px-6 py-4 font-bold">Description</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Trace ID</th>
                <th className="px-6 py-4 font-bold">Report</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/50">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 text-xs font-mono text-slate-400 whitespace-nowrap">
                    {formatDate(log.time)}
                  </td>

                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300">
                      {log.type.toUpperCase()}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-300">
                    {log.description}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-1.5 h-1.5 rounded-full shadow-[0_0_5px_currentColor]",
                          log.status === 'secure'
                            ? "text-[var(--cyber-green)] bg-[var(--cyber-green)]"
                            : log.status === 'blocked'
                              ? "text-[var(--cyber-red)] bg-[var(--cyber-red)]"
                              : "text-yellow-500 bg-yellow-500"
                        )}
                      />

                      <span
                        className={cn(
                          "text-[10px] font-bold uppercase",
                          log.status === 'secure'
                            ? "text-[var(--cyber-green)]"
                            : log.status === 'blocked'
                              ? "text-[var(--cyber-red)]"
                              : "text-yellow-500"
                        )}
                      >
                        {log.status}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-[10px] font-mono text-slate-600 group-hover:text-slate-400 transition-colors">
                    {log.id?.slice(0, 8) || 'N/A'}
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={() => downloadReport(log)}
                      className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-400 hover:text-cyan-400 transition-all"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredLogs.length === 0 && (
            <div className="p-20 flex flex-col items-center justify-center text-slate-600 gap-4">
              <Database className="w-12 h-12 opacity-20" />
              <p className="text-sm font-mono uppercase tracking-widest">
                No matching logs found in sector.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <LogStatCard label="Total Ops" value={logs.length} icon={Database} />
        <LogStatCard label="Integrity" value="Verified" icon={Shield} color="text-[var(--cyber-green)]" />
        <LogStatCard label="Latency" value="12ms" icon={Zap} />
      </div>
    </motion.div>
  );
};

const LogStatCard = ({ label, value, color = "text-[var(--neon)]" }: any) => (
  <div className="glass-card p-4">
    <div className="metric-label mb-1">{label}</div>
    <div className={cn("metric-value", color)}>{value}</div>
  </div>
);

export default LogsView;