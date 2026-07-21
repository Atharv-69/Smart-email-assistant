import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { EmailEditor } from './components/EmailEditor';
import { SubjectLinesViewer, SummaryViewer } from './components/CustomOutputs';
import { api } from './services/api';
import type { SettingsResponse } from './services/api';

// Page components
import { 
  GeneratePage, ReplyPage, RewritePage, GrammarPage, 
  TonePage, SummarizePage, SubjectLinesPage, FollowUpPage, 
  TranslatePage 
} from './pages/EmailFeatures';
import { TemplatesPage } from './pages/Templates';
import { HistoryPage } from './pages/History';
import { SettingsPage } from './pages/Settings';

import { Sparkles, AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('generate');
  const [theme, setTheme] = useState<string>('dark');
  const [settingsData, setSettingsData] = useState<SettingsResponse | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [generateSubTab, setGenerateSubTab] = useState<'new' | 'followup' | 'subject'>('new');
  
  // Workspace States (Right Pane Content)
  const [subject, setSubject] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [customOutput, setCustomOutput] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch settings on startup to load appropriate theme
  const getSettings = async () => {
    setLoadingSettings(true);
    try {
      const data = await api.getSettings();
      setSettingsData(data);
      const userTheme = data.settings.theme || 'dark';
      setTheme(userTheme);
      
      // Sync DOM class
      if (userTheme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    } catch (err) {
      console.error("Failed to load settings from server", err);
    } finally {
      setLoadingSettings(false);
    }
  };

  useEffect(() => {
    getSettings();
  }, []);

  const toggleTheme = async () => {
    if (!settingsData) return;
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    
    if (newTheme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }

    try {
      // Save theme to server settings
      const updated = {
        ...settingsData.settings,
        theme: newTheme
      };
      await api.updateSettings(updated);
      setSettingsData(prev => prev ? { ...prev, settings: { ...prev.settings, theme: newTheme } } : null);
    } catch (err) {
      console.error("Failed to persist theme setting", err);
    }
  };

  const handleSettingsUpdated = () => {
    getSettings();
  };

  const handleLoadTemplate = (tplSubject: string, tplBody: string) => {
    setSubject(tplSubject);
    setContent(tplBody);
    setCustomOutput(null);
    setActiveSection('generate'); // Redirect to editor page
  };

  const handleLoadHistory = (histSubject: string, histContent: string, feature: string) => {
    setSubject(histSubject);
    setContent(histContent);
    setCustomOutput(null);
    
    // Switch navigation section based on loaded history type
    if (feature === 'generator') setActiveSection('generate');
    else if (feature === 'reply') setActiveSection('reply');
    else if (feature === 'rewriter') setActiveSection('rewrite');
    else if (feature === 'grammar') setActiveSection('grammar');
    else if (feature === 'tone') setActiveSection('tone');
    else if (feature === 'translator') setActiveSection('translate');
    else if (feature === 'follow_up') setActiveSection('generate');
    else setActiveSection('generate');
  };

  const handleUseSubject = (selectedSubject: string) => {
    setSubject(selectedSubject);
    // Remove custom output and load standard Email Editor
    setCustomOutput(null);
    // If content was compiled list, replace with standard template or leave blank
    setContent("Write your email body here...\n\n(Generated Subject: " + selectedSubject + ")");
  };

  // Render left form inputs depending on selected Sidebar section
  const renderLeftSection = () => {
    const props = {
      setSubject,
      setContent,
      setCustomOutput,
      isLoading,
      setIsLoading,
      setError
    };

    switch (activeSection) {
      case 'generate':
        return (
          <div className="space-y-4">
            <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => { setGenerateSubTab('new'); setCustomOutput(null); }}
                className={`flex-1 py-2 text-[10px] uppercase font-bold rounded-lg transition-all ${
                  generateSubTab === 'new'
                    ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
                }`}
              >
                New Email
              </button>
              <button
                type="button"
                onClick={() => { setGenerateSubTab('followup'); setCustomOutput(null); }}
                className={`flex-1 py-2 text-[10px] uppercase font-bold rounded-lg transition-all ${
                  generateSubTab === 'followup'
                    ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
                }`}
              >
                Follow-up
              </button>
              <button
                type="button"
                onClick={() => { setGenerateSubTab('subject'); setCustomOutput(null); }}
                className={`flex-1 py-2 text-[10px] uppercase font-bold rounded-lg transition-all ${
                  generateSubTab === 'subject'
                    ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
                }`}
              >
                Subjects
              </button>
            </div>
            {generateSubTab === 'new' && <GeneratePage {...props} />}
            {generateSubTab === 'followup' && <FollowUpPage {...props} />}
            {generateSubTab === 'subject' && <SubjectLinesPage {...props} />}
          </div>
        );
      case 'reply':
        return <ReplyPage {...props} />;
      case 'rewrite':
        return <RewritePage {...props} />;
      case 'grammar':
        return <GrammarPage {...props} />;
      case 'tone':
        return <TonePage {...props} />;
      case 'summarize':
        return <SummarizePage {...props} />;
      case 'translate':
        return <TranslatePage {...props} />;
      case 'templates':
        return <TemplatesPage onLoadTemplate={handleLoadTemplate} />;
      case 'history':
        return <HistoryPage onLoadEmail={handleLoadHistory} />;
      case 'settings':
        return <SettingsPage onSettingsUpdated={handleSettingsUpdated} />;
      default:
        return <GeneratePage {...props} />;
    }
  };

  // Render right workspace output depending on state
  const renderRightSection = () => {
    if (customOutput) {
      if (customOutput.type === 'summary') {
        return (
          <SummaryViewer 
            summaryData={customOutput.data} 
            isLoading={isLoading} 
          />
        );
      }
      if (customOutput.type === 'subject_lines') {
        return (
          <SubjectLinesViewer 
            suggestions={customOutput.data} 
            onUseSubject={handleUseSubject}
            isLoading={isLoading} 
          />
        );
      }
    }

    return (
      <EmailEditor
        subject={subject}
        content={content}
        setSubject={setSubject}
        setContent={setContent}
        isLoading={isLoading}
        onClear={() => { setSubject(''); setContent(''); setCustomOutput(null); }}
      />
    );
  };

  // Sections that span the full width (Templates, History, Settings)
  const isFullWidthSection = ['templates', 'history', 'settings'].includes(activeSection);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Main Container */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <Header 
          activeSection={activeSection} 
          theme={theme} 
          toggleTheme={toggleTheme} 
          settingsData={settingsData}
          loadingSettings={loadingSettings}
        />

        {/* Workspace Content */}
        <main className="flex-1 pt-24 px-8 pb-8 overflow-y-auto">
          {error && (
            <div className="mb-6 flex items-start gap-3 bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl text-rose-500 text-sm shadow-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold">Execution Error: </span>
                <span className="leading-relaxed">{error}</span>
              </div>
              <button 
                onClick={() => setError(null)} 
                className="text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-rose-500/20 transition-all shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {isFullWidthSection ? (
            /* Full-width view for catalog layouts */
            <div className="w-full animate-fade-in">
              {renderLeftSection()}
            </div>
          ) : (
            /* Split layout: Inputs form on the left, interactive editor on the right */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch h-[calc(100vh-180px)]">
              <div className="lg:col-span-5 xl:col-span-4 overflow-y-auto pr-1">
                {/* Mode Selector Mini Info */}
                <div className="mb-4 bg-violet-600/5 dark:bg-violet-950/10 border border-violet-500/10 p-3 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-violet-500" />
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Using local model: <span className="text-violet-650 dark:text-violet-400 font-bold">{settingsData?.settings?.selected_model}</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => setActiveSection('settings')}
                    className="text-[10px] text-violet-650 dark:text-violet-400 font-bold hover:underline"
                  >
                    Change
                  </button>
                </div>

                {/* Main Action Form */}
                <div className="animate-slide-up">
                  {renderLeftSection()}
                </div>

                {/* Extra Subject Line Generator shortcut inside split views */}
                {activeSection !== 'summarize' && activeSection !== 'grammar' && (
                  <div className="mt-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 rounded-xl flex items-center justify-between gap-3">
                    <div className="text-xs">
                      <h5 className="font-bold text-slate-700 dark:text-slate-300">Need a Subject Line?</h5>
                      <p className="text-[10px] text-slate-400 mt-0.5">Generate high-converting subjects for your drafts.</p>
                    </div>
                    <button 
                      onClick={() => setActiveSection('tone')}
                      className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 border border-slate-200 dark:border-slate-800 text-[10px] font-bold transition-all text-slate-700 dark:text-slate-300"
                    >
                      Convert Tone
                    </button>
                  </div>
                )}
              </div>
              
              {/* Right Output Editor Panel */}
              <div className="lg:col-span-7 xl:col-span-8 h-full min-h-[450px]">
                {renderRightSection()}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
