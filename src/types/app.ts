import type { EmotionStateId, ResponseTone } from '../utils/sentiment';
import type { MemoryItem } from '../utils/memory';

export type AppView =
  | 'landing'
  | 'dashboard'
  | 'chat'
  | 'voice'
  | 'memory'
  | 'emotions'
  | 'history'
  | 'code'
  | 'profile'
  | 'settings'
  | 'admin'
  | 'source';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emotionState?: EmotionStateId;
  memoriesUsed?: string[];
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  contextType: 'chat' | 'voice' | 'code';
  codeLanguage?: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface EmotionSettings {
  activeState: EmotionStateId;
  responseTone: ResponseTone;
  intensity: number;
  autoSentimentDetect: boolean;
  showEmotionIndicator: boolean;
  avatarGlowSync: boolean;
}

export interface VoiceSettings {
  language: 'en-US' | 'en-IN' | 'hi-IN';
  voiceName: string;
  speechRate: number;
  speechPitch: number;
  autoSpeakReplies: boolean;
  muted: boolean;
}

export interface UserPreferences {
  displayName: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  preferredLanguage: 'en' | 'hi';
  theme: 'dark' | 'light';
  saveConversations: boolean;
  memoryEnabled: boolean;
  reducedMotion: boolean;
  defaultCodeLanguage: string;
}

export interface AdminUserRecord {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  lastLoginAt: string;
}

export interface AdminAuditLog {
  id: number;
  timeUtc: string;
  admin: string;
  action: string;
  summary: string;
}

export interface AdminSettings {
  aiProvider: 'ollama' | 'openai_compat' | 'disabled';
  ollamaBaseUrl: string;
  ollamaModel: string;
  openaiCompatBaseUrl: string;
  openaiCompatModel: string;
  memoryRetentionDays: number;
  maxMemoriesPerUser: number;
  defaultEmotionState: EmotionStateId;
  maintenanceMode: boolean;
  allowPublicRegistration: boolean;
}

export interface ShadixState {
  user: UserPreferences;
  authenticated: boolean;
  conversations: Conversation[];
  activeConversationId: string | null;
  memories: MemoryItem[];
  emotion: EmotionSettings;
  voice: VoiceSettings;
  adminSettings: AdminSettings;
  adminUsers: AdminUserRecord[];
  adminLogs: AdminAuditLog[];
}
