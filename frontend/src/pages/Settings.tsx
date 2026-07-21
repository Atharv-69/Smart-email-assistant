import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, RefreshCw, CheckCircle2, Info } from 'lucide-react';
import { api } from '../services/api';
import type { Settings as SettingsType, AvailableModel } from '../services/api';

interface SettingsProps {
  onSettingsUpdated: () => void;
}

export const SettingsPage: React.FC<SettingsProps> = ({ onSettingsUpdated }) => {
  const [settings, setSettings] = useState<SettingsType>({
    selected_model: 'llama3.2:3b',
    temperature: 0.7,
    max_tokens: 2048,
    theme: 'dark',
    default_tone: 'professional'
  });
  
  const [availableModels, setAvailableModels] = useState<AvailableModel[]>([]);
  const [ollamaConnected, setOllamaConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSettings();
      setSettings(data.settings);
      setAvailableModels(data.available_models);
      setOllamaConnected(data.ollama_connected);
    } catch (err) {
      console.error(err);
      setError("Failed to communicate with local FastAPI server. Ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      await api.updateSettings(settings);
      setSaveSuccess(true);
      onSettingsUpdated();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Server Status Header */}
      {!ollamaConnected && (
        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl text-amber-600 dark:text-amber-400">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Ollama Local Server Unreachable or Models Missing</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              We couldn't detect any active models in your local Ollama installation. Please ensure that:
            </p>
            <ul className="list-disc pl-4 text-xs mt-1.5 space-y-1 text-slate-600 dark:text-slate-400">
              <li>Ollama is running on your computer.</li>
              <li>You have pulled your selected model. Open a terminal and run: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded font-mono text-violet-500">ollama pull llama3.2:3b</code></li>
            </ul>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl text-rose-500 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xl shadow-slate-100/10 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white">Configuration Panel</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Control the AI completion temperature, default styles, and local model bindings.</p>
          </div>
          <button 
            type="button" 
            onClick={fetchSettings}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            title="Refresh Ollama tags"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Model Selection */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Selected Ollama Model</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {availableModels.map((model) => (
              <button
                type="button"
                key={model.id}
                onClick={() => setSettings({ ...settings, selected_model: model.id })}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between h-24 transition-all duration-200 ${
                  settings.selected_model === model.id
                    ? 'border-violet-600 bg-violet-600/5 ring-2 ring-violet-500/15'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-start justify-between w-full">
                  <span className="font-semibold text-sm text-slate-800 dark:text-white">{model.name}</span>
                  {settings.selected_model === model.id && (
                    <span className="w-2 h-2 rounded-full bg-violet-600"></span>
                  )}
                </div>
                
                <div className="flex items-center gap-1.5 mt-auto">
                  <div className={`w-2 h-2 rounded-full ${model.downloaded ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'}`}></div>
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                    {model.downloaded ? 'Downloaded' : 'Not Pulled'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Slider Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Temperature */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Temperature: <span className="text-violet-500 font-semibold">{settings.temperature}</span></label>
              <span className="text-[10px] text-slate-400 font-medium">Creative (1.0) vs. Precise (0.2)</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.5"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600 focus:outline-none"
            />
          </div>

          {/* Max Tokens */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Max Output Length (Tokens)</label>
            <input
              type="number"
              min="128"
              max="4096"
              step="128"
              value={settings.max_tokens}
              onChange={(e) => setSettings({ ...settings, max_tokens: parseInt(e.target.value) })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Default Tone */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Default Writing Tone</label>
            <select
              value={settings.default_tone}
              onChange={(e) => setSettings({ ...settings, default_tone: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
            >
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="formal">Formal</option>
              <option value="confident">Confident</option>
              <option value="apologetic">Apologetic</option>
              <option value="executive">Executive</option>
            </select>
          </div>
          
          {/* System Mode */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">System Design Mode</label>
            <select
              value={settings.theme}
              onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
            >
              <option value="dark">Dark Theme</option>
              <option value="light">Light Theme</option>
            </select>
          </div>
        </div>

        {/* Info Banner */}
        <div className="flex gap-2.5 p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-xl text-slate-500 text-xs">
          <Info className="w-4.5 h-4.5 shrink-0 text-violet-500" />
          <p className="leading-relaxed">
            All generation parameters are enforced server-side. Lower temperature parameters yield more stable and concise email outputs, while values above 0.8 increase prose creativity.
          </p>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-500 font-semibold bg-emerald-500/15 px-3 py-1.5 rounded-lg border border-emerald-500/10">
                <CheckCircle2 className="w-4 h-4" />
                Settings saved successfully!
              </span>
            )}
          </div>
          
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/15 transition-all duration-200 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
