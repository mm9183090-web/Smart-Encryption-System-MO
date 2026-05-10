import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Database, MessageSquare, CheckCircle, ArrowRight, Zap } from 'lucide-react';

const SecurityOverviewView: React.FC = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Header */}
      <div className="glass-card p-8 border border-slate-800/80">
        <h1 className="text-4xl font-bold mb-2">SMARTCRYPTO CYBER DEFENSE PLATFORM</h1>
        <p className="text-slate-400 mb-1">AI-powered malware detection, encryption, and cybersecurity analysis system.</p>
        <p className="text-slate-500 text-sm mb-6">Developed for AI-Powered Cybersecurity Protection and Threat Analysis</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4 text-[var(--cyber-green)]" />
            <span className="text-[var(--cyber-green)]">CYBER DEFENSE ACTIVE</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4 text-[var(--cyber-green)]" />
            <span className="text-[var(--cyber-green)]">ClamAV Active</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4 text-[var(--cyber-green)]" />
            <span className="text-[var(--cyber-green)]">VirusTotal URL Scan Active</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4 text-[var(--cyber-green)]" />
            <span className="text-[var(--cyber-green)]">AI Assistant Online</span>
          </div>
        </div>
      </div>

      {/* Core System Modules */}
      <div>
        <h2 className="text-2xl font-bold mb-4 uppercase tracking-[0.35em] text-slate-300">Core System Modules</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="glass-card p-6 border border-slate-800/80">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-[var(--cyber-red)]/10 text-[var(--cyber-red)]">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Malware Detection</h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Real-time file malware scanning
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                ClamAV antivirus engine
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                URL reputation scanning
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                VirusTotal URL analysis
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Heuristic threat analysis
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 border border-slate-800/80">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-[var(--cyber-blue)]/10 text-[var(--cyber-blue)]">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">AI Assistant</h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                AI-powered cybersecurity assistant
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Threat interpretation
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Security recommendations
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Real-time analysis support
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 border border-slate-800/80">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-[var(--cyber-green)]/10 text-[var(--cyber-green)]">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Encryption Engine</h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                AES-256 encryption
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                RSA cryptography
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                AES-256 Secure Encryption
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Secure file protection
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 border border-slate-800/80">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-[var(--neon)]/10 text-[var(--neon)]">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Activity Monitoring</h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Real-time security logs
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Threat tracking
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Audit trail system
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0" />
                Report exporting
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Encryption Algorithms */}
      <div>
        <h2 className="text-2xl font-bold mb-4 uppercase tracking-[0.35em] text-slate-300">Encryption Algorithms</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="glass-card p-6 border border-slate-800/80">
            <h3 className="text-lg font-bold mb-3">Hybrid AES-256-GCM + RSA</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-green)] mt-1.5 flex-shrink-0" />
                Hybrid symmetric/asymmetric encryption
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-green)] mt-1.5 flex-shrink-0" />
                Strong confidentiality and integrity
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-green)] mt-1.5 flex-shrink-0" />
                Secure file protection
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 border border-slate-800/80">
            <h3 className="text-lg font-bold mb-3">AES-256 Secure Encryption</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-blue)] mt-1.5 flex-shrink-0" />
                High-speed symmetric encryption
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-blue)] mt-1.5 flex-shrink-0" />
                Secure file protection
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-blue)] mt-1.5 flex-shrink-0" />
                Optimized for large files
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 border border-slate-800/80">
            <h3 className="text-lg font-bold mb-3">Hybrid ChaCha20-Poly1305 + RSA</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                Lightweight modern encryption
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                Fast and secure stream encryption
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                Suitable for high-performance systems
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* System Workflow */}
      <div className="glass-card p-6 border border-slate-800/80">
        <h2 className="text-2xl font-bold mb-6 uppercase tracking-[0.35em] text-slate-300">System Workflow</h2>
        <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
          <div className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 whitespace-nowrap">Upload File / Submit URL</div>
          <ArrowRight className="w-5 h-5 text-slate-500" />
          <div className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 whitespace-nowrap">ClamAV File Scan / VirusTotal URL Scan</div>
          <ArrowRight className="w-5 h-5 text-slate-500" />
          <div className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 whitespace-nowrap">AI Threat Analysis</div>
          <ArrowRight className="w-5 h-5 text-slate-500" />
          <div className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 whitespace-nowrap">Threat Classification</div>
          <ArrowRight className="w-5 h-5 text-slate-500" />
          <div className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 whitespace-nowrap">Security Logging</div>
          <ArrowRight className="w-5 h-5 text-slate-500" />
          <div className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 whitespace-nowrap">Export Security Report</div>
        </div>
      </div>

      {/* Technologies Used */}
      <div className="glass-card p-6 border border-slate-800/80">
        <h2 className="text-lg font-bold mb-4 uppercase tracking-[0.35em] text-slate-300">Technologies Used</h2>
        <div className="flex flex-wrap gap-2">
          {['React', 'TypeScript', 'Express.js', 'Node.js', 'ClamAV', 'VirusTotal', 'AI Assistant', 'Vite'].map((tech) => (
            <span key={tech} className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-300">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Key Features */}
      <div className="glass-card p-6 border border-slate-800/80">
        <h2 className="text-lg font-bold mb-4 uppercase tracking-[0.35em] text-slate-300">Key Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            'Real-time malware scanning',
            'AI-powered threat analysis',
            'URL reputation analysis',
            'Secure encryption system',
            'Password security analysis',
            'Security activity logging',
            'Threat monitoring dashboard',
            'Security report exporting'
          ].map((feature) => (
            <div key={feature} className="flex items-start gap-2 text-sm text-slate-300">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--cyber-green)] mt-1.5 flex-shrink-0" />
              {feature}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-slate-500 pb-4">
        <p>Developed for Cybersecurity Graduation Project</p>
      </div>
    </motion.div>
  );
};

export default SecurityOverviewView;
