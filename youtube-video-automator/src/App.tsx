/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage.js';
import Dashboard from './components/Dashboard.js';
import VideoCreator from './components/VideoCreator.js';
import TimelineEditor from './components/TimelineEditor.js';
import VideoPlayer from './components/VideoPlayer.js';
import { VideoJob } from './types.js';
import { Clapperboard, HelpCircle, LayoutDashboard, LogOut, Moon, Sparkles, Sliders } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard' | 'create' | 'editor'>('landing');
  const [jobs, setJobs] = useState<VideoJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  // Load all jobs from Server SQLite database
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (data.success) {
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to load jobs list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'dashboard' || view === 'editor') {
      fetchJobs();
    }
  }, [view]);

  // Keep jobs list refreshed if there is an active rendering background task
  useEffect(() => {
    const hasActiveTask = jobs.some(j => ['analyzing', 'matching_assets', 'assembling', 'rendering'].includes(j.status));
    if (!hasActiveTask) return;

    const interval = setInterval(() => {
      fetchJobs();
    }, 4000);

    return () => clearInterval(interval);
  }, [jobs]);

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this automated video project? This is irreversible.')) {
      return;
    }
    try {
      const res = await fetch(`/api/job/${jobId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setJobs(prev => prev.filter(j => j.id !== jobId));
      }
    } catch (err) {
      console.error('Failed to delete job', err);
    }
  };

  const handleCreateVideoSubmit = async (payload: {
    script: string;
    title: string;
    orientation: 'landscape' | 'portrait';
    voiceId: string;
    voiceoverDataUrl?: string;
  }) => {
    const response = await fetch('/api/create-video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Server rejected creation task');
    }

    return data.jobId; // returns jobId
  };

  const handleUpdateJobOnTimeline = async (updatedJob: VideoJob) => {
    try {
      const res = await fetch(`/api/edit-job/${updatedJob.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedJob),
      });
      const data = await res.json();
      if (data.success && data.job) {
        // Merge state
        setJobs(prev => prev.map(j => j.id === updatedJob.id ? data.job : j));
      }
    } catch (err) {
      console.error('Failed to update timeline parameters', err);
    }
  };

  // Find job details currently in editor focus
  const activeJobInEditor = jobs.find(job => job.id === selectedJobId);

  // Transition wrappers
  if (view === 'landing') {
    return <LandingPage onStart={() => setView('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Universal header HUD */}
      <header className="border-b border-white/5 bg-slate-900/40 backdrop-blur-md sticky top-0 z-40 navbar">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/10 border border-indigo-550/20 rounded-xl cursor-pointer" onClick={() => setView('landing')}>
              <Clapperboard className="w-5.5 h-5.5 text-indigo-400" />
            </div>
            <div>
              <span className="font-sans font-black text-sm tracking-tight text-white block">
                RenderVibe AI Console
              </span>
              <span className="text-[10px] font-mono text-indigo-400 block tracking-wider uppercase font-bold">
                Faceless Automator v1.1
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setView('dashboard')}
              className={`text-xs font-semibold flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                view === 'dashboard' 
                  ? 'bg-indigo-500/10 border-indigo-500/35 text-white' 
                  : 'bg-transparent border-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              SaaS Console
            </button>
            
            <button
              onClick={() => {
                setView('landing');
                setSelectedJobId(null);
              }}
              className="p-2.5 bg-slate-900 border border-slate-850 hover:border-red-500/20 text-slate-500 hover:text-red-400 rounded-xl transition cursor-pointer"
              title="Terminate session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Panel views switch */}
      <main className="flex-1">
        {view === 'dashboard' && (
          <Dashboard
            jobs={jobs}
            loading={loading}
            onCreateNew={() => setView('create')}
            onSelectJob={(jobId) => {
              setSelectedJobId(jobId);
              setActiveSceneIndex(0);
              setView('editor');
            }}
            onDeleteJob={handleDeleteJob}
          />
        )}

        {view === 'create' && (
          <VideoCreator
            onBack={() => setView('dashboard')}
            onSubmit={handleCreateVideoSubmit}
          />
        )}

        {view === 'editor' && activeJobInEditor && (
          <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
            {/* Header control line */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-900">
              <div>
                <span className="text-indigo-400 text-xs font-semibold tracking-wider block uppercase mb-1">
                  PREVIEW & TIMELINE SUITE
                </span>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  {activeJobInEditor.title}
                </h1>
              </div>

              <button
                onClick={() => setView('dashboard')}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-350 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Exit Editor
              </button>
            </div>

            {/* Split layout: Player vs Timeline params */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Player and Audio */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 h-fit">
                <VideoPlayer
                  job={activeJobInEditor}
                  activeSceneIndex={activeSceneIndex}
                  onSceneTransition={setActiveSceneIndex}
                />
              </div>

              {/* Right Column: Timeline controls */}
              <div className="lg:col-span-8">
                <TimelineEditor
                  job={activeJobInEditor}
                  activeSceneIndex={activeSceneIndex}
                  onSelectScene={setActiveSceneIndex}
                  onUpdateJob={handleUpdateJobOnTimeline}
                />
              </div>

            </div>
          </div>
        )}
      </main>

      {/* Static telemetry rail margin text */}
      <footer className="py-6 border-t border-slate-950 text-center text-[10px] text-slate-650 font-mono tracking-wide">
        Active Node sandbox node binding: 0.0.0.0:3000 | RenderVibe CPU engine live.
      </footer>
    </div>
  );
}
