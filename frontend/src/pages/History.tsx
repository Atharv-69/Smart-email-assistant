import React, { useState, useEffect } from 'react';
import { 
  Search, Star, Trash2, Calendar, Mail, 
  Sparkles, ShieldAlert, Copy, Check, ChevronDown, ChevronUp 
} from 'lucide-react';
import { api } from '../services/api';
import type { HistoryItem } from '../services/api';

interface HistoryPageProps {
  onLoadEmail: (subject: string, content: string, feature: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onLoadEmail }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Track expanded cards
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  // Track copy confirmation for specific IDs
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const isFav = activeTab === 'favorites' ? true : undefined;
      const data = await api.getHistory(search || undefined, isFav);
      setHistory(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load history items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [activeTab]);

  // Debounced search
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchHistory();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleToggleFavorite = async (e: React.MouseEvent, id: number, currentStatus: boolean) => {
    e.stopPropagation();
    try {
      await api.toggleFavorite(id, !currentStatus);
      // Update local state
      setHistory(history.map(item => 
        item.id === id ? { ...item, is_favorite: !currentStatus } : item
      ));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this generation history?")) return;
    try {
      await api.deleteHistory(id);
      setHistory(history.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopy = async (e: React.MouseEvent, id: number, subject: string, content: string) => {
    e.stopPropagation();
    const textToCopy = subject ? `Subject: ${subject}\n\n${content}` : content;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getFeatureLabel = (feature: string) => {
    switch (feature) {
      case 'generator': return 'Email Generator';
      case 'reply': return 'Reply Generator';
      case 'rewriter': return 'Rewriter';
      case 'grammar': return 'Grammar Checker';
      case 'tone': return 'Tone Converter';
      case 'summarizer': return 'Summarizer';
      case 'subject_lines': return 'Subject Generator';
      case 'follow_up': return 'Follow-up';
      case 'translator': return 'Translator';
      default: return feature;
    }
  };

  const getFeatureColor = (feature: string) => {
    switch (feature) {
      case 'generator': return 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/15';
      case 'reply': return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/15';
      case 'rewriter': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/15';
      case 'grammar': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15';
      case 'tone': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/15';
      case 'summarizer': return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/15';
      case 'translator': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/15';
      default: return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/15';
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters and Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Tab Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 p-1.5 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            All Generations
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'favorites'
                ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            Favorites Only
          </button>
        </div>

        {/* Search Input */}
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search email body, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500 transition-all shadow-sm"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl text-rose-500 text-sm">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
          <Star className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300">No Generations Found</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
            {activeTab === 'favorites' 
              ? "You haven't favorited any generated emails yet. Toggle the star on history cards." 
              : "Generations will show up here after you generate your first emails."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {history.map((item) => {
            const isExpanded = expandedIds[item.id] || false;
            return (
              <div 
                key={item.id}
                onClick={() => toggleExpand(item.id)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-850">
                      <Mail className="w-4.5 h-4.5 text-slate-500" />
                    </div>
                    <div>
                      {item.subject ? (
                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm leading-snug group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                          {item.subject}
                        </h4>
                      ) : (
                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm italic">
                          (No Subject)
                        </h4>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {/* Feature tag */}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getFeatureColor(item.feature)}`}>
                          {getFeatureLabel(item.feature)}
                        </span>
                        
                        {/* Date */}
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(item.created_at)}
                        </span>
                        
                        {/* Model */}
                        <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 dark:bg-slate-950 px-2 py-0.5 rounded-md">
                          {item.model_used}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => handleCopy(e, item.id, item.subject || '', item.output_content)}
                      className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                      title="Quick Copy"
                    >
                      {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={(e) => handleToggleFavorite(e, item.id, item.is_favorite)}
                      className="p-2 text-slate-400 hover:text-amber-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                      title="Toggle Favorite"
                    >
                      <Star className={`w-4 h-4 ${item.is_favorite ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>

                    <button
                      onClick={(e) => handleDelete(e, item.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    
                    <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                      <pre className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                        {item.output_content}
                      </pre>
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadEmail(item.subject || '', item.output_content, item.feature);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-violet-600 hover:bg-violet-700 text-white shadow shadow-violet-600/10 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Load into Active Workspace
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
