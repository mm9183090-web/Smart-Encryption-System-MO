import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Unlock, Key, RefreshCcw, Copy, Check, Download, FileText, Hash, Sparkles } from 'lucide-react';
import { AESCrypto } from '../../lib/crypto/aes';
import { RSACrypto } from '../../lib/crypto/rsa';
import { Hashing } from '../../lib/crypto/hashing';
import { cn } from '../../lib/utils';
import { logActivity } from '../../services/activityService';
import SmartEncryptionPanel from '../encryption/SmartEncryptionPanel';

const EncryptionView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'smart' | 'aes' | 'rsa' | 'hashing'>('smart');
  
  const handleGlobalClear = () => {
    // This is a bit tricky since inputs are local to panels
    // But we can trigger a refresh via key change on active component if needed
    // However, usually "clear" means the active panel
    // For now, let's just refresh the whole view or broadcast a clear event
    window.dispatchEvent(new CustomEvent('clear-crypto-panels'));
    logActivity('info' as any, 'Cleared cryptographic workspaces', 'secure');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
        <div className="flex items-center gap-4 flex-1">
          <h1 className="text-3xl font-bold neon-text whitespace-nowrap">Cryptographic Core</h1>
          <div className="h-px w-full bg-gradient-to-r from-slate-800 to-transparent" />
        </div>
        <button 
          onClick={handleGlobalClear}
          className="text-[10px] font-black uppercase tracking-widest text-red-500/80 hover:text-red-400 transition-all flex items-center gap-2 border border-red-900/30 px-4 py-2 rounded-xl bg-red-950/5 hover:bg-red-950/20 active:scale-95"
        >
          <RefreshCcw className="w-3 h-3" /> Reset Workspaces
        </button>
      </div>

      <div className="flex gap-4 border-b border-[var(--border)] mb-6 scrollbar-hide overflow-x-auto">
        {(['smart', 'aes', 'rsa', 'hashing'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "pb-4 text-xs font-bold tracking-widest transition-all relative flex items-center gap-2 px-2",
              activeTab === tab 
                ? "text-[var(--neon)]" 
                : "text-slate-500 hover:text-slate-300"
            )}
          >
            {tab === 'smart' && <Sparkles className="w-3 h-3" />}
            {tab === 'smart' ? 'SMART ADAPTIVE' : tab.toUpperCase()}
            {activeTab === tab && <motion.div layoutId="enc-tab" className="absolute bottom-[-1.5px] left-0 w-full h-[3px] bg-[var(--neon)]" />}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {activeTab === 'smart' && <SmartEncryptionPanel />}
        {activeTab === 'aes' && <AESPanel />}
        {activeTab === 'rsa' && <RSAPanel />}
        {activeTab === 'hashing' && <HashingPanel />}
      </div>
    </motion.div>
  );
};

const AESPanel = () => {
  const [input, setInput] = useState('');
  const [key, setKey] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    const handleClear = () => {
      setInput('');
      setKey('');
      setOutput('');
    };
    window.addEventListener('clear-crypto-panels', handleClear);
    return () => window.removeEventListener('clear-crypto-panels', handleClear);
  }, []);

  const handleEncrypt = () => {
    try {
      if (!key) throw new Error("Key is required");
      const encrypted = AESCrypto.encrypt(input, key);
      setOutput(encrypted);
      logActivity('encryption', 'AES-256 Text Encryption successful', 'secure');
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDecrypt = () => {
    try {
      if (!key) throw new Error("Key is required");
      const decrypted = AESCrypto.decrypt(input, key);
      setOutput(decrypted);
      logActivity('decryption', 'AES-256 Text Decryption successful', 'secure');
    } catch (e: any) {
      alert(e.message);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[var(--cyber-blue)]/10 rounded-lg">
          <Lock className="w-5 h-5 text-[var(--cyber-blue)]" />
        </div>
        <div>
          <h3 className="font-bold">AES-256 Symmetric Encryption</h3>
          <p className="text-xs text-slate-500">Fast, secure encryption for text and files</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="metric-label mb-2 block">Source Input</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="cyber-input h-32 resize-none"
            placeholder="Enter text to encrypt or decrypt..."
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="metric-label mb-2 block">Passphrase / Secret Key</label>
            <div className="relative">
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="cyber-input pr-12"
                placeholder="Secure key..."
              />
              <button 
                onClick={() => setKey(AESCrypto.generateKey())}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--cyber-blue)]"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <button onClick={handleEncrypt} className="cyber-button font-bold flex items-center gap-2">
              <Lock className="w-4 h-4" /> ENCRYPT
            </button>
            <button onClick={handleDecrypt} className="cyber-button font-bold border-white/20 text-white hover:bg-white/5 flex items-center gap-2">
              <Unlock className="w-4 h-4" /> DECRYPT
            </button>
          </div>
        </div>

        {output && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-4 border-t border-slate-800 mt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs uppercase tracking-widest text-slate-500">Output Result</label>
              <button onClick={copyToClipboard} className="text-[var(--cyber-blue)] text-xs flex items-center gap-1 hover:underline">
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
            </div>
            <div className="p-4 bg-black/40 rounded-lg font-mono text-sm break-all text-slate-300 border border-white/5">
              {output}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

const RSAPanel = () => {
  const [keys, setKeys] = useState<{ public: string; private: string } | null>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const handleClear = () => {
      setKeys(null);
    };
    window.addEventListener('clear-crypto-panels', handleClear);
    return () => window.removeEventListener('clear-crypto-panels', handleClear);
  }, []);

  const generateKeys = () => {
    setLoading(true);
    setTimeout(() => {
      const pair = RSACrypto.generateKeyPair();
      setKeys({ public: pair.publicKey, private: pair.privateKey });
      setLoading(false);
    }, 500);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--cyber-blue)]/10 rounded-lg">
            <Key className="w-5 h-5 text-[var(--cyber-blue)]" />
          </div>
          <div>
            <h3 className="font-bold">RSA Asymmetric Encryption</h3>
            <p className="text-xs text-slate-500">Public/Private key pair cryptography</p>
          </div>
        </div>
        <button 
          onClick={generateKeys}
          disabled={loading}
          className="cyber-button text-xs font-bold"
        >
          {loading ? 'GENERATING...' : 'GENERATE NEW KEY PAIR'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-500 mb-2 block">Public Key (For Sharing)</label>
          <div className="h-48 bg-slate-900/50 rounded-lg border border-slate-800 p-3 font-mono text-[10px] overflow-y-auto scrollbar-hide break-all">
            {keys ? keys.public : 'Keys not generated'}
          </div>
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-[var(--cyber-red)]/70 mb-2 block">Private Key (SECRET)</label>
          <div className="h-48 bg-slate-900/50 rounded-lg border border-red-900/20 p-3 font-mono text-[10px] overflow-y-auto scrollbar-hide break-all text-slate-400">
            {keys ? keys.private : 'Keys not generated'}
          </div>
        </div>
      </div>
      
      <div className="mt-8 pt-8 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-8">
        <RSAOperation mode="encrypt" keys={keys} />
        <RSAOperation mode="decrypt" keys={keys} />
      </div>
    </motion.div>
  );
};

const RSAOperation = ({ mode, keys }: { mode: 'encrypt' | 'decrypt', keys: any }) => {
  const [input, setInput] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [result, setResult] = useState('');

  React.useEffect(() => {
    const handleClear = () => {
      setInput('');
      setKeyInput('');
      setResult('');
    };
    window.addEventListener('clear-crypto-panels', handleClear);
    return () => window.removeEventListener('clear-crypto-panels', handleClear);
  }, []);

  const process = () => {
    try {
      if (mode === 'encrypt') {
        setResult(RSACrypto.encrypt(input, keyInput || keys?.public || ''));
      } else {
        setResult(RSACrypto.decrypt(input, keyInput || keys?.private || ''));
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
        {mode === 'encrypt' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
        {mode}
      </h4>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="cyber-input h-24 text-xs"
        placeholder={`Message to ${mode}...`}
      />
      <input
        value={keyInput}
        onChange={(e) => setKeyInput(e.target.value)}
        className="cyber-input text-xs"
        placeholder={mode === 'encrypt' ? "Paste Recipient Public Key..." : "Paste Your Private Key..."}
      />
      <button onClick={process} className="cyber-button w-full text-xs font-bold uppercase">
        Process {mode}ion
      </button>
      {result && (
        <div className="p-3 bg-black/40 rounded border border-white/5 font-mono text-[10px] break-all max-h-32 overflow-y-auto">
          {result}
        </div>
      )}
    </div>
  );
};

const HashingPanel = () => {
  const [input, setInput] = useState('');
  
  React.useEffect(() => {
    const handleClear = () => {
      setInput('');
    };
    window.addEventListener('clear-crypto-panels', handleClear);
    return () => window.removeEventListener('clear-crypto-panels', handleClear);
  }, []);

  const results = [
    { name: 'SHA-256', value: Hashing.sha256(input || ' ') },
    { name: 'SHA-512', value: Hashing.sha512(input || ' ') },
    { name: 'MD5', value: Hashing.md5(input || ' ') },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[var(--cyber-blue)]/10 rounded-lg">
          <Hash className="w-5 h-5 text-[var(--cyber-blue)]" />
        </div>
        <div>
          <h3 className="font-bold">One-Way Hashing</h3>
          <p className="text-xs text-slate-500">Integrity verification and secure fingerprinting</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-500 mb-2 block">Data to Hash</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="cyber-input h-24 resize-none"
            placeholder="Type anything to see its hash fingerprint..."
          />
        </div>

        <div className="space-y-4">
          {results.map((hash) => (
            <div key={hash.name} className="space-y-1">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-bold text-slate-500">{hash.name}</span>
                <button 
                  onClick={() => navigator.clipboard.writeText(hash.value)}
                  className="text-[10px] text-[var(--cyber-blue)] hover:underline"
                >
                  Copy
                </button>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] break-all truncate">
                {hash.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default EncryptionView;
