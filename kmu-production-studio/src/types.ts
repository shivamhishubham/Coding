/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TopicCategory {
  ANCIENT_CIVILIZATIONS = "ANCIENT_CIVILIZATIONS",
  ANCIENT_INDIA = "ANCIENT_INDIA",
  DARK_HISTORY = "DARK_HISTORY",
  GOVERNMENT_SECRETS = "GOVERNMENT_SECRETS",
  STRANGE_DISAPPEARANCES = "STRANGE_DISAPPEARANCES",
  SECRET_SOCIETIES = "SECRET_SOCIETIES",
  LOST_TECHNOLOGIES = "LOST_TECHNOLOGIES",
  HIDDEN_UNDERGROUND_PLACES = "HIDDEN_UNDERGROUND_PLACES",
  COLD_WAR_MYSTERIES = "COLD_WAR_MYSTERIES",
  MYSTERIOUS_MAPS = "MYSTERIOUS_MAPS",
}

export enum CpmLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  ULTRA = "ULTRA",
}

export enum PriorityLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum ScriptType {
  NETFLIX_4_BEAT = "NETFLIX_4_BEAT",
  MR_BALLEN_METHOD = "MR_BALLEN_METHOD",
  HITCHCOCK_SUSPENSE = "HITCHCOCK_SUSPENSE",
}

export enum ProductionStage {
  IDEATION = "IDEATION",
  RESEARCH = "RESEARCH",
  SCRIPTING = "SCRIPTING",
  VOICEOVER = "VOICEOVER",
  EDITING = "EDITING",
  THUMBNAIL = "THUMBNAIL",
  READY_TO_UPLOAD = "READY_TO_UPLOAD",
  PUBLISHED = "PUBLISHED",
}

export interface User {
  id: string;
  name: string | null;
  email: string;
  password?: string; // Opted hashed password string
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
  userId: string;
}

export interface YoutubeChannel {
  id: string;
  workspaceId: string;
  youtubeChannelId: string;
  title: string;
  customUrl: string | null;
  thumbnailUrl: string | null;
  description: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  tokenExpiry: string | null;
  scopes: string[];
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  clientId?: string | null;
  clientSecret?: string | null;
  youtubeApiKey?: string | null;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NicheGuideline {
  id: string;
  workspaceId: string;
  topicTitle: string;
  markdownBody: string;
  updatedAt: string;
}

export interface TopicDatabase {
  id: string;
  workspaceId: string;
  category: TopicCategory;
  title: string;
  viralityScore: number;
  cpmLevel: CpmLevel;
  priorityRating: PriorityLevel;
  emotionType: string;
  isConverted: boolean;
}

export interface VideoProject {
  id: string;
  workspaceId: string;
  topicId: string | null;
  title: string;
  uploadOrder: number;
  stage: ProductionStage;
  hookText: string | null;
  midVideoHook: string | null;
  endingNarration: string | null;
  finalLine: string | null;
  scriptContent: string | null;
  scriptStructure: ScriptType;
  tensionPoints: number[] | null; // represented as list of timestamps/tension percentages
  audioTrackUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  tagGroups: string[];
  thumbnailUrl: string | null;
  youtubeChannelId: string | null;
  youtubeVideoId: string | null;
  uploadStatus: string | null; // NOT_UPLOADED, PROCESSING, COMPLETED, FAILED
  privacyStatus: string | null; // PUBLIC, PRIVATE, UNLISTED
  apiLikes: number;
  apiComments: number;
  apiViews: number;
  publishedAt: string | null;
  views: number;
  ctr: number;
  retentionRate: number;
  rpm: number;
  earnings: number;
}

export interface VisualAsset {
  id: string;
  videoProjectId: string;
  sourcePlatform: string;
  fileUrl: string;
}

export interface AiPromptLog {
  id: string;
  videoProjectId: string;
  targetEngine: string;
  promptText: string;
  outputSummary: string | null;
}

export interface ProductionTool {
  id: string;
  workspaceId: string;
  name: string;
  purpose: string;
  monthlyCost: number;
  billingDate: string | null;
}

export interface GrowthMilestone {
  id: string;
  workspaceId: string;
  title: string;
  achievedAt: string | null;
}

export interface CompetitorIntel {
  id: string;
  workspaceId: string;
  channelName: string;
  strengths: string[];
  weaknesses: string[];
  kmuAdvantage: string;
}

export interface FinancialMetric {
  id: string;
  workspaceId: string;
  month: string;
  revenue: number;
  expenses: number;
}

export interface ServerState {
  users: User[];
  workspaces: Workspace[];
  youtubeChannels: YoutubeChannel[];
  nicheGuidelines: NicheGuideline[];
  topics: TopicDatabase[];
  videos: VideoProject[];
  visualAssets: VisualAsset[];
  aiPrompts: AiPromptLog[];
  productionTools: ProductionTool[];
  growthMilestones: GrowthMilestone[];
  competitors: CompetitorIntel[];
  financials: FinancialMetric[];
  sqlLogs: string[];
}
