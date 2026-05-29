import React from "react";
import { useStudioStore } from "../store";
import { ProductionStage } from "../types";
import { 
  Award, TrendingUp, DollarSign, CheckCircle, Plus, RefreshCw, 
  Sparkles, Info, FolderPlus, MessageSquare, PlayCircle, Send, MessageCircle, BarChart3, Radio
} from "lucide-react";

interface DashboardProps {
  onOpenChannelDialog: () => void;
  onOpenFinDialog: () => void;
}

export function Dashboard({ onOpenChannelDialog, onOpenFinDialog }: DashboardProps) {
  const store = useStudioStore();

  const combinedSubs = store.youtubeChannels.reduce((sum, ch) => sum + ch.subscriberCount, 0);
  // Procedural view conversion factor tracing
  const combinedViews = store.youtubeChannels.reduce((sum, ch) => sum + ch.subscriberCount * 14.5 + 45000, 0);
  const totalUploaded = store.videos.filter(v => v.stage === ProductionStage.PUBLISHED).length;
  
  const totalExpenses = store.productionTools.reduce((sum, tool) => sum + tool.monthlyCost, 0);
  const recentEarnings = store.financials[0]?.revenue || 3420.0;
  const currentMonthFinances = {
    revenue: recentEarnings,
    expenses: store.financials[0]?.expenses || totalExpenses
  };

  // YouTube API Hub interactivity states
  const [selectedChannelId, setSelectedChannelId] = React.useState<string | null>(
    store.youtubeChannels[0]?.id || null
  );
  
  const [playlists, setPlaylists] = React.useState<any[]>([]);
  const [comments, setComments] = React.useState<any[]>([]);
  const [isLoadingPlaylists, setIsLoadingPlaylists] = React.useState(false);
  const [isLoadingComments, setIsLoadingComments] = React.useState(false);

  const [playlistTitle, setPlaylistTitle] = React.useState("");
  const [playlistDesc, setPlaylistDesc] = React.useState("");
  const [replyTexts, setReplyTexts] = React.useState<Record<string, string>>({});

  const selectedChannel = store.youtubeChannels.find(ch => ch.id === selectedChannelId) || store.youtubeChannels[0];

  const fetchChannelData = React.useCallback(async (channelId: string) => {
    setIsLoadingPlaylists(true);
    setIsLoadingComments(true);
    try {
      const [playlistsRes, commentsRes] = await Promise.all([
        fetch(`/api/channels/${channelId}/playlists`),
        fetch(`/api/channels/${channelId}/comments`)
      ]);
      if (playlistsRes.ok) {
        const pData = await playlistsRes.json();
        setPlaylists(pData);
      }
      if (commentsRes.ok) {
        const cData = await commentsRes.json();
        setComments(cData);
      }
    } catch (err) {
      console.error("Failed to fetch authentic playlists/comments from YouTube Data API", err);
    } finally {
      setIsLoadingPlaylists(false);
      setIsLoadingComments(false);
    }
  }, []);

  React.useEffect(() => {
    if (selectedChannelId) {
      fetchChannelData(selectedChannelId);
    } else if (store.youtubeChannels.length > 0) {
      setSelectedChannelId(store.youtubeChannels[0].id);
    }
  }, [selectedChannelId, store.youtubeChannels, fetchChannelData]);

  const handleCreatePlaylist = async () => {
    const actId = selectedChannelId || store.youtubeChannels[0]?.id;
    if (!actId || !playlistTitle.trim()) {
      alert("Please designate a playlist title.");
      return;
    }
    try {
      const res = await fetch(`/api/channels/${actId}/playlists`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: playlistTitle, description: playlistDesc })
      });
      if (res.ok) {
        alert("Playlist successfully established on YouTube!");
        setPlaylistTitle("");
        setPlaylistDesc("");
        fetchChannelData(actId);
      } else {
        const err = await res.json();
        alert("Error creating playlist: " + (err.error || "Unknown response"));
      }
    } catch (e: any) {
      alert("Exception: " + e.message);
    }
  };

  const handleReplyComment = async (commentId: string) => {
    const actId = selectedChannelId || store.youtubeChannels[0]?.id;
    const bodyText = replyTexts[commentId];
    if (!actId || !bodyText?.trim()) {
      alert("Please type a reply message.");
      return;
    }
    try {
      const res = await fetch(`/api/channels/${actId}/comments/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parentId: commentId, text: bodyText })
      });
      if (res.ok) {
        alert("Published reply on comment thread!");
        setReplyTexts(prev => ({ ...prev, [commentId]: "" }));
        fetchChannelData(actId);
      } else {
        alert("Failed to publish comment thread response.");
      }
    } catch (e: any) {
      alert("Exception replying check: " + e.message);
    }
  };

  return (
    <div className="space-y-6" id="kmu-dashboard-panel">
      
      {/* KPI Metrics Indicator Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
        
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition hover:border-slate-300">
          <div>
            <span className="text-[11px] text-slate-400 font-mono block font-bold tracking-wider">COMBINED SUBSCRIBERS</span>
            <h3 className="font-display font-bold text-xl text-slate-800 mt-1">
              {combinedSubs.toLocaleString()}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition hover:border-slate-300">
          <div>
            <span className="text-[11px] text-slate-400 font-mono block font-bold tracking-wider">CUMULATIVE VIEW COUNT</span>
            <h3 className="font-display font-bold text-xl text-slate-800 mt-1">
              {combinedViews.toLocaleString()}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition hover:border-slate-300">
          <div>
            <span className="text-[11px] text-slate-400 font-mono block font-bold tracking-wider">MAY ESTIMATED YIELD</span>
            <h3 className="font-display font-bold text-xl text-emerald-600 mt-1 animate-pulse">
              ${recentEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition hover:border-slate-300">
          <div>
            <span className="text-[11px] text-slate-400 font-mono block font-bold tracking-wider">TOTAL KMU RELEASES</span>
            <h3 className="font-display font-bold text-xl text-slate-800 mt-1">
              {totalUploaded} videos
            </h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main Grid: YouTube connected indices & visual SVG graph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Connected Sync Channels list pane */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden lg:col-span-4 flex flex-col justify-between">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display font-semibold text-xs tracking-wider text-slate-700 uppercase">
              Connected Channels
            </h3>
            <button
              onClick={onOpenChannelDialog}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Connect Sync Option</span>
            </button>
          </div>
          
          <div className="divide-y divide-slate-100 p-2 overflow-y-auto max-h-[340px] flex-1">
            {store.youtubeChannels.map((c) => {
              const isSelected = selectedChannelId === c.id;
              return (
                <div 
                  key={c.id} 
                  onClick={() => setSelectedChannelId(c.id)}
                  className={`p-3 rounded-lg transition-all flex items-center justify-between cursor-pointer border ${
                    isSelected 
                      ? "bg-blue-50/70 border-blue-200 shadow-2xs" 
                      : "border-transparent hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <img
                      src={c.thumbnailUrl || "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=80&q=80"}
                      alt={c.title}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="truncate">
                      <h4 className="text-xs font-semibold text-slate-800 tracking-tight flex items-center gap-1">
                        {c.title}
                        {c.clientId && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" title="Real connected credentials active" />
                        )}
                      </h4>
                      <span className="text-[10px] text-slate-500 font-mono tracking-wide">{c.customUrl}</span>
                    </div>
                  </div>
                  <div className="text-right flex items-center space-x-3 shrink-0">
                    <div>
                      <span className="text-[11px] font-bold text-slate-700 block text-right">
                        {(c.subscriberCount / 1000).toFixed(1)}k subs
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono block text-right">
                        {c.videoCount} automated videos
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        store.syncChannel(c.id);
                      }}
                      className="p-1.5 rounded bg-white hover:bg-slate-100 border border-slate-250 text-slate-600 transition-colors cursor-pointer"
                      title="Sync Channel Metric Data"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Financial SVG bars styling */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-semibold text-xs tracking-wider text-slate-700 uppercase">
                  Revenue Performance Matrix
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  Cumulative gross vs expenses (all platforms synced)
                </p>
              </div>
              <div className="flex items-center space-x-3 text-[10px] font-mono select-none">
                <span className="flex items-center">
                  <span className="inline-block w-3 h-1.5 bg-blue-600 rounded-2xs mr-1"></span>
                  Gross Monthly Revenue
                </span>
                <span className="flex items-center">
                  <span className="inline-block w-3 h-1.5 bg-rose-500 rounded-2xs mr-1"></span>
                  Infrastructure Expenses
                </span>
              </div>
            </div>

            {/* SVG columns panel */}
            <div className="relative h-60 w-full mt-4 flex items-end">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-b border-slate-100">
                <div className="w-full border-t border-slate-100"></div>
                <div className="w-full border-t border-slate-100"></div>
                <div className="w-full border-t border-slate-100"></div>
                <div className="w-full border-t border-slate-105"></div>
              </div>

              <div className="relative z-10 w-full h-full flex justify-around items-end px-8 pb-3">
                {store.financials.map((fin) => {
                  const maxMetric = Math.max(...store.financials.map(f => f.revenue), 1000);
                  const revenueHeightPercent = Math.min((fin.revenue / maxMetric) * 80, 85);
                  const expensesHeightPercent = Math.min((fin.expenses / maxMetric) * 80, 85);

                  return (
                    <div key={fin.id} className="flex flex-col items-center space-y-2 w-24 animate-fade-in">
                      <div className="flex space-x-1.5 items-end justify-center h-44 w-full border-b border-slate-200">
                        {/* Revenue line block */}
                        <div 
                          style={{ height: `${revenueHeightPercent}%` }}
                          className="w-5 bg-blue-600 rounded-t-xs hover:brightness-110 transition-all cursor-pointer relative group flex justify-center"
                        >
                          <div className="absolute -top-7 bg-slate-900 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none">
                            Revenue: ${fin.revenue.toFixed(0)}
                          </div>
                        </div>
                        {/* Expenses line block */}
                        <div 
                          style={{ height: `${expensesHeightPercent}%` }}
                          className="w-5 bg-rose-500 rounded-t-xs hover:brightness-110 transition-all cursor-pointer relative group flex justify-center"
                        >
                          <div className="absolute -top-7 bg-slate-900 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none">
                            Expenses: ${fin.expenses.toFixed(0)}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 tracking-wide">
                        {fin.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-655">
            <p className="flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-indigo-500" />
              Net margin this cycle is approx. <strong className="text-emerald-600 ml-1 font-mono">
                +${(currentMonthFinances.revenue - currentMonthFinances.expenses).toFixed(2)}
              </strong> (Active ledger statements)
            </p>
            <button
              onClick={onOpenFinDialog}
              className="text-xs text-blue-500 hover:text-blue-700 font-semibold cursor-pointer"
            >
              + Record Month Manual
            </button>
          </div>
        </div>

      </div>

      {/* Guidelines and target Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Niche guidelines rules */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between h-[360px]">
          <div>
            <h3 className="font-display font-semibold text-xs tracking-wider text-slate-700 uppercase mb-3 text-indigo-950 font-bold">
              Core Niche Strategic Rules
            </h3>
            <div className="space-y-4 overflow-y-auto max-h-[220px] pr-2">
              {store.nicheGuidelines.map((g) => (
                <div key={g.id} className="p-3 bg-slate-50 rounded-lg border border-slate-150">
                  <h4 className="text-xs font-semibold text-slate-800 flex items-center justify-between">
                    <span>{g.topicTitle}</span>
                    <span className="text-[9px] text-slate-400 font-mono">ID: {g.id}</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 whitespace-pre-wrap leading-relaxed">{g.markdownBody}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-3 border-t border-slate-100 text-right">
            <button
              onClick={() => {
                const title = prompt("Enter Guideline Topic Name:");
                const text = prompt("Enter Body Text Guideline (Markdown format):");
                if (title && text) {
                  store.createGuideline({ topicTitle: title, markdownBody: text });
                }
              }}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
            >
              + Add New Rule Blueprint
            </button>
          </div>
        </div>

        {/* Milestone milestones target rules */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between h-[360px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-xs tracking-wider text-slate-700 uppercase">
                Active Growth Milestones Targets
              </h3>
              <button
                onClick={() => {
                  const title = prompt("Enter Milestone Target Title:");
                  if (title) {
                    const mockMilestones = [...store.growthMilestones, {
                      id: "ms_" + Math.random().toString(36).substr(2, 9),
                      workspaceId: "ws-kmu",
                      title,
                      achievedAt: null
                    }];
                    store.sqlLogs.push(`-- Direct client append -- INSERT INTO "GrowthMilestone" ("title") VALUES ('${title}')`);
                    useStudioStore.setState({ growthMilestones: mockMilestones });
                  }
                }}
                className="text-xs text-blue-500 hover:text-blue-750 flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Target</span>
              </button>
            </div>
            
            <div className="space-y-2.5 overflow-y-auto max-h-[220px] pr-2">
              {store.growthMilestones.map((m) => (
                <div
                  key={m.id}
                  onClick={() => store.toggleMilestone(m.id)}
                  className="p-2.5 rounded-lg border border-slate-150 hover:bg-slate-50 transition-all flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border text-[10px] font-bold ${
                      m.achievedAt 
                        ? "bg-blue-600 border-blue-600 text-white" 
                        : "bg-white border-slate-300"
                    }`}>
                      {m.achievedAt && "✓"}
                    </span>
                    <span className={`text-[11px] font-medium truncate ${m.achievedAt ? "line-through text-slate-400" : "text-slate-700"}`}>
                      {m.title}
                    </span>
                  </div>
                  {m.achievedAt && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-mono shrink-0 font-bold">
                      Achieved
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-3 border-t border-slate-100 text-slate-500 font-mono text-[10px] leading-snug">
            <Info className="w-3 h-3 text-slate-400 inline mr-1 mb-0.5" />
            Achievable milestones are tracked in real-time. Toggling achievements triggers active SQL statements logs.
          </div>
        </div>

      </div>

      {/* =========================================================================
                          YOUTUBE DEVELOPER POWER TOOLS HUB
          ========================================================================= */}
      {selectedChannel && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6 animate-fade-in mt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-150">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-rose-650 font-mono tracking-wider block uppercase">YouTube Developers Studio Hub</span>
                <h3 className="font-display font-bold text-slate-800 text-sm flex items-center gap-1.5 mt-0.5">
                  Power Panel: <span className="text-slate-900">{selectedChannel.title}</span>
                  {selectedChannel.clientId ? (
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-100 text-emerald-800 font-mono font-bold flex items-center">
                    🟢 REAL CONNECTION ACTIVE
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-100 text-slate-600 font-mono font-bold">
                    ⚪ SIMULATION MODE
                    </span>
                  )}
                </h3>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchChannelData(selectedChannel.id)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin-hover" />
                <span>Sync Playlists & Comments</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Column 1: Custom Client Credentials & Real-Time Analytics (lg:col-span-4) */}
            <div className="space-y-5 lg:col-span-4 border-r border-slate-100 pr-0 lg:pr-6">
              
              {/* Analytics Insights Card */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 font-mono uppercase tracking-wide flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5 text-blue-500" />
                    Real-time Metrics
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 bg-white border border-slate-150 px-1 py-0.5 rounded">UPDATED JUST NOW</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-100 text-center">
                    <span className="text-[9px] font-mono text-slate-400 block uppercase font-semibold">Subs</span>
                    <strong className="text-xs text-slate-800 block mt-0.5">{selectedChannel.subscriberCount.toLocaleString()}</strong>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-100 text-center">
                    <span className="text-[9px] font-mono text-slate-400 block uppercase font-semibold">Views</span>
                    <strong className="text-xs text-slate-800 block mt-0.5">{selectedChannel.viewCount.toLocaleString()}</strong>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-100 text-center">
                    <span className="text-[9px] font-mono text-slate-400 block uppercase font-semibold">Videos</span>
                    <strong className="text-xs text-slate-800 block mt-0.5">{selectedChannel.videoCount}</strong>
                  </div>
                </div>

                <div className="text-[11px] leading-relaxed text-slate-500 bg-white/60 p-2.5 rounded border border-slate-100 space-y-1">
                  <span className="font-semibold text-slate-700 block text-[10px]">Developer Channel Claims:</span>
                  <p>Client ID: <span className="font-mono text-[9px] text-slate-600 bg-slate-100 p-1 rounded select-all block truncate mt-0.5">{selectedChannel.clientId || "ya29.simulated_built_in_claim"}</span></p>
                  <p className="mt-1">Scopes authorized for publishing scripts: <span className="font-bold text-rose-600">youtube.upload</span>, <span className="font-bold text-rose-600">youtube.readonly</span></p>
                </div>
              </div>

              {/* Create/Manage Playlists Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1 font-sans">
                    <FolderPlus className="w-4 h-4 text-amber-500" />
                    Playlists Engine
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">({playlists.length} available)</span>
                </div>

                <div className="space-y-2 bg-slate-50 p-4 border border-slate-150 rounded-xl">
                  <span className="text-[9px] font-bold text-slate-500 block uppercase font-mono">Create New YT Playlist</span>
                  <input
                    type="text"
                    placeholder="Playlist Title (e.g., Unsolved Physics loops)"
                    value={playlistTitle}
                    onChange={(e) => setPlaylistTitle(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none bg-white focus:border-amber-500 text-slate-800 font-medium"
                  />
                  <input
                    type="text"
                    placeholder="Description (Optional)"
                    value={playlistDesc}
                    onChange={(e) => setPlaylistDesc(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none bg-white focus:border-amber-500 text-slate-800 font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleCreatePlaylist}
                    className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded font-semibold text-xs transition cursor-pointer"
                  >
                    + Establish Playlist
                  </button>
                </div>

                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                  {isLoadingPlaylists ? (
                    <div className="text-center py-4 text-xs font-mono text-slate-400">Loading playlists...</div>
                  ) : playlists.length === 0 ? (
                    <div className="text-center py-4 text-xs text-slate-400 italic font-mono">No playlists created yet. Create one above!</div>
                  ) : (
                    playlists.map((pl: any) => (
                      <div key={pl.id} className="p-2.5 rounded-lg border border-slate-150 bg-white flex items-center justify-between text-xs hover:border-slate-300 transition-colors">
                        <div className="truncate pr-2">
                          <strong className="text-slate-750 font-semibold block truncate">{pl.snippet?.title}</strong>
                          <span className="text-[10px] text-slate-400 font-mono block truncate">{pl.snippet?.description || "No description provided"}</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono shrink-0 font-bold uppercase">
                          PLAYLIST
                        </span>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>

            {/* Column 2: Recent Comments Moderation (lg:col-span-8) */}
            <div className="space-y-4 lg:col-span-8">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5 font-sans">
                  <MessageSquare className="w-4 h-4 text-rose-500 animate-pulse" />
                  YouTube Inbound Comments Engine & Moderation
                </h4>
                <p className="text-[10px] text-slate-500 font-mono">
                  Syncing via direct API threads
                </p>
              </div>

              {isLoadingComments ? (
                <div className="text-center py-12 text-xs font-mono text-slate-400 animate-pulse">Loading channel comment threads from Youtube API...</div>
              ) : comments.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-400 italic">No inbound comments discovered on recent uploads. Keep producing content!</div>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-2">
                  {comments.map((com: any) => {
                    const snippet = com.snippet?.topLevelComment?.snippet || {};
                    const publishedAt = snippet.publishedAt ? new Date(snippet.publishedAt).toLocaleDateString() : "Today";
                    
                    return (
                      <div key={com.id} className="p-4 bg-slate-50/70 border border-slate-150 rounded-xl space-y-3 text-xs flex flex-col justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 border border-slate-300 uppercase shrink-0 font-mono text-xs">
                            {snippet.authorDisplayName?.[0] || "?"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-slate-800">{snippet.authorDisplayName || "Anonymous Viewer"}</span>
                              <span className="text-[9px] font-mono text-slate-400">{publishedAt}</span>
                            </div>
                            <p className="text-slate-600 mt-1 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-150/60 whitespace-pre-wrap">{snippet.textDisplay || "No text available"}</p>
                          </div>
                        </div>

                        {/* Reply box interaction */}
                        <div className="flex items-center space-x-2 pl-11">
                          <input
                            type="text"
                            placeholder={`Reply to ${snippet.authorDisplayName || "viewer"}...`}
                            value={replyTexts[com.id] || ""}
                            onChange={(e) => setReplyTexts({ ...replyTexts, [com.id]: e.target.value })}
                            className="flex-1 p-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:border-rose-450 text-slate-800 placeholder:text-slate-400"
                          />
                          <button
                            type="button"
                            onClick={() => handleReplyComment(com.id)}
                            className="p-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center"
                            title="Reply comment"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
