import React, { useState } from 'react';
import { 
  Check, Copy, Award, FileText, 
  Calendar, CheckSquare, ListPlus, Sparkles 
} from 'lucide-react';
import type { SubjectLineSuggestion, SummaryOutput } from '../services/api';

/* ==========================================================================
   1. Subject Lines Suggestion Viewer
   ========================================================================== */
interface SubjectLinesViewerProps {
  suggestions: SubjectLineSuggestion[];
  onUseSubject: (subject: string) => void;
  isLoading: boolean;
}

export const SubjectLinesViewer: React.FC<SubjectLinesViewerProps> = ({
  suggestions,
  onUseSubject,
  isLoading
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (e: React.MouseEvent, index: number, text: string) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 70) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-600 mb-4"></div>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold animate-pulse">Analyzing content and generating lines...</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xl space-y-5 h-full overflow-y-auto">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Award className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Subject Line Suggestions</h3>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {suggestions.map((item, index) => (
          <div 
            key={index}
            className="border border-slate-150 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 rounded-xl p-4 flex flex-col sm:flex-row items-start justify-between gap-4 hover:border-violet-500/40 hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-all duration-200"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getScoreColor(item.effectiveness)}`}>
                  {item.effectiveness}/100 Effectiveness
                </span>
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-250 text-sm">
                {item.subject}
              </h4>
              <p className="text-xs text-slate-450 dark:text-slate-500 leading-relaxed">
                {item.reason}
              </p>
            </div>

            <div className="flex sm:flex-col gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
              <button
                onClick={(e) => handleCopy(e, index, item.subject)}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-xs font-semibold text-slate-600 dark:text-slate-350 transition-all"
              >
                {copiedIndex === index ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onUseSubject(item.subject)}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-sm shadow-violet-600/10 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Use Subject</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


/* ==========================================================================
   2. Summary Viewer
   ========================================================================== */
interface SummaryViewerProps {
  summaryData: SummaryOutput;
  isLoading: boolean;
}

export const SummaryViewer: React.FC<SummaryViewerProps> = ({
  summaryData,
  isLoading
}) => {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-600 mb-4"></div>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold animate-pulse">Summarizing email content...</p>
      </div>
    );
  }

  const hasKeyPoints = summaryData.key_points.length > 0;
  const hasActionItems = summaryData.action_items.length > 0;
  const hasDeadlines = summaryData.deadlines.length > 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xl space-y-6 h-full overflow-y-auto">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <FileText className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">AI Summary Report</h3>
      </div>

      {/* Overview Block */}
      <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-800 rounded-2xl p-5 space-y-2">
        <span className="text-[10px] uppercase font-bold text-violet-650 tracking-wider">Executive Overview</span>
        <p className="text-sm text-slate-700 dark:text-slate-350 leading-relaxed font-medium">
          {summaryData.summary}
        </p>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Key Points */}
        <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-xl space-y-3 bg-white dark:bg-slate-950/20">
          <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-900 pb-2">
            <ListPlus className="w-4.5 h-4.5 text-violet-500" />
            Key Information
          </h4>
          {hasKeyPoints ? (
            <ul className="space-y-2">
              {summaryData.key_points.map((pt, i) => (
                <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-slate-400">No key points extracted.</p>
          )}
        </div>

        {/* Action Items */}
        <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-xl space-y-3 bg-white dark:bg-slate-950/20">
          <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-900 pb-2">
            <CheckSquare className="w-4.5 h-4.5 text-indigo-500" />
            Action Items
          </h4>
          {hasActionItems ? (
            <ul className="space-y-2">
              {summaryData.action_items.map((item, i) => (
                <li key={i} className="text-xs text-slate-650 dark:text-slate-400 flex items-start gap-2">
                  <input 
                    type="checkbox" 
                    className="rounded border-slate-300 text-violet-650 focus:ring-violet-500 w-3.5 h-3.5 mt-0.5 shrink-0" 
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-slate-400">No action items found.</p>
          )}
        </div>
      </div>

      {/* Deadlines */}
      <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-xl space-y-3 bg-white dark:bg-slate-950/20">
        <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-900 pb-2">
          <Calendar className="w-4.5 h-4.5 text-rose-500" />
          Deadlines & Timeline
        </h4>
        {hasDeadlines ? (
          <ul className="space-y-2">
            {summaryData.deadlines.map((dl, i) => (
              <li key={i} className="text-xs text-slate-650 dark:text-slate-400 flex items-start gap-2 bg-rose-500/5 border border-rose-500/10 p-2 rounded-lg">
                <Calendar className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span className="font-semibold text-rose-700 dark:text-rose-450">{dl}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs italic text-slate-400">No specific deadlines detected.</p>
        )}
      </div>
    </div>
  );
};
