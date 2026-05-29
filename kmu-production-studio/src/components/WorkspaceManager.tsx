import React, { useState } from "react";
import { useStudioStore } from "../store";
import { Layers, Trash2, Plus, ChevronRight, Sparkles, AlertTriangle, Calendar, BookOpen, Film, Database } from "lucide-react";

export default function WorkspaceManager() {
  const store = useStudioStore();
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;
    setErrorMessage(null);
    const res = await store.createWorkspace(newWorkspaceName);
    if (res.success) {
      setNewWorkspaceName("");
      setIsCreating(false);
    } else {
      setErrorMessage(res.error || "Failed to establish new studio workspace.");
    }
  };

  const handleDeleteConfirm = async (id: string) => {
    setErrorMessage(null);
    const res = await store.deleteWorkspace(id);
    if (res.success) {
      setConfirmDeleteId(null);
    } else {
      setErrorMessage(res.error || "Failed to remove workspace and its cascading assets.");
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <span>Workspace Hub & Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain unique isolated content ecosystems, channel niche guidelines, and production pipelines for your YouTube channels.
          </p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Establish New Workspace</span>
        </button>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>Error details: {errorMessage}</span>
        </div>
      )}

      {/* CREATE WORKSPACE MODAL FORM INLINE OVERLAY */}
      {isCreating && (
        <div className="p-5 bg-blue-50/50 border border-blue-150 rounded-xl space-y-3.5">
          <div className="flex items-center gap-2 text-indigo-950">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Establish New YouTube Automation Studio</h3>
          </div>
          <p className="text-[11px] text-blue-800 leading-relaxed">
            Establishing a new workspace automatically seeds standard KMU Niche Blueprint variables, including the Core Niche Strategic Rules (Part 01), high-CPM Viral Topics database lists (Part 02), essential Production AI tools configuration (Part 05), target Growth milestones (Part 06), and top competitor benchmarks (Part 07).
          </p>
          <form onSubmit={handleCreateSubmit} className="flex flex-col sm:flex-row gap-2 max-w-lg">
            <input
              type="text"
              required
              placeholder="e.g. Lost History Niche Studio"
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500 font-semibold text-slate-800"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shadow-xs"
              >
                Create & Seed Studio
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setNewWorkspaceName("");
                  setErrorMessage(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* WORKSPACES GRID LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {store.workspaces.map((ws) => {
          const isActive = store.currentWorkspace?.id === ws.id;
          
          return (
            <div
              key={ws.id}
              className={`border rounded-xl p-5 relative overflow-hidden transition duration-200 flex flex-col justify-between h-56 bg-white ${
                isActive
                  ? "ring-2 ring-blue-500 border-blue-200 shadow-sm"
                  : "border-slate-200 hover:shadow-xs hover:border-slate-350"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider font-mono px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
                      STUDIO WORKSPACE
                    </span>
                    <h3 className="text-xs font-bold text-slate-900 leading-snug">{ws.name}</h3>
                  </div>
                  {isActive && (
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-150 px-2 py-0.5 rounded-full select-none shrink-0">
                      ACTIVE
                    </span>
                  )}
                </div>

                <div className="text-[11px] text-slate-500 space-y-1 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>3 Core Niche Strategic Rules</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>10 High-CPM Seeded Topics</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Seeded AI Production & Milestone maps</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                <span className="text-[10px] text-slate-350 font-mono flex items-center gap-1 select-none">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  {new Date(ws.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setConfirmDeleteId(confirmDeleteId === ws.id ? null : ws.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition shrink-0 cursor-pointer"
                    title="Delete Studio Workspace"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={async () => {
                      store.setCurrentWorkspace(ws);
                      await store.fetchState();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                      isActive
                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        : "bg-blue-50 hover:bg-blue-100 text-blue-700"
                    }`}
                  >
                    <span>{isActive ? "Connected" : "Select"}</span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>

              {/* DELETE CONFIRMATION MINI-OVERLAY */}
              {confirmDeleteId === ws.id && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-xs p-5 flex flex-col justify-between z-10 animate-fade-in">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-rose-700">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <h4 className="text-xs font-bold uppercase tracking-wider">Prisma Cascade Warning</h4>
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">
                      Are you absolutely sure you want to delete <span className="font-bold text-slate-800">"{ws.name}"</span>? 
                      Doing so recursively destroys all related databases, connected channels, custom guides, topic registers, script videos, list tracking, and financials. Unique database relationships prevent recovery.
                    </p>
                  </div>
                  <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleDeleteConfirm(ws.id)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition shadow-xs"
                    >
                      Yes, Cascade Delete
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition border border-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

            </div>
          );
        })}

        {store.workspaces.length === 0 && (
          <div className="col-span-full border border-dashed border-slate-250 rounded-2xl flex flex-col items-center justify-center p-8 text-center space-y-3 bg-slate-50/55 h-64">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <Layers className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">No Active Workspaces Found</h3>
              <p className="text-[11px] text-slate-400 max-w-xs mt-1 leading-relaxed">
                You currently do not have any active production studios. Establish a workspace above to seed all KMU guidelines and database topics automatic variables.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
