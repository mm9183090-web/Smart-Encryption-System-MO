import React from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Lock, 
  Key, 
  MessageSquare, 
  LayoutDashboard, 
  ShieldAlert, 
  Settings,
  LogOut,
  ChevronRight,
  Database
} from 'lucide-react';
import { cn } from '../../lib/utils';

export type ViewType = 'dashboard' | 'securityOverview' | 'encryption' | 'passwords' | 'malware' | 'chatbot' | 'settings' | 'logs';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'encryption', label: 'File Encryption', icon: Lock },
    { id: 'passwords', label: 'Password Analyzer', icon: Key },
    { id: 'malware', label: 'Malware Scan', icon: ShieldAlert },
    { id: 'chatbot', label: 'AI Assistant', icon: MessageSquare },
    { id: 'logs', label: 'System Logs', icon: Database },
    { id: 'securityOverview', label: 'Security Overview', icon: Shield },
  ];

  return (
    <div className="w-[240px] h-full bg-[#010409] border-r border-[var(--border)] flex flex-col shrink-0">
      <div className="p-6 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[var(--neon)] rounded flex items-center justify-center">
            <Shield className="w-5 h-5 text-[#020617]" />
          </div>
          <span className="font-bold tracking-tight text-xl">SMART<span className="text-[var(--neon)]">CRYPTO</span></span>
        </div>
      </div>

      <nav className="flex-1">
        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => setActiveView(item.id as ViewType)}
            className={cn(
              "nav-item",
              activeView === item.id && "nav-item-active"
            )}
          >
            <item.icon className="w-4 h-4" />
            <span className="text-sm">{item.label}</span>
          </div>
        ))}
      </nav>

      <div className="p-6 border-t border-[var(--border)]">
        <div className="text-[10px] text-[#475569] mb-1 uppercase font-bold tracking-widest">CONNECTED AS</div>
        <div className="flex items-center justify-between group">
          <div className="text-sm font-medium truncate max-w-[140px]">security_admin</div>
          <button 
            onClick={onLogout}
            className="text-slate-500 hover:text-[var(--cyber-red)] transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
