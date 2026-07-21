import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Settings {
  selected_model: string;
  temperature: number;
  max_tokens: number;
  theme: string;
  default_tone: string;
}

export interface AvailableModel {
  id: string;
  name: string;
  downloaded: boolean;
}

export interface SettingsResponse {
  settings: Settings & { id: number };
  available_models: AvailableModel[];
  ollama_connected: boolean;
}

export interface HistoryItem {
  id: number;
  feature: string;
  prompt_input: string;
  output_content: string;
  created_at: string;
  is_favorite: boolean;
  model_used: string;
  subject?: string;
}

export interface EmailOutput {
  subject: string;
  content: string;
}

export interface SummaryOutput {
  summary: string;
  key_points: string[];
  action_items: string[];
  deadlines: string[];
}

export interface SubjectLineSuggestion {
  subject: string;
  effectiveness: number;
  reason: string;
}

export interface AnalysisOutput {
  readability_score: number;
  readability_label: string;
  estimated_reading_time: string;
  character_count: number;
  word_count: number;
  spam_words_detected: string[];
  spam_score: number;
  suggestions: string[];
}

export interface Template {
  id: string;
  category: string;
  title: string;
  subject: string;
  body: string;
}

export const api = {
  // Settings
  async getSettings(): Promise<SettingsResponse> {
    const res = await client.get<SettingsResponse>('/api/settings');
    return res.data;
  },

  async updateSettings(settings: Settings): Promise<Settings> {
    const res = await client.put<Settings>('/api/settings', settings);
    return res.data;
  },

  // History
  async getHistory(search?: string, isFavorite?: boolean): Promise<HistoryItem[]> {
    const params: Record<string, any> = {};
    if (search) params.search = search;
    if (isFavorite !== undefined) params.is_favorite = isFavorite;
    const res = await client.get<HistoryItem[]>('/api/history', { params });
    return res.data;
  },

  async toggleFavorite(id: number, isFavorite: boolean): Promise<HistoryItem> {
    const res = await client.put<HistoryItem>(`/api/history/${id}`, { is_favorite: isFavorite });
    return res.data;
  },

  async deleteHistory(id: number): Promise<{ status: string; message: string }> {
    const res = await client.delete<{ status: string; message: string }>(`/api/history/${id}`);
    return res.data;
  },

  // Templates
  async getTemplates(): Promise<Template[]> {
    const res = await client.get<Template[]>('/api/email/templates');
    return res.data;
  },

  // Email Tasks
  async generateEmail(params: {
    purpose: string;
    recipient: string;
    context: string;
    tone: string;
    length: string;
  }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/generate', params);
    return res.data;
  },

  async replyEmail(params: {
    original_email: string;
    response_context: string;
    tone: string;
    length: string;
  }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/reply', params);
    return res.data;
  },

  async rewriteEmail(params: {
    email_content: string;
    style: string;
  }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/rewrite', params);
    return res.data;
  },

  async checkGrammar(params: { email_content: string }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/grammar', params);
    return res.data;
  },

  async convertTone(params: { email_content: string; tone: string }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/tone', params);
    return res.data;
  },

  async summarizeEmail(params: { email_content: string }): Promise<SummaryOutput> {
    const res = await client.post<SummaryOutput>('/api/email/summarize', params);
    return res.data;
  },

  async generateSubjectLines(params: { email_content: string }): Promise<{ suggestions: SubjectLineSuggestion[] }> {
    const res = await client.post<{ suggestions: SubjectLineSuggestion[] }>('/api/email/subject-lines', params);
    return res.data;
  },

  async generateFollowUp(params: {
    follow_up_type: string;
    context: string;
    recipient: string;
    sender: string;
  }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/follow-up', params);
    return res.data;
  },

  async translateEmail(params: { email_content: string; target_language: string }): Promise<EmailOutput> {
    const res = await client.post<EmailOutput>('/api/email/translate', params);
    return res.data;
  },

  async analyzeEmail(emailContent: string): Promise<AnalysisOutput> {
    const res = await client.post<AnalysisOutput>('/api/email/analyze', { email_content: emailContent });
    return res.data;
  },

  // Export File (Triggers browser download)
  async exportEmail(emailContent: string, subject: string, format: 'txt' | 'pdf' | 'docx') {
    const res = await client.post('/api/email/export', {
      email_content: emailContent,
      subject,
      export_format: format,
    }, { responseType: 'blob' });

    // Create file link and trigger download
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    
    let extension = 'txt';
    if (format === 'pdf') extension = 'pdf';
    if (format === 'docx') extension = 'docx';
    
    link.setAttribute('download', `${subject.replace(/\s+/g, '_') || 'email'}.${extension}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
