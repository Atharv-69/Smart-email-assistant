import React, { useState } from 'react';
import { 
  Sparkles, Mail, User, MessageSquare, 
  Languages, FileText 
} from 'lucide-react';
import { api } from '../services/api';

// Props shared by feature forms
interface FeatureFormProps {
  setSubject: (subject: string) => void;
  setContent: (content: string) => void;
  setCustomOutput: (output: any) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const TONES = ['Professional', 'Friendly', 'Formal', 'Confident', 'Apologetic', 'Executive'];
const LENGTHS = ['Short', 'Medium', 'Long'];
const STYLES = ['Professional', 'Friendly', 'Executive', 'Polite', 'Persuasive', 'Concise'];
const LANGUAGES = [
  'Spanish', 'French', 'German', 'Chinese', 'Japanese', 
  'Portuguese', 'Italian', 'Arabic', 'Hindi', 'Dutch'
];
const FOLLOW_UPS = ['Interview', 'Internship', 'Client', 'Sales', 'Reminder', 'Thank-you'];

/* ==========================================================================
   1. AI Email Generator
   ========================================================================== */
export const GeneratePage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [purpose, setPurpose] = useState('');
  const [recipient, setRecipient] = useState('');
  const [context, setContext] = useState('');
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Medium');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose || !context) {
      setError("Please fill in the Purpose and Context fields.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.generateEmail({ purpose, recipient, context, tone, length });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to generate email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Mail className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Write New Email</h3>
      </div>
      
      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Recipient</label>
        <div className="relative">
          <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="e.g. Hiring Manager, Client, John Doe"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Purpose / Subject Idea</label>
        <input
          type="text"
          placeholder="e.g. Request project extension, follow-up on pitch"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          required
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Context / Key Details to Include</label>
        <textarea
          placeholder="e.g. Mention that I need 3 more days due to server delays, offer to show current draft."
          value={context}
          onChange={(e) => setContext(e.target.value)}
          required
          rows={4}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          >
            {TONES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Length</label>
          <select
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          >
            {LENGTHS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-650/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Generating..." : "Generate Email"}
      </button>
    </form>
  );
};

/* ==========================================================================
   2. AI Reply Generator
   ========================================================================== */
export const ReplyPage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [originalEmail, setOriginalEmail] = useState('');
  const [responseContext, setResponseContext] = useState('');
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Medium');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalEmail || !responseContext) {
      setError("Please input the original email and your reply points.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.replyEmail({ original_email: originalEmail, response_context: responseContext, tone, length });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to generate reply.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <MessageSquare className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Write AI Reply</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Paste Original Email Received</label>
        <textarea
          placeholder="Paste the email you want to reply to..."
          value={originalEmail}
          onChange={(e) => setOriginalEmail(e.target.value)}
          required
          rows={4}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Response Context (Your points/decision)</label>
        <textarea
          placeholder="e.g. Agree to the meeting on Tuesday 10 AM, but mention I need to drop off early at 10:30."
          value={responseContext}
          onChange={(e) => setResponseContext(e.target.value)}
          required
          rows={3}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          >
            {TONES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Length</label>
          <select
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          >
            {LENGTHS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-655/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Generating Reply..." : "Generate AI Reply"}
      </button>
    </form>
  );
};

/* ==========================================================================
   3. Email Rewriter
   ========================================================================== */
export const RewritePage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [emailContent, setEmailContent] = useState('');
  const [style, setStyle] = useState('Professional');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailContent) {
      setError("Please paste the email content to rewrite.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.rewriteEmail({ email_content: emailContent, style });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to rewrite email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Sparkles className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Rewrite Email Style</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Current Email Text</label>
        <textarea
          placeholder="Paste email draft you want to rewrite..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          required
          rows={6}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">New Target Style</label>
        <select
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
        >
          {STYLES.map(s => <option key={s} value={s}>{s} Style</option>)}
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Rewriting..." : "Rewrite Email"}
      </button>
    </form>
  );
};

/* ==========================================================================
   4. Grammar Checker
   ========================================================================== */
export const GrammarPage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [emailContent, setEmailContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailContent) {
      setError("Please paste the email text to check.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.checkGrammar({ email_content: emailContent });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to check grammar.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Sparkles className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Grammar & Spell Check</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Input Email Text</label>
        <textarea
          placeholder="Paste email here to correct typos, grammatical errors, and sentence structure..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          required
          rows={8}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Analyzing Grammar..." : "Check & Improve Writing"}
      </button>
    </form>
  );
};

/* ==========================================================================
   5. Tone Converter
   ========================================================================== */
export const TonePage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('Formal');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailContent) {
      setError("Please paste the email content.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.convertTone({ email_content: emailContent, tone });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to convert tone.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Sparkles className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Convert Email Tone</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Input Email Text</label>
        <textarea
          placeholder="Paste email draft you want to adjust..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          required
          rows={6}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">New Target Tone</label>
        <select
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
        >
          {TONES.map(t => <option key={t} value={t}>{t} Tone</option>)}
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Converting Tone..." : "Convert Tone"}
      </button>
    </form>
  );
};

/* ==========================================================================
   6. Email Summarizer
   ========================================================================== */
export const SummarizePage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [emailContent, setEmailContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailContent) {
      setError("Please paste the email content to summarize.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.summarizeEmail({ email_content: emailContent });
      // For Summarizer, we pass a custom structure to be displayed
      setCustomOutput({
        type: 'summary',
        data: result
      });
      setSubject("Summary Report");
      setContent(result.summary); // Keep text version inside workspace for exports
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to summarize email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <FileText className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Summarize Long Email</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Paste Full Email Content</label>
        <textarea
          placeholder="Paste long thread, client communication, or newsletter to extract summaries, actions, and deadlines..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          required
          rows={8}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Summarizing..." : "Summarize Email"}
      </button>
    </form>
  );
};

/* ==========================================================================
   7. Subject Line Generator
   ========================================================================== */
export const SubjectLinesPage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [emailContent, setEmailContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailContent) {
      setError("Please paste the email text.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.generateSubjectLines({ email_content: emailContent });
      setCustomOutput({
        type: 'subject_lines',
        data: result.suggestions
      });
      setSubject("Subject Line Suggestions");
      setContent(result.suggestions.map(s => `- ${s.subject} (Score: ${s.effectiveness}/100)\n  Reason: ${s.reason}`).join('\n\n'));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to generate subject lines.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Sparkles className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Subject Line Suggestions</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Paste Full Email Content</label>
        <textarea
          placeholder="Paste email body here to analyze contents and generate multiple high-performing subject suggestions..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          required
          rows={8}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Generating Suggestions..." : "Generate Subject Lines"}
      </button>
    </form>
  );
};

/* ==========================================================================
   8. Follow-up Email Generator
   ========================================================================== */
export const FollowUpPage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [followUpType, setFollowUpType] = useState('Interview');
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('');
  const [context, setContext] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!context || !recipient) {
      setError("Please input the recipient and follow-up context.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.generateFollowUp({ follow_up_type: followUpType, context, recipient, sender });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to generate follow-up.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Mail className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Write Follow-up Email</h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Recipient Name</label>
          <input
            type="text"
            placeholder="e.g. HR Manager, Client"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            required
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-slate-400">Sender Name</label>
          <input
            type="text"
            placeholder="Your name"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Follow-up Scenario</label>
        <select
          value={followUpType}
          onChange={(e) => setFollowUpType(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
        >
          {FOLLOW_UPS.map(f => <option key={f} value={f}>{f} Follow-up</option>)}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Context / Previous Interaction details</label>
        <textarea
          placeholder="e.g. Had interview yesterday for UX designer role. Enjoyed discussing their product redesign plans. Want to restate my interest."
          value={context}
          onChange={(e) => setContext(e.target.value)}
          required
          rows={4}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Generating Follow-up..." : "Generate Follow-up"}
      </button>
    </form>
  );
};

/* ==========================================================================
   9. Translation
   ========================================================================== */
export const TranslatePage: React.FC<FeatureFormProps> = ({
  setSubject, setContent, setCustomOutput, isLoading, setIsLoading, setError
}) => {
  const [emailContent, setEmailContent] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailContent) {
      setError("Please paste the email content to translate.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setCustomOutput(null);
    try {
      const result = await api.translateEmail({ email_content: emailContent, target_language: targetLanguage });
      setSubject(result.subject);
      setContent(result.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to translate email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Languages className="w-5 h-5 text-violet-500" />
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Translate Email</h3>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Email Text</label>
        <textarea
          placeholder="Paste email text here..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          required
          rows={6}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none leading-relaxed"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-slate-400">Target Language</label>
        <select
          value={targetLanguage}
          onChange={(e) => setTargetLanguage(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
        >
          {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-lg shadow-violet-660/15 transition-all disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? "Translating..." : "Translate Email"}
      </button>
    </form>
  );
};
