/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from "zustand";
import { ServerState, TopicCategory, CpmLevel, PriorityLevel, VideoProject, TopicDatabase, ProductionTool, User, Workspace } from "./types";

interface StudioStore extends ServerState {
  isLoading: boolean;
  isCrunchingCron: boolean;
  isIngestingAI: boolean;
  activeChannelFilter: string; // Filter dashboard channels
  activeTab: string; // Active sidebar tab
  selectedVideoId: string | null; // Currently editing script in Suite
  selectedTopicForProject: TopicDatabase | null;
  error: string | null;

  // Multi-user & Workspace fields
  currentUser: User | null;
  currentWorkspace: Workspace | null;
  setCurrentUser: (user: User | null) => void;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  signUp: (name: string, email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  createWorkspace: (name: string) => Promise<{ success: boolean; workspace?: Workspace; error?: string }>;
  deleteWorkspace: (id: string) => Promise<{ success: boolean; error?: string }>;
  linkChannelWithKey: (apiKey: string, channelId: string) => Promise<{ success: boolean; error?: string }>;

  // Sync operations
  fetchState: () => Promise<void>;
  resetDatabase: () => Promise<void>;
  triggerCronjob: () => Promise<void>;
  syncChannel: (id: string) => Promise<void>;
  createChannel: (title: string, customUrl: string, subscriberCount: number) => Promise<void>;
  createTopic: (topic: Partial<TopicDatabase>) => Promise<void>;
  createTopicsBulk: (topics: Array<{ title: string; viralityScore?: number; cpmLevel?: string; priorityRating?: string; emotionType?: string } | string>, category: TopicCategory) => Promise<{ success: boolean; count: number }>;
  ingestTopics: (category: TopicCategory) => Promise<{ success: boolean; topicsCount: number; message?: string }>;
  convertTopic: (topicId: string, customTitle?: string) => Promise<void>;
  updateVideo: (id: string, payload: Partial<VideoProject>) => Promise<void>;
  generateScript: (id: string) => Promise<void>;
  uploadVideo: (id: string, privacyStatus: string, channelId?: string) => Promise<void>;
  createRealChannel: (channelData: any) => Promise<void>;
  uploadVideoReal: (id: string, privacyStatus: string, youtubeVideoId: string, youtubeChannelId: string) => Promise<void>;
  createTool: (name: string, purpose: string, monthlyCost: number) => Promise<void>;
  deleteTool: (id: string) => Promise<void>;
  createFinancial: (month: string, revenue: number, expenses: number) => Promise<void>;
  toggleMilestone: (id: string) => Promise<void>;
  createGuideline: (guideline: { topicTitle: string; markdownBody: string }) => Promise<void>;
  createCompetitor: (channelName: string, strengths: string[], weaknesses: string[], kmuAdvantage: string) => Promise<void>;
  
  // Local store mutations
  setActiveTab: (tab: string) => void;
  setSelectedVideoId: (id: string | null) => void;
  setActiveChannelFilter: (chId: string) => void;
  setSelectedTopicForProject: (topic: TopicDatabase | null) => void;
}

export const useStudioStore = create<StudioStore>((set, get) => ({
  users: [],
  workspaces: [],
  youtubeChannels: [],
  nicheGuidelines: [],
  topics: [],
  videos: [],
  visualAssets: [],
  aiPrompts: [],
  productionTools: [],
  growthMilestones: [],
  competitors: [],
  financials: [],
  sqlLogs: [],
  
  isLoading: false,
  isCrunchingCron: false,
  isIngestingAI: false,
  activeChannelFilter: "ALL",
  activeTab: "dashboard",
  selectedVideoId: null,
  selectedTopicForProject: null,
  error: null,

  // Initialize session state fields from secure client storage
  currentUser: JSON.parse(localStorage.getItem("kmu_user") || "null"),
  currentWorkspace: JSON.parse(localStorage.getItem("kmu_workspace") || "null"),

  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem("kmu_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("kmu_user");
    }
    set({ currentUser: user });
  },

  setCurrentWorkspace: (workspace) => {
    if (workspace) {
      localStorage.setItem("kmu_workspace", JSON.stringify(workspace));
    } else {
      localStorage.removeItem("kmu_workspace");
    }
    set({ currentWorkspace: workspace });
  },

  signUp: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Sign up failed");
      }
      get().setCurrentUser(data.user);
      get().setCurrentWorkspace(data.currentWorkspace);
      set({ isLoading: false });
      await get().fetchState();
      return { success: true };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, error: err.message };
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }
      get().setCurrentUser(data.user);
      get().setCurrentWorkspace(data.currentWorkspace);
      set({ isLoading: false });
      await get().fetchState();
      return { success: true };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, error: err.message };
    }
  },

  createWorkspace: async (name) => {
    set({ isLoading: true, error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const user = get().currentUser;
      if (user) headers["x-user-id"] = user.id;

      const res = await fetch("/api/workspaces/create", {
        method: "POST",
        headers,
        body: JSON.stringify({ name, userId: user?.id })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to establish a production studio workspace.");
      }
      get().setCurrentWorkspace(data);
      set({ isLoading: false });
      await get().fetchState();
      return { success: true, workspace: data };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, error: err.message };
    }
  },

  deleteWorkspace: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const user = get().currentUser;
      if (user) headers["x-user-id"] = user.id;

      const res = await fetch("/api/workspaces/delete", {
        method: "POST",
        headers,
        body: JSON.stringify({ id, userId: user?.id })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete the workspace.");
      }

      // Automatically fallback to another owned workspace or reset if we deleted the current active one
      const currentActive = get().currentWorkspace;
      let nextWs = currentActive;
      if (currentActive && currentActive.id === id) {
        const remaining = get().workspaces.filter(w => w.id !== id);
        nextWs = remaining.length > 0 ? remaining[0] : null;
        get().setCurrentWorkspace(nextWs);
      }

      set({ isLoading: false });
      await get().fetchState();
      return { success: true };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, error: err.message };
    }
  },

  linkChannelWithKey: async (apiKey, channelId) => {
    set({ isLoading: true, error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const ws = get().currentWorkspace;
      if (ws) headers["x-workspace-id"] = ws.id;

      const res = await fetch("/api/channels/link-with-key", {
        method: "POST",
        headers,
        body: JSON.stringify({ apiKey, channelId })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to connect YouTube Data API key.");
      }
      set({ isLoading: false });
      await get().fetchState();
      return { success: true };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, error: err.message };
    }
  },

  fetchState: async () => {
    set({ isLoading: true, error: null });
    try {
      const headers: Record<string, string> = {};
      const ws = get().currentWorkspace;
      const usr = get().currentUser;
      if (ws) headers["x-workspace-id"] = ws.id;
      if (usr) headers["x-user-id"] = usr.id;

      const res = await fetch("/api/db/state", { headers });
      if (!res.ok) throw new Error("Failed to pull PostgreSQL schema state");
      const data = await res.json();
      set({ ...data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  resetDatabase: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/db/reset", { method: "POST" });
      if (!res.ok) throw new Error("Database reset execution failed");
      const result = await res.json();
      if (result.status === "success") {
        set({ ...result.data, selectedVideoId: null, isLoading: false });
      }
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  triggerCronjob: async () => {
    set({ isCrunchingCron: true, error: null });
    try {
      const res = await fetch("/api/cron/trigger", { method: "POST" });
      if (!res.ok) throw new Error("Cron execution scheduler returned error");
      const data = await res.json();
      if (data.success) {
        set({ ...data.db, isCrunchingCron: false });
      }
    } catch (err: any) {
      set({ error: err.message, isCrunchingCron: false });
    }
  },

  syncChannel: async (id: string) => {
    set({ error: null });
    try {
      const res = await fetch(`/api/channels/${id}/sync`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to execute live YouTube API sync");
      const updatedChannel = await res.json();
      set((state) => ({
        youtubeChannels: state.youtubeChannels.map((c) => (c.id === id ? updatedChannel : c)),
      }));
      // Re-fetch entire state to capture cascaded database updates (views, financials)
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createChannel: async (title: string, customUrl: string, subscriberCount: number) => {
    set({ error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const ws = get().currentWorkspace;
      if (ws) headers["x-workspace-id"] = ws.id;

      const res = await fetch("/api/channels/create", {
        method: "POST",
        headers,
        body: JSON.stringify({ title, customUrl, subscriberCount }),
      });
      if (!res.ok) throw new Error("Authorization OAuth credential generation failed");
      const newChannel = await res.json();
      set((state) => ({
        youtubeChannels: [...state.youtubeChannels, newChannel],
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createTopic: async (topic: Partial<TopicDatabase>) => {
    set({ error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const ws = get().currentWorkspace;
      if (ws) headers["x-workspace-id"] = ws.id;

      const res = await fetch("/api/topics/create", {
        method: "POST",
        headers,
        body: JSON.stringify(topic),
      });
      if (!res.ok) throw new Error("Failed to insert topic entry");
      const newTopic = await res.json();
      set((state) => ({
        topics: [...state.topics, newTopic],
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createTopicsBulk: async (topics, category) => {
    set({ error: null, isLoading: true });
    try {
      const res = await fetch("/api/topics/bulk-create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topics, category }),
      });
      if (!res.ok) throw new Error("Failed to batch insert topic entries");
      const data = await res.json();
      await get().fetchState();
      set({ isLoading: false });
      return { success: true, count: data.count };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, count: 0 };
    }
  },

  ingestTopics: async (category: TopicCategory) => {
    set({ isIngestingAI: true, error: null });
    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      });
      if (!res.ok) throw new Error("AI ingestion client failed to process request");
      const data = await res.json();
      await get().fetchState();
      set({ isIngestingAI: false });
      return { 
        success: true, 
        topicsCount: data.topics?.length || 0,
        message: data.message
      };
    } catch (err: any) {
      set({ error: err.message, isIngestingAI: false });
      return { success: false, topicsCount: 0 };
    }
  },

  convertTopic: async (topicId: string, customTitle?: string) => {
    set({ error: null });
    try {
      const res = await fetch("/api/topics/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId, customTitle }),
      });
      if (!res.ok) throw new Error("Conversion mapping to production node failed");
      const newVideo = await res.json();
      set((state) => ({
        videos: [...state.videos, newVideo],
        topics: state.topics.map((t) => (t.id === topicId ? { ...t, isConverted: true } : t)),
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  updateVideo: async (id: string, payload: Partial<VideoProject>) => {
    try {
      const res = await fetch(`/api/videos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Prisma mutation execution failed");
      const updatedVideo = await res.json();
      set((state) => ({
        videos: state.videos.map((v) => (v.id === id ? updatedVideo : v)),
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  generateScript: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`/api/videos/${id}/generate-script`, { method: "POST" });
      if (!res.ok) throw new Error("AI studio scriptwriter engine returned error status");
      const data = await res.json();
      if (data.success) {
        set((state) => ({
          videos: state.videos.map((v) => (v.id === id ? data.video : v)),
        }));
      }
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  uploadVideo: async (id: string, privacyStatus: string, channelId?: string) => {
    set({ error: null });
    try {
      const res = await fetch(`/api/videos/${id}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ privacyStatus, channelId }),
      });
      if (!res.ok) throw new Error("Simulated YouTube Data API upload rejected");
      const updatedVideo = await res.json();
      set((state) => ({
        videos: state.videos.map((v) => (v.id === id ? updatedVideo : v)),
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createRealChannel: async (channelData: any) => {
    set({ error: null });
    try {
      const res = await fetch("/api/channels/create-real", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(channelData),
      });
      if (!res.ok) throw new Error("Failed to sync authentic Google channel with workspace local ledger");
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  uploadVideoReal: async (id: string, privacyStatus: string, youtubeVideoId: string, youtubeChannelId: string) => {
    set({ error: null });
    try {
      const res = await fetch(`/api/videos/${id}/upload-real`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ privacyStatus, youtubeVideoId, youtubeChannelId }),
      });
      if (!res.ok) throw new Error("Failed to commit final YouTube publication to database schema");
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createTool: async (name: string, purpose: string, monthlyCost: number) => {
    set({ error: null });
    try {
      const res = await fetch("/api/tools/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, purpose, monthlyCost }),
      });
      if (!res.ok) throw new Error("Failed to insert tool record");
      const newTool = await res.json();
      set((state) => ({
        productionTools: [...state.productionTools, newTool],
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  deleteTool: async (id: string) => {
    set({ error: null });
    try {
      const res = await fetch(`/api/tools/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete tool row");
      set((state) => ({
        productionTools: state.productionTools.filter((t) => t.id !== id),
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createFinancial: async (month: string, revenue: number, expenses: number) => {
    set({ error: null });
    try {
      const res = await fetch("/api/financials/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, revenue, expenses }),
      });
      if (!res.ok) throw new Error("Financial report generation aborted");
      const newFin = await res.json();
      set((state) => ({
        financials: [...state.financials, newFin],
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  toggleMilestone: async (id: string) => {
    try {
      const res = await fetch("/api/milestones/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Failed to write milestone state");
      const updatedMilestone = await res.json();
      set((state) => ({
        growthMilestones: state.growthMilestones.map((m) => (m.id === id ? updatedMilestone : m)),
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createCompetitor: async (channelName: string, strengths: string[], weaknesses: string[], kmuAdvantage: string) => {
    set({ error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const ws = get().currentWorkspace;
      if (ws) headers["x-workspace-id"] = ws.id;

      const res = await fetch("/api/competitors/create", {
        method: "POST",
        headers,
        body: JSON.stringify({ channelName, strengths, weaknesses, kmuAdvantage }),
      });
      if (!res.ok) throw new Error("Failed to append competitive intelligence matrix");
      const newComp = await res.json();
      set((state) => ({
        competitors: [...state.competitors, newComp],
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createGuideline: async (guideline: { topicTitle: string; markdownBody: string }) => {
    set({ error: null });
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const ws = get().currentWorkspace;
      if (ws) headers["x-workspace-id"] = ws.id;

      const res = await fetch("/api/guidelines/create", {
        method: "POST",
        headers,
        body: JSON.stringify(guideline),
      });
      if (!res.ok) throw new Error("Failed to insert niche blueprint rule");
      const newGuideline = await res.json();
      set((state) => ({
        nicheGuidelines: [...state.nicheGuidelines, newGuideline],
      }));
      await get().fetchState();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  setActiveTab: (tab: string) => set({ activeTab: tab }),
  setSelectedVideoId: (id: string | null) => set({ selectedVideoId: id }),
  setActiveChannelFilter: (chId: string) => set({ activeChannelFilter: chId }),
  setSelectedTopicForProject: (topic: TopicDatabase | null) => set({ selectedTopicForProject: topic }),
}));
