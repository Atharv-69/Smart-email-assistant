import React from 'react';
import { Sun, Moon, Cpu } from 'lucide-react';
import type { SettingsResponse } from '../services/api';

interface HeaderProps {
  activeSection: string;
  theme: string;
  toggleTheme: () => void;
  settingsData: SettingsResponse | null;
  loadingSettings: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeSection, 
  theme, 
  toggleTheme, 
  settingsData,
  loadingSettings
}) => {
  const getSectionTitle = () => {
    switch (activeSection) {
      case 'generate': return 'AI Email Generator';
      case 'reply': return 'AI Reply Generator';
      case 'rewrite': return 'Email Rewriter';
      case 'grammar': return 'Grammar Checker';
      case 'tone': return 'Tone Converter';
      case 'summarize': return 'Email Summarizer';
      case 'translate': return 'Email Translator';
      case 'templates': return 'Email Templates';
      case 'history': return 'Recent Generation History';
      case 'settings': return 'System Settings';
      default: return 'Dashboard';
    }
  };

  const isConnected = settingsData?.ollama_connected ?? false;
  const currentModel = settingsData?.settings?.selected_model ?? 'Loading...';

  return (
    <header className="h-20 glass-panel fixed top-0 right-0 left-64 flex items-center justify-between px-8 z-20 transition-all duration-300">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          {getSectionTitle()}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Workspace / {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
        </p>
      </div>

      <div className="flex items-center gap-6">
        {/* Ollama Status Badge */}
        <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 px-4 py-2 rounded-xl">
          <div className="relative flex h-2.5 w-2.5">
            {isConnected ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase leading-none">Ollama Connection</span>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5 flex items-center gap-1.5">
              {loadingSettings ? (
                'Checking...'
              ) : isConnected ? (
                <>
                  <Cpu className="w-3.5 h-3.5 text-violet-500" />
                  Connected ({currentModel})
                </>
              ) : (
                'Offline - Ollama Disconnected'
              )}
            </span>
          </div>
        </div>

        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};
