import React from "react";
import { useStudioStore } from "../store";
import { ProductionStage, VideoProject } from "../types";
import { ChevronRight, ArrowRight, Eye, Play } from "lucide-react";

export function VideoPipeline() {
  const store = useStudioStore();

  const advanceVideoStage = async (video: VideoProject, nextStage: ProductionStage) => {
    try {
      await store.updateVideo(video.id, { stage: nextStage });
    } catch (err: any) {
      alert(`Could not advance stage: ${err.message}`);
    }
  };

  const getStageCount = (stages: ProductionStage[]) => {
    return store.videos.filter(v => stages.includes(v.stage)).length;
  };

  return (
    <div className="space-y-6" id="kmu-production-pipeline">
      
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="font-display font-semibold text-slate-900 text-sm tracking-wide uppercase">
            Core Video Production Pipeline
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transition project instances across production pipelines. Click on any item to load its script recorder workspace.
          </p>
        </div>
        <div className="text-[11px] text-slate-500 font-mono bg-slate-100 p-2 rounded">
          Active Workspace Models: {store.videos.length} videos tracked
        </div>
      </div>

      {/* Kanban Visual Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        
        {/* Stage 1: IDEATION */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 flex flex-col h-[540px]">
          <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase font-mono">1. Ideation ({getStageCount([ProductionStage.IDEATION])})</span>
          </div>
          <div className="p-2 space-y-2 overflow-y-auto flex-1">
            {store.videos.filter(v => v.stage === ProductionStage.IDEATION).map(video => (
              <div key={video.id} className="p-3.5 bg-white rounded-lg border border-slate-150 hover:border-slate-350 shadow-3xs transition-all relative group">
                <h4 className="text-xs font-semibold text-slate-800 leading-snug">{video.title}</h4>
                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => {
                      store.setSelectedVideoId(video.id);
                      store.setActiveTab("scriptwriter");
                    }}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-0.5 cursor-pointer"
                  >
                    <span>Script suite</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => advanceVideoStage(video, ProductionStage.RESEARCH)}
                    className="bg-slate-100 p-1.5 rounded hover:bg-slate-200 text-slate-650 transition cursor-pointer"
                    title="Advance to Research"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage 2: RESEARCH & SCRIPTING */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 flex flex-col h-[540px]">
          <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase font-mono">2. Writing ({getStageCount([ProductionStage.RESEARCH, ProductionStage.SCRIPTING])})</span>
          </div>
          <div className="p-2 space-y-2 overflow-y-auto flex-1">
            {store.videos.filter(v => v.stage === ProductionStage.RESEARCH || v.stage === ProductionStage.SCRIPTING).map(video => (
              <div key={video.id} className="p-3.5 bg-white rounded-lg border border-slate-150 hover:border-slate-350 shadow-3xs transition-all relative group">
                <div className="absolute right-2 top-2 px-1.5 py-0.5 rounded text-[8px] bg-slate-100 text-slate-600 uppercase font-mono font-bold">
                  {video.stage}
                </div>
                <h4 className="text-xs font-semibold text-slate-800 leading-snug pr-12 mt-1">{video.title}</h4>
                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => {
                      store.setSelectedVideoId(video.id);
                      store.setActiveTab("scriptwriter");
                    }}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-0.5 cursor-pointer"
                  >
                    <span>Edit Script</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => advanceVideoStage(video, ProductionStage.EDITING)}
                    className="bg-slate-100 p-1.5 rounded hover:bg-slate-200 text-slate-650 transition cursor-pointer"
                    title="Advance to Editing"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage 3: VOICEOVER & EDITING */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 flex flex-col h-[540px]">
          <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase font-mono">3. Editing ({getStageCount([ProductionStage.VOICEOVER, ProductionStage.EDITING, ProductionStage.THUMBNAIL])})</span>
          </div>
          <div className="p-2 space-y-2 overflow-y-auto flex-1">
            {store.videos.filter(v => v.stage === ProductionStage.VOICEOVER || v.stage === ProductionStage.EDITING || v.stage === ProductionStage.THUMBNAIL).map(video => (
              <div key={video.id} className="p-3.5 bg-white rounded-lg border border-slate-150 hover:border-slate-350 shadow-3xs transition-all relative group">
                <div className="absolute right-2 top-2 px-1.5 py-0.5 rounded text-[8px] bg-slate-100 text-slate-600 uppercase font-mono font-bold">
                  {video.stage}
                </div>
                <h4 className="text-xs font-semibold text-slate-800 leading-snug pr-12 mt-1">{video.title}</h4>
                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => {
                      store.setSelectedVideoId(video.id);
                      store.setActiveTab("scriptwriter");
                    }}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-0.5 cursor-pointer"
                  >
                    <span>Layouts Suite</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => advanceVideoStage(video, ProductionStage.READY_TO_UPLOAD)}
                    className="bg-slate-100 p-1.5 rounded hover:bg-slate-200 text-slate-650 transition cursor-pointer"
                    title="Advance to Upload"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage 4: UPLOADING & PUBLISHED */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 flex flex-col h-[540px]">
          <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase font-mono">4. Uploaded ({getStageCount([ProductionStage.READY_TO_UPLOAD, ProductionStage.PUBLISHED])})</span>
          </div>
          <div className="p-2 space-y-2 overflow-y-auto flex-1">
            {store.videos.filter(v => v.stage === ProductionStage.READY_TO_UPLOAD || v.stage === ProductionStage.PUBLISHED).map(video => (
              <div key={video.id} className="p-3.5 bg-white rounded-lg border border-slate-150 hover:border-slate-350 shadow-3xs transition-all relative group">
                <div className={`absolute right-2 top-2 px-1.5 py-0.5 rounded text-[8px] uppercase font-mono font-bold ${
                  video.stage === ProductionStage.PUBLISHED 
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {video.stage}
                </div>
                <h4 className="text-xs font-semibold text-slate-800 leading-snug pr-16 mt-1">{video.title}</h4>
                
                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => {
                      store.setSelectedVideoId(video.id);
                      store.setActiveTab("scriptwriter");
                    }}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-0.5 cursor-pointer"
                  >
                    <span>Inspect</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  
                  {video.stage !== ProductionStage.PUBLISHED && (
                    <button
                      onClick={() => advanceVideoStage(video, ProductionStage.PUBLISHED)}
                      className="bg-slate-100 p-1.5 rounded hover:bg-slate-200 text-slate-650 transition cursor-pointer"
                      title="Mark as published"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
