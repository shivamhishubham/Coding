/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useStudioStore } from "./store";
import { PrismaConsole } from "./components/PrismaConsole";
import { Dashboard } from "./components/Dashboard";
import { TopicIngest } from "./components/TopicIngest";
import { VideoPipeline } from "./components/VideoPipeline";
import { ScriptwriterStudio } from "./components/ScriptwriterStudio";
import { CompetitorBoard } from "./components/CompetitorBoard";
import WorkspaceManager from "./components/WorkspaceManager";
import { 
  TopicCategory, CpmLevel, PriorityLevel, ProductionStage 
} from "./types";
import {
  LayoutDashboard, Lightbulb, Workflow, PenTool, TrendingUp, Database,
  Play, RefreshCw, AlertCircle, Layers, Info, Globe, LogOut, Plus, Key, UserPlus, Lock
} from "lucide-react";
import { auth, provider, signInWithPopup, fetchYouTubeChannels, GoogleAuthProvider } from "./lib/firebase";

export default function App() {
  const store = useStudioStore();

  // Google Sign-In with YouTube scopes integration state
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  // Custom Developer OAuth Client credentials state
  const [customClientId, setCustomClientId] = useState("");
  const [customClientSecret, setCustomClientSecret] = useState("");

  // Custom YouTube Data API Key integration state
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [channelIdInput, setChannelIdInput] = useState("");
  const [isApiKeyLoading, setIsApiKeyLoading] = useState(false);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);

  // User Auth states
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  // Custom workspace creation states
  const [dialogWorkspaceOpen, setDialogWorkspaceOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");

  const handleLinkWithApiKey = async () => {
    if (!apiKeyInput || !channelIdInput) {
      alert("Please provide both your custom YouTube Data API Key and public YouTube Channel ID.");
      return;
    }
    setIsApiKeyLoading(true);
    setApiKeyError(null);
    try {
      const res = await store.linkChannelWithKey(apiKeyInput, channelIdInput);
      if (res.success) {
        alert("Your custom YouTube Data API Key channel has been connected successfully!");
        setApiKeyInput("");
        setChannelIdInput("");
        setDialogChannelOpen(false);
      } else {
        throw new Error(res.error || "Failed to link channel. Please check that the key matches standard public constraints.");
      }
    } catch (err: any) {
      setApiKeyError(err.message || "Failed to link YouTube API Key channel.");
    } finally {
      setIsApiKeyLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authEmail || !authPassword) {
      setAuthError("Email and Password are required");
      return;
    }
    if (isSignUp && !authName) {
      setAuthError("Name is required for sign up");
      return;
    }
    
    try {
      if (isSignUp) {
        const res = await store.signUp(authName, authEmail, authPassword);
        if (!res.success) throw new Error(res.error || "Failed to sign up");
      } else {
        const res = await store.login(authEmail, authPassword);
        if (!res.success) throw new Error(res.error || "Failed to sign in");
      }
    } catch (err: any) {
      setAuthError(err.message || "Authentication failed");
    }
  };

  const handleCreateWorkspaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName) {
      alert("Please enter a workspace name");
      return;
    }
    try {
      const res = await store.createWorkspace(newWorkspaceName);
      if (res.success) {
        alert(`Workspace "${newWorkspaceName}" created and activated!`);
        setNewWorkspaceName("");
        setDialogWorkspaceOpen(false);
      } else {
        throw new Error(res.error || "Failure creating workspace");
      }
    } catch (err: any) {
      alert(err.message || "Failed to create workspace");
    }
  };

  const handleCustomGoogleConnection = async () => {
    if (!customClientId || !customClientSecret) {
      alert("Please designate both a Google Client ID and a Google Client Secret first.");
      return;
    }
    setIsGoogleLoading(true);
    setGoogleError(null);
    try {
      const redirectUri = `${window.location.protocol}//${window.location.host}/auth/callback`;
      const res = await fetch("/api/auth/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: customClientId,
          clientSecret: customClientSecret,
          redirectUri
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate authentic Google Authorization URI.");
      }
      const data = await res.json();
      
      const width = 600;
      const height = 650;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const oauthPopup = window.open(
        data.url,
        "GoogleOAuthCustom",
        `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes`
      );

      const msgListener = (event: MessageEvent) => {
        if (event.data && event.data.type === 'OAUTH_AUTH_SUCCESS') {
          store.fetchState();
          setIsGoogleLoading(false);
          setDialogChannelOpen(false);
          setCustomClientId("");
          setCustomClientSecret("");
          alert("Your custom Google Developer channel has been linked successfully!");
          window.removeEventListener('message', msgListener);
        }
      };
      window.addEventListener('message', msgListener);

    } catch (err: any) {
      console.error(err);
      setGoogleError(err.message || "Failed to initiate custom Google OAuth flow.");
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleChannelConnection = async () => {
    setIsGoogleLoading(true);
    setGoogleError(null);
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential || !credential.accessToken) {
        throw new Error("Could not acquire Google OAuth Access Token. Please verify authorization.");
      }
      
      const channelsData = await fetchYouTubeChannels(credential.accessToken);
      if (!channelsData.items || channelsData.items.length === 0) {
        alert("Authentication successful, but we didn't discover any active YouTube channels on this Google account. Activating a starter channel integrated with active live OAuth credentials!");
        await store.createRealChannel({
          youtubeChannelId: "UC_starter_" + Math.random().toString(36).substr(2, 5),
          title: result.user.displayName || "Solo Creator Station",
          customUrl: "@" + (result.user.displayName || "creative").toLowerCase().replace(/\s+/g, ""),
          thumbnailUrl: result.user.photoURL || null,
          description: "Full-scale live channel synced with active YouTube tokens.",
          accessToken: credential.accessToken,
          scopes: ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
        });
      } else {
        for (const item of channelsData.items) {
          await store.createRealChannel({
            youtubeChannelId: item.id,
            title: item.snippet.title,
            customUrl: item.snippet.customUrl || null,
            thumbnailUrl: item.snippet.thumbnails?.default?.url || null,
            description: item.snippet.description || "Active integrated YouTube Channel",
            accessToken: credential.accessToken,
            subscriberCount: Number(item.statistics?.subscriberCount) || 0,
            viewCount: Number(item.statistics?.viewCount) || 0,
            videoCount: Number(item.statistics?.videoCount) || 0,
            scopes: ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
          });
        }
        alert(`Integrated ${channelsData.items.length} YouTube Channel(s) successfully!`);
      }
      setDialogChannelOpen(false);
    } catch (err: any) {
      console.error(err);
      setGoogleError(err.message || "Failed to establish YouTube sync connection.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Dialog visual overlay toggles
  const [dialogChannelOpen, setDialogChannelOpen] = useState(false);
  const [dialogTopicOpen, setDialogTopicOpen] = useState(false);
  const [dialogToolOpen, setDialogToolOpen] = useState(false);
  const [dialogCompOpen, setDialogCompOpen] = useState(false);
  const [dialogFinOpen, setDialogFinOpen] = useState(false);

  // Modal forms configurations
  const [newChan, setNewChan] = useState({ title: "", customUrl: "", subs: 1200 });
  const [newUserTopic, setNewUserTopic] = useState({
    title: "",
    category: TopicCategory.ANCIENT_CIVILIZATIONS,
    cpm: CpmLevel.HIGH,
    priority: PriorityLevel.MEDIUM,
    emotion: "Deep Mystery"
  });
  const [newTool, setNewTool] = useState({ name: "", purpose: "", cost: 15.0 });
  const [newComp, setNewComp] = useState({ channelName: "", strengths: "", weaknesses: "", advantage: "" });
  const [newFin, setNewFin] = useState({ month: "", revenue: 1500, expenses: 100 });

  // Load state on initial assembly
  useEffect(() => {
    store.fetchState();
  }, []);

  if (!store.currentUser) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-100 flex items-center justify-center p-4 font-sans selection:bg-blue-650 selection:text-white">
        <div className="max-w-md w-full bg-[#1e293b]/70 border border-slate-700/85 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg">
              <Layers className="w-6 h-6 text-white animate-pulse" />
            </div>
            <h1 className="text-2xl font-display font-semibold tracking-tight text-white mb-1">KMU Production Studio</h1>
            <p className="text-xs text-slate-400">
              {isSignUp ? "Register a free account to discover high CPM niches" : "Authorize your YouTube automation session"}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authError && (
              <div className="p-3 bg-rose-950/40 border border-rose-800/80 text-rose-300 text-[11px] rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-450" />
                <span>{authError}</span>
              </div>
            )}

            {isSignUp && (
              <div>
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-1">Creator Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0f172a]/60 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-semibold"
                />
              </div>
            )}

            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#0f172a]/60 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-1">Password Identifier</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-3 py-2 bg-[#0f172a]/60 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 shadow-lg transition"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isSignUp ? "Establish My Studio Workspace" : "Access Console"}</span>
            </button>
          </form>

          <div className="relative flex py-1.5 items-center text-slate-600">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-3 text-[9px] font-mono uppercase text-slate-550">Choice Pathway</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setAuthError(null);
              }}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium transition"
            >
              {isSignUp ? "Already registered? Login here" : "Need an account? Sign Up free"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* Floating Network Background Cron Updates */}
      {store.isCrunchingCron && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center space-x-2 animate-bounce select-none">
          <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
          <span className="font-mono text-xs">CRONJOB ACTIVE: Simulating YouTube metrics & CPM...</span>
        </div>
      )}

      {/* Top Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-lg text-slate-900 tracking-tight flex items-center">
              KMU Production Studio
              <span className="ml-2 px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-700 text-[10px] uppercase font-bold tracking-wider">
                Prisma Engine v1
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 font-mono tracking-wide">
              POSTGRESQL INSTANCE // SHUBHAM'S WORKSPACE
            </p>
          </div>
        </div>

        {/* Global actions row */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              store.triggerCronjob();
            }}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white border border-emerald-700 text-xs font-semibold hover:bg-emerald-500 transition-all flex items-center space-x-2 shadow-xs cursor-pointer"
            title="Schedules a mock cron action updating subscription, viewership and revenue logs."
          >
            <Play className="w-3.5 h-3.5" />
            <span>Trigger Cron Job (A/B Sync)</span>
          </button>

          <button
            onClick={() => {
              if (confirm("Are you sure you want to drop all tables and seed fresh KMU entries?")) {
                store.resetDatabase();
              }
            }}
            className="px-3 py-2 rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 text-xs font-medium transition-all cursor-pointer"
          >
            Reset SQLite/Postgres DB
          </button>
        </div>
      </header>

      {/* Primary Split View Grid */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4 shrink-0 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Active Namespace Info */}
            <div>
              <div className="flex items-center justify-between px-3 mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider block">
                  Active Namespace
                </span>
                <button
                  onClick={() => setDialogWorkspaceOpen(true)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-blue-600 transition"
                  title="Deploy a brand new production studio workspace"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 mx-1 space-y-1.5 shadow-2xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></div>
                  <select
                    value={store.currentWorkspace?.id || ""}
                    onChange={(e) => {
                      const found = store.workspaces.find((w) => w.id === e.target.value);
                      if (found) {
                        store.setCurrentWorkspace(found);
                        store.fetchState();
                      }
                    }}
                    className="w-full bg-transparent text-xs font-semibold text-slate-700 outline-none border-none py-1 leading-snug cursor-pointer"
                  >
                    {store.workspaces.map((w) => (
                      <option key={w.id} value={w.id} className="font-semibold text-slate-700 bg-white">
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                {store.currentWorkspace && (
                  <span className="text-[9px] font-mono text-slate-400 block px-4 opacity-80 break-all select-none">
                    ID: {store.currentWorkspace.id}
                  </span>
                )}
              </div>
            </div>

            {/* Flows Controllers Navigation */}
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider block px-3 mb-2">
                STUDIO FLOW CONTROLS
              </span>
              <nav className="space-y-1">
                 {[
                  { id: "dashboard", label: "Studio Console", icon: LayoutDashboard },
                  { id: "ingest", label: "AI Topic Ingest", icon: Lightbulb, alertCount: store.topics.filter(t => !t.isConverted).length },
                  { id: "pipeline", label: "Video Projects Stage", icon: Workflow },
                  { id: "scriptwriter", label: "Creative scriptwriting suite", icon: PenTool },
                  { id: "competitors", label: "Competitor Strategy Board", icon: TrendingUp },
                  { id: "workspaces", label: "Manage Workspaces", icon: Layers },
                  { id: "database", label: "Prisma Postgres Console", icon: Database }
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = store.activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => store.setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium tracking-wide transition-all cursor-pointer ${
                        isActive
                          ? "bg-slate-900 text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {item.alertCount !== undefined && item.alertCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[9px] font-bold">
                          {item.alertCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

          </div>

          <div className="mt-8 border-t border-slate-100 pt-4 px-2 space-y-3 font-mono text-[10px] text-slate-400">
            {/* Active User Account Details */}
            {store.currentUser && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-sans mb-3 text-slate-700 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#1e293b] text-blue-400 font-bold font-mono text-[10px] flex items-center justify-center uppercase shrink-0">
                    {store.currentUser.name?.substring(0, 2) || "US"}
                  </div>
                  <div className="truncate">
                    <h4 className="text-[11px] font-bold text-slate-800 leading-tight truncate">{store.currentUser.name}</h4>
                    <span className="text-[9px] text-slate-400 font-mono block truncate">{store.currentUser.email}</span>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    store.setCurrentUser(null);
                    store.setCurrentWorkspace(null);
                    alert("Logged out successfully.");
                  }}
                  className="w-full text-center py-1 bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 rounded text-[10px] font-medium transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out Session</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-between font-sans">
              <span>Database Provider:</span>
              <span className="text-slate-700 font-semibold font-mono">PostgreSQL</span>
            </div>
            <div className="flex items-center justify-between font-sans">
              <span>ORM Client:</span>
              <span className="text-emerald-600 font-semibold font-mono">Prisma Engine</span>
            </div>
            <div className="flex items-center justify-between font-sans">
              <span>Client State:</span>
              <span className="text-blue-600 font-semibold font-mono">Zustand Hub</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-md text-[10px] leading-relaxed text-slate-505 font-sans">
              <Info className="w-3 h-3 text-slate-400 inline mr-1 mb-0.5" />
              Ingress system uses model <span className="text-slate-800 font-bold">gemini-3.5-flash</span> to discover high-CPM titles.
            </div>
          </div>
        </aside>

        {/* Primary Interaction Workspace */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          
          {/* Main Error alert panel */}
          {store.error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center justify-between shadow-xs">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{store.error}</span>
              </div>
              <button onClick={() => store.fetchState()} className="underline hover:text-rose-900 cursor-pointer">
                Acknowledge File
              </button>
            </div>
          )}

          {/* If there is no active workspace selected, force the Workspace Management Directory to guide the user */}
          {!store.currentWorkspace ? (
            <WorkspaceManager />
          ) : (
            <>
              {/* 1. STUDIO DASHBOARD VIEW */}
              {store.activeTab === "dashboard" && (
                <Dashboard 
                  onOpenChannelDialog={() => setDialogChannelOpen(true)}
                  onOpenFinDialog={() => setDialogFinOpen(true)}
                />
              )}

              {/* 2. AUTOMATED TOPIC INGEST VIEW */}
              {store.activeTab === "ingest" && (
                <TopicIngest 
                  onOpenManualTopicDialog={() => setDialogTopicOpen(true)}
                />
              )}

              {/* 3. PRODUCTION KANBAN PIPELINE */}
              {store.activeTab === "pipeline" && (
                <VideoPipeline />
              )}

              {/* 4. CREATIVE SCRIPTWRITER & VOICE RECORDER SUITE */}
              {store.activeTab === "scriptwriter" && (
                <ScriptwriterStudio />
              )}

              {/* 5. COMPETITOR STRATEGY & BUDGET BOARD */}
              {store.activeTab === "competitors" && (
                <CompetitorBoard 
                  onOpenToolDialog={() => setDialogToolOpen(true)}
                  onOpenCompDialog={() => setDialogCompOpen(true)}
                  onOpenFinDialog={() => setDialogFinOpen(true)}
                />
              )}

              {/* Workspace Directory View Tab */}
              {store.activeTab === "workspaces" && (
                <WorkspaceManager />
              )}

              {/* 6. PRISMA POSTGRES PROGRAMMER CONSOLE */}
              {store.activeTab === "database" && (
                <div className="space-y-6">
                  <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 rounded-xl text-white flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in animate-duration-300">
                    <div>
                      <h2 className="font-display font-semibold text-slate-100 text-sm tracking-wide uppercase">
                        Active PostgreSQL ORM Engine console
                      </h2>
                      <p className="text-xs text-slate-350 mt-1">
                        Direct access portal displaying relations mappings, SQL pipeline tracking statements, and simulated database transactions.
                      </p>
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 p-2 bg-slate-950/40 rounded border border-slate-800">
                      CONN STATUS: active // PRISMA_SCHEMA_LOADED: true
                    </div>
                  </div>

                  <PrismaConsole />
                </div>
              )}
            </>
          )}

        </main>
      </div>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500 font-mono mt-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>KMU Production Studio &copy; 2026. Built on full-stack client-engine blueprints.</p>
        <p className="text-slate-400">Database location: ./db.json persistence store</p>
      </footer>

      {/* =========================================================================
                                 MODALS & POPUP OVERLAYS
          ========================================================================= */}

      {/* 1. CHANNEL CONNECTION POPUP */}
      {dialogChannelOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 overflow-hidden shadow-xl font-sans">
            <div className="bg-slate-50 border-b border-slate-150 p-5">
              <h3 className="font-display font-semibold text-slate-900 text-sm uppercase tracking-wide flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600 animate-pulse" />
                <span>Establish YouTube Connection</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Link real YouTube channels using your custom Google Developer Client Credentials or create a simulation box instantly.
              </p>
            </div>
            
            <div className="p-5 space-y-4 max-h-[460px] overflow-y-auto">
              
              {/* Option 1: Live Secure Google Sign-In with Custom Developer Tools */}
              <div className="p-4 rounded-xl border border-blue-150 bg-blue-50/50 space-y-3">
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-wider text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">CONNECT REAL YOUTUBE DATA API</span>
                  <h4 className="text-xs font-bold text-blue-950 mt-1.5">Independent Developer Client Gateway</h4>
                  <p className="text-[11px] text-blue-800/80 leading-relaxed mt-1">
                    Enter your custom Google Cloud Platform credentials so each user can independently activate real video uploads, playlists, and comments.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="text-[10px] uppercase font-mono block text-blue-900 font-bold mb-0.5">Google OAuth Client ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 12345678-abc.apps.googleusercontent.com"
                      value={customClientId}
                      onChange={(e) => setCustomClientId(e.target.value)}
                      className="w-full p-2 text-xs border border-blue-200 rounded bg-white outline-none focus:border-blue-500 font-mono text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono block text-blue-900 font-bold mb-0.5">Google OAuth Client Secret</label>
                    <input
                      type="password"
                      placeholder="e.g. GOCSPX-secretkey"
                      value={customClientSecret}
                      onChange={(e) => setCustomClientSecret(e.target.value)}
                      className="w-full p-2 text-xs border border-blue-200 rounded bg-white outline-none focus:border-blue-500 font-mono text-slate-700"
                    />
                  </div>
                  <div className="p-2 rounded bg-slate-900 text-slate-300 font-mono text-[10px] space-y-1">
                    <span className="text-slate-400 block font-bold">Authorized Redirect URI:</span>
                    <div className="flex items-center justify-between gap-2 overflow-x-auto py-0.5">
                      <span className="text-emerald-400 whitespace-nowrap">{`${window.location.protocol}//${window.location.host}/auth/callback`}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.protocol}//${window.location.host}/auth/callback`);
                          alert("Redirect URI copied to clipboard!");
                        }}
                        className="text-[9px] bg-slate-800 text-white px-1.5 py-0.5 rounded hover:bg-slate-700 transition"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCustomGoogleConnection}
                  disabled={isGoogleLoading}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  {isGoogleLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                  <span>{isGoogleLoading ? "Connecting to GCP Developer Portal..." : "Authorize with Google OAuth"}</span>
                </button>

                {googleError && (
                  <p className="text-[10px] text-rose-600 font-mono italic">
                    Error: {googleError}
                  </p>
                )}
              </div>

              {/* Option 1B: Connect with Custom YouTube Data API Key */}
              <div className="p-4 rounded-xl border border-emerald-150 bg-emerald-50/50 space-y-3 font-sans">
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-wider text-emerald-750 bg-emerald-100 px-1.5 py-0.5 rounded">CONNECT INDEPENDENT API KEY</span>
                  <h4 className="text-xs font-bold text-emerald-950 mt-1.5">Custom YouTube Data API Key</h4>
                  <p className="text-[11px] text-emerald-800 leading-relaxed mt-1">
                    Link your public channel profile using an API Key. This resolves channel properties and enables statistics sync, playlists, and comments directly.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="text-[10px] uppercase font-mono block text-emerald-900 font-bold mb-0.5">YouTube Data API Key</label>
                    <input
                      type="text"
                      placeholder="e.g. AIzaSy..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="w-full p-2 text-xs border border-emerald-200 rounded bg-white outline-none focus:border-emerald-500 font-mono text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono block text-emerald-900 font-bold mb-0.5">YouTube Channel ID</label>
                    <input
                      type="text"
                      placeholder="e.g. UC_x55CO_s1_6r50_..."
                      value={channelIdInput}
                      onChange={(e) => setChannelIdInput(e.target.value)}
                      className="w-full p-2 text-xs border border-emerald-200 rounded bg-white outline-none focus:border-emerald-500 font-mono text-slate-700"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLinkWithApiKey}
                  disabled={isApiKeyLoading}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  {isApiKeyLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Key className="w-3.5 h-3.5" />
                  )}
                  <span>{isApiKeyLoading ? "Resolving Channel Profile..." : "Link Channel with API Key"}</span>
                </button>

                {apiKeyError && (
                  <p className="text-[10px] text-rose-600 font-mono italic">
                    Error: {apiKeyError}
                  </p>
                )}
              </div>

              <div className="relative flex py-1 items-center animate-pulse">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-[9px] font-mono text-slate-400 font-bold uppercase">Or Build Sandbox Row</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              {/* Option 2: Manual Simulation Mode */}
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Simulated Channel Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Lost History Secrets"
                    value={newChan.title}
                    onChange={(e) => setNewChan({ ...newChan, title: e.target.value })}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Handle URL</label>
                    <input
                      type="text"
                      placeholder="e.g. @LostSecrets"
                      value={newChan.customUrl}
                      onChange={(e) => setNewChan({ ...newChan, customUrl: e.target.value })}
                      className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Subscriber Count</label>
                    <input
                      type="number"
                      value={newChan.subs}
                      onChange={(e) => setNewChan({ ...newChan, subs: Number(e.target.value) })}
                      className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="bg-slate-50 border-t border-slate-150 p-4 flex justify-end space-x-2">
              <button
                onClick={() => setDialogChannelOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  store.createChannel(newChan.title, newChan.customUrl, newChan.subs);
                  setDialogChannelOpen(false);
                  setNewChan({ title: "", customUrl: "", subs: 1200 });
                }}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Create Simulated
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. TOPIC MANUALLY DESIGN POPUP */}
      {dialogTopicOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-slate-200 overflow-hidden shadow-xl p-6 space-y-4 font-sans">
            <h3 className="font-display font-semibold text-slate-900 text-sm uppercase tracking-wide">
              Manually Seed Niche Topic Idea
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Topic Mystery Title</label>
                <input
                  type="text"
                  placeholder="e.g. Why the Piri Reis Map Shows bedrocks"
                  value={newUserTopic.title}
                  onChange={(e) => setNewUserTopic({ ...newUserTopic, title: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Category Domain</label>
                  <select
                    value={newUserTopic.category}
                    onChange={(e) => setNewUserTopic({ ...newUserTopic, category: e.target.value as TopicCategory })}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none cursor-pointer"
                  >
                    {Object.values(TopicCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">CPM Billing Level</label>
                  <select
                    value={newUserTopic.cpm}
                    onChange={(e) => setNewUserTopic({ ...newUserTopic, cpm: e.target.value as CpmLevel })}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none cursor-pointer"
                  >
                    {Object.values(CpmLevel).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Priority Rating</label>
                  <select
                    value={newUserTopic.priority}
                    onChange={(e) => setNewUserTopic({ ...newUserTopic, priority: e.target.value as PriorityLevel })}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none cursor-pointer"
                  >
                    {Object.values(PriorityLevel).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Target Psychological Emotion</label>
                  <input
                    type="text"
                    value={newUserTopic.emotion}
                    onChange={(e) => setNewUserTopic({ ...newUserTopic, emotion: e.target.value })}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDialogTopicOpen(false)}
                className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  store.createTopic({
                    title: newUserTopic.title,
                    category: newUserTopic.category,
                    viralityScore: Math.floor(Math.random() * 20) + 80,
                    cpmLevel: newUserTopic.cpm,
                    priorityRating: newUserTopic.priority,
                    emotionType: newUserTopic.emotion
                  });
                  setDialogTopicOpen(false);
                  setNewUserTopic({
                    title: "",
                    category: TopicCategory.ANCIENT_CIVILIZATIONS,
                    cpm: CpmLevel.HIGH,
                    priority: PriorityLevel.MEDIUM,
                    emotion: "Deep Mystery"
                  });
                }}
                className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Save Topic
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. SOFTWARE PRODUCTION COST MATRIX POPUP */}
      {dialogToolOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4 font-sans">
          <div className="bg-white rounded-xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-slate-900 text-sm uppercase tracking-wide">
              Record Software Cost Row
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Software Name</label>
                <input
                  type="text"
                  placeholder="e.g. Canva Enterprise"
                  value={newTool.name}
                  onChange={(e) => setNewTool({ ...newTool, name: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Description Purpose</label>
                <input
                  type="text"
                  placeholder="e.g. Branding elements creation"
                  value={newTool.purpose}
                  onChange={(e) => setNewTool({ ...newTool, purpose: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Monthly Cost Subscription (USD)</label>
                <input
                  type="number"
                  value={newTool.cost}
                  onChange={(e) => setNewTool({ ...newTool, cost: Number(e.target.value) })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDialogToolOpen(false)}
                className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  store.createTool(newTool.name, newTool.purpose, newTool.cost);
                  setDialogToolOpen(false);
                  setNewTool({ name: "", purpose: "", cost: 15.0 });
                }}
                className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Add Subscription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. COMPETITOR INTEL POPUP OVERLAY */}
      {dialogCompOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4 font-sans">
          <div className="bg-white rounded-xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-slate-900 text-sm uppercase tracking-wide">
              Append Competitor Profile Matrix
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Channel Name</label>
                <input
                  type="text"
                  placeholder="e.g. Bright Side True Stories"
                  value={newComp.channelName}
                  onChange={(e) => setNewComp({ ...newComp, channelName: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Strengths (Separated by semicolon)</label>
                <input
                  type="text"
                  placeholder="Fast b-roll; colorful thumbnails"
                  value={newComp.strengths}
                  onChange={(e) => setNewComp({ ...newComp, strengths: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Weaknesses (Separated by semicolon)</label>
                <input
                  type="text"
                  placeholder="Repetitive loop voids; robotic voice"
                  value={newComp.weaknesses}
                  onChange={(e) => setNewComp({ ...newComp, weaknesses: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-400 mb-1">Pro Advantage Strategy</label>
                <textarea
                  rows={2}
                  placeholder="Target the unsolved Padma vaults sound mantras loop..."
                  value={newComp.advantage}
                  onChange={(e) => setNewComp({ ...newComp, advantage: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg font-mono focus:outline-blue-550"
                ></textarea>
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDialogCompOpen(false)}
                className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  store.createCompetitor(
                    newComp.channelName,
                    newComp.strengths.split(";").map(s => s.trim()),
                    newComp.weaknesses.split(";").map(w => w.trim()),
                    newComp.advantage
                  );
                  setDialogCompOpen(false);
                  setNewComp({ channelName: "", strengths: "", weaknesses: "", advantage: "" });
                }}
                className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Record Intel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MONTH FINANCIAL STATEMENT REGISTER */}
      {dialogFinOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4 font-sans">
          <div className="bg-white rounded-xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-slate-900 text-sm uppercase tracking-wide">
              Record Financial Payout Statement
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Statement Month / Cycle</label>
                <input
                  type="text"
                  placeholder="e.g. June 2026"
                  value={newFin.month}
                  onChange={(e) => setNewFin({ ...newFin, month: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Gross Inbound Revenue (USD)</label>
                <input
                  type="number"
                  value={newFin.revenue}
                  onChange={(e) => setNewFin({ ...newFin, revenue: Number(e.target.value) })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-mono block text-slate-550 mb-1">Software & Staffing Expenses (USD)</label>
                <input
                  type="number"
                  value={newFin.expenses}
                  onChange={(e) => setNewFin({ ...newFin, expenses: Number(e.target.value) })}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDialogFinOpen(false)}
                className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  store.createFinancial(newFin.month, newFin.revenue, newFin.expenses);
                  setDialogFinOpen(false);
                  setNewFin({ month: "", revenue: 1500, expenses: 100 });
                }}
                className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Add Statement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. WORKSPACE CREATION FORM OVERLAY */}
      {dialogWorkspaceOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4 font-sans">
          <form onSubmit={handleCreateWorkspaceSubmit} className="bg-white rounded-xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h3 className="font-display font-semibold text-slate-900 text-sm uppercase tracking-wide">
                Establish New Workspace
              </h3>
            </div>
            <p className="text-[11px] text-slate-500">
              Maintain unique isolated environments for different channel niches, content guidelines, topics database lists, and video campaign milestones.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-mono block font-bold text-slate-500 mb-1">Workspace Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. History Channel Suite"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  className="w-full p-2.5 text-xs text-slate-800 border border-slate-200 rounded-lg outline-none focus:border-blue-500 font-semibold"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDialogWorkspaceOpen(false);
                  setNewWorkspaceName("");
                }}
                className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Workspace</span>
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
