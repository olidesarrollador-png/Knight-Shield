export enum AppMode {
  CHAT = 'CHAT',
  VIDEO = 'VIDEO',
  POSTS = 'POSTS',
  EDITOR = 'EDITOR',
  VOICE = 'VOICE',
  SETTINGS = 'SETTINGS',
  SERVICES = 'SERVICES',
}

export enum ModelType {
  GEMINI_2_0_FLASH = 'gemini-2.0-flash-exp',
  GEMINI_2_5_FLASH = 'gemini-2.5-flash',
  GEMINI_3_PRO = 'gemini-3-pro-preview',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  groundingUrls?: Array<{ uri: string; title: string }>;
  timestamp: number;
  image?: string; // base64
  audio?: string; // base64
}

export interface VideoGenerationConfig {
  prompt: string;
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}

export interface GeneratedVideo {
  uri: string;
  mimeType: string;
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
}

export type ThemeColor = 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'red';

export type PlanId = 'GO' | 'STUDENT' | 'GOLDEN' | 'FAMILY' | 'DEVELOPER' | 'CREATOR' | 'BUSINESS' | 'CINEMATIC' | 'ULTIMATE' | 'AGENCY' | 'GOD_MODE';

// Augment window for the AI Studio key selection
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}