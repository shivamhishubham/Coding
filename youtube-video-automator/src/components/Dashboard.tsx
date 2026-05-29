/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  Plus, Play, Clapperboard, Trash2, Sliders, Clock, Video, Film, BadgeAlert, CheckCircle, HelpCircle, AlertCircle
} from 'lucide-react';
import { VideoJob } from '../types.js';

interface DashboardProps {
  jobs: VideoJob[];
  loading: boolean;
  onCreateNew: () => void;
  onSelectJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
}

export default function Dashboard({ jobs, loading, onCreateNew, onSelectJob, onDeleteJob }: DashboardProps) {
  
  // Calculate SaaS dashboard stats
  const totalVideos = jobs.length;
  const completedVideos = jobs.filter(j => j.status === 'completed').length;
  const activeCompiles = jobs.filter(j => ['analyzing', 'matching_assets', 'assembling', 'rendering'].includes(j.status)).length;
  
  // Estimate time saved (e.g. 45 mins per completed video)
  const totalMinutesSaved = completedVideos * 45;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 md:p-10 relative">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10 pb-6 border-b border-slate-900">
          <div>
            <h1 className="text-3xl font-sans font-black tracking-tight text-white mb-2 flex items-center gap-3">
              <Film className="w-8 h-8 text-indigo-400" />
              Creator Workspace
            </h1>
            <p className="text-slate-400 text-sm">
              Deploy Gemini models to write metadata, search footage loops, and synthesize narrative clips.
            </p>
          </div>
          <button
            onClick={onCreateNew}
            className="flex items-center justify-center gap-2 px-5 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-90 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-indigo-600/15 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            Automate Video
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
          <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
            <span className="text-slate-500 text-xs font-semibold block mb-2 uppercase tracking-wide">
              Total Automations
            </span>
            <span className="text-3xl font-bold text-white block">
              {totalVideos}
            </span>
          </div>

          <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
            <span className="text-slate-500 text-xs font-semibold block mb-2 uppercase tracking-wide">
              Completed Video
            </span>
            <span className="text-3xl font-bold text-indigo-400 block">
              {completedVideos}
            </span>
          </div>

          <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
            <span className="text-slate-500 text-xs font-semibold block mb-2 uppercase tracking-wide">
              Active Render Pipelines
            </span>
            <span className="text-3xl font-bold text-pink-400 block animate-pulse">
              {activeCompiles}
            </span>
          </div>

          <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
            <span className="text-slate-500 text-xs font-semibold block mb-2 uppercase tracking-wide">
              Editor Hours Saved
            </span>
            <span className="text-3xl font-bold text-emerald-400 block">
              {(totalMinutesSaved / 60).toFixed(1)} hrs
            </span>
          </div>
        </div>

        {/* Jobs section */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-sans font-bold text-white">Your Automated Media projects</h2>
            {jobs.length > 0 && (
              <span className="text-slate-500 text-xs font-mono">
                {jobs.length} projects total
              </span>
            )}
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
              <p className="text-slate-500 text-sm">Scanning SQLite local projects...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center backdrop-blur-md bg-white/[0.02] border border-white/5 rounded-2xl">
              <Clapperboard className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-400 font-semibold mb-1">No video projects found</p>
              <p className="text-slate-600 text-sm max-w-sm mx-auto mb-6">
                Ready to make a YouTube clip or Vertical short? Provide a script, select an AI narrator, and construct visuals!
              </p>
              <button
                onClick={onCreateNew}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                Create Your First Video
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => {
                const isActive = ['analyzing', 'matching_assets', 'assembling', 'rendering'].includes(job.status);
                
                return (
                  <motion.div
                    key={job.id}
                    layoutId={job.id}
                    className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-slate-700 transition flex flex-col justify-between"
                  >
                    {/* Top block */}
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase border ${
                          job.orientation === 'landscape' 
                            ? 'bg-slate-900 border-slate-850 text-slate-350' 
                            : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                        }`}>
                          {job.orientation === 'landscape' ? '16:9 YouTube' : '9:16 Shorts'}
                        </span>

                        <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          job.status === 'completed' 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                            : job.status === 'failed'
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-455'
                            : 'bg-indigo-550/10 border-indigo-500/20 text-indigo-400 animate-pulse'
                        }`}>
                          {job.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                          {job.status === 'failed' && <AlertCircle className="w-3 h-3" />}
                          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />}
                          {job.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="font-sans font-bold text-lg text-white mb-2 line-clamp-1">
                        {job.title}
                      </h3>
                      
                      <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 mb-4">
                        {job.script}
                      </p>

                      <div className="flex items-center gap-1.5 text-slate-500 text-xs font-mono mb-6">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{job.scenes?.length || 0} Scenes</span>
                      </div>
                    </div>

                    {/* Bottom Status bar / Controls */}
                    <div className="px-6 pb-6 pt-4 border-t border-slate-900 bg-slate-900/20 mt-auto">
                      {isActive ? (
                        <div>
                          <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-mono">
                            <span className="truncate">{job.step}</span>
                            <span>{job.progress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-300" 
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <button
                            onClick={() => onSelectJob(job.id)}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            Launch Editor
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteJob(job.id);
                            }}
                            className="p-2.5 hover:bg-slate-900 border border-slate-800 hover:border-rose-500/25 text-slate-500 hover:text-rose-400 rounded-xl transition cursor-pointer"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
