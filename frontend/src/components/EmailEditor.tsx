import React, { useState, useEffect } from 'react';
import { 
  Copy, Check, Download, RefreshCw, Trash2, 
  BarChart3, AlertTriangle, ChevronRight, FileText, CheckCircle
} from 'lucide-react';
import { api } from '../services/api';
import type { AnalysisOutput } from '../services/api';

interface EmailEditorProps {
  subject: string;
  content: string;
  setSubject: (subject: string) => void;
  setContent: (content: string) => void;
  onRegenerate?: () => void;
  onClear?: () => void;
  isLoading: boolean;
}

export const EmailEditor: React.FC<EmailEditorProps> = ({
  subject,
  content,
  setSubject,
  setContent,
  onRegenerate,
  onClear,
  isLoading
}) => {
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  
  // Metrics Analysis States
  const [analysis, setAnalysis] = useState<AnalysisOutput | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  // Debounced analysis when email changes
  useEffect(() => {
    if (!content) {
      setAnalysis(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setAnalyzing(true);
      try {
        const result = await api.analyzeEmail(content);
        setAnalysis(result);
      } catch (error) {
        console.error("Failed to analyze email content", error);
      } finally {
        setAnalyzing(false);
      }
    }, 800); // 800ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [content]);

  const handleCopy = async () => {
    if (!content) return;
    const textToCopy = subject ? `Subject: ${subject}\n\n${content}` : content;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleExport = async (format: 'txt' | 'pdf' | 'docx') => {
    if (!content) return;
    setExporting(format);
    setShowExportMenu(false);
    try {
      await api.exportEmail(content, subject || 'email_draft', format);
    } catch (err) {
      console.error(`Failed to export as ${format}`, err);
    } finally {
      setExporting(null);
    }
  };

  const getReadabilityColor = (score: number) => {
    if (score >= 70) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 50) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  const getSpamColor = (score: number) => {
    if (score <= 15) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score <= 45) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  if (!content && !isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 dark:bg-slate-900/10 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center mb-4 text-slate-400">
          <FileText className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-slate-700 dark:text-slate-300 text-lg">No Email Draft Yet</h3>
        <p className="text-sm text-slate-400 dark:text-slate-500 max-w-sm mt-1">
          Fill in the details on the left and trigger generation to see your smart email draft here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-xl shadow-slate-100/10 flex flex-col h-full">
      {/* Editor Header Panel */}
      <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-600"></span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Draft Output</span>
          {analyzing && (
            <span className="text-[10px] text-violet-500 animate-pulse font-semibold ml-2">
              Analyzing...
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button
            onClick={handleCopy}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200 disabled:opacity-50"
            title="Copy entire email to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-500">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? `Exporting...` : 'Export'}</span>
            </button>
            
            {showExportMenu && (
              <div className="absolute right-0 mt-1.5 w-32 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-10 py-1 overflow-hidden">
                <button
                  onClick={() => handleExport('txt')}
                  className="w-full text-left px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 font-medium"
                >
                  Plain Text (.TXT)
                </button>
                <button
                  onClick={() => handleExport('pdf')}
                  className="w-full text-left px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 font-medium"
                >
                  Adobe PDF (.PDF)
                </button>
                <button
                  onClick={() => handleExport('docx')}
                  className="w-full text-left px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 font-medium"
                >
                  Word Doc (.DOCX)
                </button>
              </div>
            )}
          </div>

          {/* Regenerate Button */}
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200 disabled:opacity-50"
              title="Regenerate with same options"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          )}

          {/* Clear Button */}
          {onClear && (
            <button
              onClick={onClear}
              disabled={isLoading}
              className="p-1.5 rounded-lg border border-rose-200/50 dark:border-rose-950/20 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-500 transition-all duration-200 disabled:opacity-50"
              title="Clear draft"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto min-h-[300px]">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-violet-600 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-4 animate-pulse">
              AI is writing email... Please wait
            </p>
          </div>
        ) : (
          <>
            {/* Subject Input */}
            {subject !== undefined && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter email subject line..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                />
              </div>
            )}

            {/* Content Textarea */}
            <div className="flex-1 flex flex-col gap-1 min-h-[220px]">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Email Body</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your email body here..."
                className="w-full flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
              />
            </div>
          </>
        )}
      </div>

      {/* Metrics & Analysis Dashboard Footer */}
      {analysis && !isLoading && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Read Time */}
            <div className="bg-white dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-400">Read Time</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5">{analysis.estimated_reading_time}</p>
            </div>
            
            {/* Word / Char Count */}
            <div className="bg-white dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-400">Words / Chars</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                {analysis.word_count} <span className="text-slate-400 font-normal text-xs">/ {analysis.character_count}</span>
              </p>
            </div>

            {/* Readability Score */}
            <div className={`p-2.5 rounded-xl border text-center ${getReadabilityColor(analysis.readability_score)}`}>
              <span className="text-[9px] uppercase font-bold opacity-80">Readability</span>
              <p className="text-sm font-bold mt-0.5">{analysis.readability_score}/100</p>
            </div>

            {/* Spam score */}
            <div className={`p-2.5 rounded-xl border text-center ${getSpamColor(analysis.spam_score)}`}>
              <span className="text-[9px] uppercase font-bold opacity-80">Spam Check</span>
              <p className="text-sm font-bold mt-0.5">{analysis.spam_score > 0 ? `${analysis.spam_score}% Risk` : 'Clean'}</p>
            </div>
          </div>

          {/* Spam warnings display */}
          {analysis.spam_words_detected.length > 0 && (
            <div className="mt-3 flex items-start gap-2 bg-rose-500/5 border border-rose-500/10 p-2.5 rounded-xl">
              <AlertTriangle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-rose-600 dark:text-rose-400">Spam words detected: </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {analysis.spam_words_detected.map(w => `"${w}"`).join(', ')}. 
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">Using too many promotional keywords can trigger spam filters in recipient inboxes.</p>
              </div>
            </div>
          )}

          {/* AI Suggestions Accordion */}
          {analysis.suggestions.length > 0 && (
            <div className="mt-3 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
              <button 
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-violet-500" />
                  AI Writing Suggestions ({analysis.suggestions.length})
                </span>
                <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${showSuggestions ? 'rotate-90' : ''}`} />
              </button>
              
              {showSuggestions && (
                <div className="px-3 pb-3 pt-1 border-t border-slate-50 dark:border-slate-900">
                  <ul className="space-y-1.5 mt-1.5">
                    {analysis.suggestions.map((s, idx) => (
                      <li key={idx} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-violet-500 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
