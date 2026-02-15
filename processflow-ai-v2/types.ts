export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  PROCESS_MINER = 'PROCESS_MINER',
  CHAT = 'CHAT',
  IMAGE_STUDIO = 'IMAGE_STUDIO',
  LIVE_VOICE = 'LIVE_VOICE',
  HELP = 'HELP'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  sources?: Array<{ title: string; uri: string }>;
  images?: string[]; // Base64 strings
}

export enum ModelType {
  FAST = 'gemini-flash-lite-latest',
  SMART = 'gemini-3-flash-preview', 
  SEARCH = 'gemini-3-flash-preview',
  THINKING = 'gemini-3-pro-preview', 
  IMAGE_GEN = 'gemini-2.5-flash-image',
  VISION = 'gemini-3-flash-preview', 
  TTS = 'gemini-2.5-flash-preview-tts'
}

export interface GeneratedImage {
  url: string;
  prompt: string;
}

export interface ImageConfigOptions {
  aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
  size: '1K' | '2K' | '4K';
}

export interface UserProfile {
  name: string;
  role: string;
  industry: string;
  expertiseLevel: 'Junior' | 'Senior' | 'Expert';
  preferredLanguage: string;
}

export const INDUSTRIES = [
  'Manufacturing',
  'Finance & Banking',
  'Healthcare',
  'Retail & E-commerce',
  'Logistics & Supply Chain',
  'Information Technology',
  'Energy & Utilities',
  'Consulting'
];