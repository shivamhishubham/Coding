/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type JobStatus = 'idle' | 'analyzing' | 'matching_assets' | 'assembling' | 'rendering' | 'completed' | 'failed';

export interface Scene {
  id: string;
  number: number;
  text: string;
  duration: number; // in seconds
  keywords: string[];
  matchedFootageUrl: string;
  vibeDescription: string;
  transition: 'fade' | 'slide' | 'zoom' | 'none';
}

export interface SubtitleItem {
  id: string;
  text: string;
  start: number; // in seconds
  end: number; // in seconds
}

export interface VideoJob {
  id: string;
  title: string;
  script: string;
  hasVoiceover: boolean;
  voiceoverUrl?: string;
  selectedVoiceId?: string; // e.g. Kore, Puck, Charon (prebuilt Gemini TTS voices!)
  orientation: 'landscape' | 'portrait';
  scenes: Scene[];
  subtitles: SubtitleItem[];
  progress: number;
  status: JobStatus;
  step: string;
  error?: string;
  createdAt: string;
  outputVideoUrl?: string;
}

export interface StockAsset {
  id: string;
  title: string;
  url: string;
  type: 'video' | 'image';
  category: string;
  duration?: number;
}
