import React from 'react';
import { 
  MailPlus, Reply, FileEdit, CheckCheck, Sliders, 
  FileText, Languages, LayoutTemplate, History, Settings,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'generate', name: 'Generate', icon: MailPlus },
    { id: 'reply', name: 'Reply', icon: Reply },
    { id: 'rewrite', name: 'Rewrite', icon: FileEdit },
    { id: 'grammar', name: 'Grammar', icon: CheckCheck },
    { id: 'tone', name: 'Tone', icon: Sliders },
    { id: 'summarize', name: 'Summarize', icon: FileText },
    { id: 'translate', name: 'Translate', icon: Languages },
    { id: 'templates', name: 'Templates', icon: LayoutTemplate },
    { id: 'history', name: 'History & Favorites', icon: History },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 glass-panel h-screen fixed left-0 top-0 flex flex-col z-30 transition-all duration-300">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-slate-800 dark:text-white leading-tight">SmartEmail</h1>
          <span className="text-xs text-violet-500 font-medium">AI Assistant</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive 
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
              }`} />
              {item.name}
            </button>
          );
        })}
      </nav>

      {/* Footer info */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="bg-slate-50 dark:bg-slate-800/30 rounded-xl p-3 border border-slate-100 dark:border-slate-800/50">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center font-medium">
            Ollama Local SaaS v1.0.0
          </p>
          <p className="text-[10px] text-violet-500 dark:text-violet-400 text-center font-semibold mt-0.5">
            100% Free • No API Keys
          </p>
        </div>
      </div>
    </aside>
  );
};
