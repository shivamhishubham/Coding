/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, Edit3, Film, Sliders, Play, Trash2, Clock, Check, AlignLeft, RefreshCw, Eye
} from 'lucide-react';
import { VideoJob, Scene } from '../types.js';
import { STOCK_CATALOG } from '../../server/stock.js';

interface TimelineEditorProps {
  job: VideoJob;
  activeSceneIndex: number;
  onSelectScene: (idx: number) => void;
  onUpdateJob: (updatedJob: VideoJob) => Promise<void>;
}

export default function TimelineEditor({ job, activeSceneIndex, onSelectScene, onUpdateJob }: TimelineEditorProps) {
  const [editingScene, setEditingScene] = useState<Scene | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const startEdit = (scene: Scene) => {
    setEditingScene({ ...scene });
  };

  const handleSaveSceneEdit = async () => {
    if (!editingScene) return;

    try {
      setIsSaving(true);
      const updatedScenes = [...job.scenes];
      const idx = updatedScenes.findIndex(s => s.id === editingScene.id);
      if (idx > -1) {
        updatedScenes[idx] = editingScene;
      }

      const updatedJob: VideoJob = {
        ...job,
        scenes: updatedScenes
      };

      await onUpdateJob(updatedJob);
      setEditingScene(null);
    } catch (err) {
      console.error('Error saving scene edits', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-sans font-bold text-white flex items-center gap-2">
          <Film className="w-5 h-5 text-indigo-400" />
          Interactive Video Timeline Tracks
        </h2>
        <span className="text-xs text-slate-500 font-mono">
          Total Duration: {job.scenes.reduce((sum, s) => sum + s.duration, 0).toFixed(1)}s
        </span>
      </div>

      {/* Multi-Track Timeline Container */}
      <div className="bg-slate-900/50 p-4 border border-slate-950 rounded-xl space-y-4 overflow-x-auto">
        
        {/* Track 1: Media Loops / Visuals */}
        <div className="min-w-[600px]">
          <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            <Film className="w-3.5 h-3.5 text-indigo-400" />
            B-Roll Video Loop Track
          </div>
          
          <div className="flex gap-2 p-1.5 bg-black/30 rounded-xl">
            {job.scenes.map((scene, idx) => {
              const isSelected = activeSceneIndex === idx;
              return (
                <button
                  key={scene.id}
                  onClick={() => onSelectScene(idx)}
                  style={{ flexGrow: scene.duration }}
                  className={`relative p-3.5 rounded-lg border text-left transition overflow-hidden min-w-[120px] transition group select-none cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-500/10 border-indigo-500'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className="relative z-10 text-[10px] font-mono text-indigo-300 font-bold block mb-1">
                    SCENE_0{idx + 1}
                  </span>
                  
                  {/* Subtle fallback image if we have matching loops */}
                  <div className="relative z-10 text-white text-xs font-bold font-sans truncate pr-4">
                    {scene.keywords[0] || 'Visual footage'}
                  </div>
                  
                  <span className="relative z-10 text-[10px] font-mono text-slate-500 block">
                    {scene.duration}s • {scene.transition}
                  </span>

                  {/* Edit Pencil icon */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(scene);
                    }}
                    className="absolute right-2 top-2 p-1 bg-black/60 border border-white/10 rounded-md text-slate-400 hover:text-white transition opacity-0 group-hover:opacity-100 cursor-pointer"
                    title="Edit scene parameters"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </button>
              );
            })}
          </div>
        </div>

        {/* Track 2: Script Vocal Subscriptions */}
        <div className="min-w-[600px]">
          <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            <AlignLeft className="w-3.5 h-3.5 text-pink-400" />
            Narration Subtitle Track
          </div>

          <div className="flex gap-2 p-1.5 bg-black/30 rounded-xl">
            {job.scenes.map((scene, idx) => {
              const isSelected = activeSceneIndex === idx;
              return (
                <div
                  key={`sub-track-${scene.id}`}
                  style={{ flexGrow: scene.duration }}
                  onClick={() => onSelectScene(idx)}
                  className={`p-3 rounded-lg border text-left min-w-[120px] cursor-pointer transition select-none ${
                    isSelected
                      ? 'bg-pink-500/10 border-pink-500/50'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <p className="text-[11px] text-slate-300 line-clamp-2 leading-tight">
                    "{scene.text}"
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Pop-up Modals: Scene Parameter Adjuster */}
      {editingScene && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-slate-950/70 flex items-center justify-center p-6">
          <div className="w-full max-w-lg p-6 backdrop-blur-md bg-slate-900 border border-white/10 rounded-2xl shadow-2xl relative">
            <h3 className="text-white font-sans font-bold text-lg mb-6 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              Adjust Scene {editingScene.number} parameters
            </h3>

            {/* Input Script segment */}
            <div className="space-y-4">
              <div>
                <label className="text-slate-400 text-xs font-semibold uppercase block mb-1.5">
                  Narration script lines
                </label>
                <textarea
                  value={editingScene.text}
                  onChange={(e) => setEditingScene({ ...editingScene, text: e.target.value })}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition leading-relaxed text-slate-100"
                />
              </div>

              {/* Slicers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 text-xs font-semibold uppercase block mb-1.5">
                    Duration (seconds)
                  </label>
                  <input
                    type="number"
                    value={editingScene.duration}
                    onChange={(e) => setEditingScene({ ...editingScene, duration: Math.max(2, parseFloat(e.target.value) || 3) })}
                    min={2}
                    max={20}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 text-xs font-semibold uppercase block mb-1.5">
                    Scene entry transitions
                  </label>
                  <select
                    value={editingScene.transition}
                    onChange={(e) => setEditingScene({ ...editingScene, transition: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                  >
                    <option value="none">None (Instant Cut)</option>
                    <option value="fade">Cross Fade</option>
                    <option value="slide">Slide In</option>
                    <option value="zoom">Dynamic Zoom</option>
                  </select>
                </div>
              </div>

              {/* B roll switcher */}
              <div>
                <label className="text-slate-400 text-xs font-semibold uppercase block mb-1.5">
                  Select Visual stock template
                </label>
                <div className="grid grid-cols-3 gap-2 overflow-y-auto max-h-44 p-1 bg-slate-950 border border-slate-850 rounded-lg">
                  {STOCK_CATALOG.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setEditingScene({ ...editingScene, matchedFootageUrl: cat.url, keywords: [cat.category, ...editingScene.keywords] })}
                      className={`p-2 rounded-lg text-left transition select-none flex flex-col justify-between h-20 border text-[10px] cursor-pointer ${
                        editingScene.matchedFootageUrl === cat.url
                          ? 'bg-indigo-500/10 border-indigo-500 text-white'
                          : 'bg-transparent border-slate-900 text-slate-500 hover:border-slate-800 hover:text-slate-300'
                      }`}
                    >
                      <span className="font-bold block truncate">{cat.title}</span>
                      <span className="font-mono text-[9px] text-slate-600 block">{cat.category}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom controls */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-950">
                <button
                  onClick={() => setEditingScene(null)}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-900 hover:border-slate-700 text-slate-400 rounded-xl text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSceneEdit}
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                >
                  {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  Apply Settings
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
