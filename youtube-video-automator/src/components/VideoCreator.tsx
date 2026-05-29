/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Wand2, Mic, FileText, Smartphone, Monitor, ChevronRight, Sparkles, Upload, Music, AlertCircle, X, Terminal, Volume2
} from 'lucide-react';

interface VideoCreatorProps {
  onBack: () => void;
  onSubmit: (payload: {
    script: string;
    title: string;
    orientation: 'landscape' | 'portrait';
    voiceId: string;
    voiceoverDataUrl?: string;
  }) => Promise<string>; // Returns jobId
}

const TEMPLATE_SCRIPTS = [
  {
    title: "AI Space Exploration",
    text: "The universe is expanding faster than the speed of light. Deep in the heart of distant nebulae, stars are born inside stellar nurseries of cosmic dust. In the future, advanced artificial intelligence fleets will scour the outer rim of our galaxy, charting black holes and seeking signals of biological life on remote exoplanets. Our journey has only just begun."
  },
  {
    title: "Cyberpunk Future Tech",
    text: "Welcome to New Neo City. Here, glowing holographic neon light outlines skyscraper spires, casting reflections of digital matrix codes onto wet asphalt. Advanced neural networks process millions of megabytes of information per millisecond. Society is fully integrated with digital cybernetic links, forging an era where virtual reality is indistinguishable from physical nature."
  },
  {
    title: "Deep Ocean Secrets",
    text: "Beneath the crashing golden waves lies a vast, undiscovered abyssal world. The deep ocean trenches hide pre historic creature species and geothermal volcanic vents that breathe extreme heat into dark frigid water. More humans have completed voyages into outer space than explored these silent pressure cooker valleys of the deep blue sea."
  }
];

export default function VideoCreator({ onBack, onSubmit }: VideoCreatorProps) {
  const [script, setScript] = useState('');
  const [title, setTitle] = useState('');
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [voiceId, setVoiceId] = useState('Kore');
  const [useVoiceUpload, setUseVoiceUpload] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioDataUrl, setAudioDataUrl] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState('Initiating render queue...');
  const [info, setInfo] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const socketRef = useRef<WebSocket | null>(null);

  // File Upload Handlers (Drag & drop support)
  const handleAudioUpload = (file: File) => {
    if (!file.type.startsWith('audio/')) {
      alert('Must select a standard audio narration tract! (mp3, wav, m4a)');
      return;
    }
    setAudioFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setAudioDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const loadTemplate = (text: string, tTitle: string) => {
    setScript(text);
    setTitle(tTitle);
  };

  const startPipeline = async () => {
    if (!script.trim()) {
      alert('Please provide a script text segment to analyze first!');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      setProgress(5);
      setStep('Connecting to AI Brain...');
      setLogs(['[0s] Launching pipeline request...', '[1s] Registering voice narration configs...']);

      // 1. Fire Express API Route
      const jobId = await onSubmit({
        script,
        title: title || 'RenderVibe Automated Video',
        orientation,
        voiceId: useVoiceUpload ? '' : voiceId,
        voiceoverDataUrl: useVoiceUpload ? audioDataUrl : undefined
      });

      setActiveJobId(jobId);

      // 2. Open WebSocket channel to server
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/ws/${jobId}`;
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setLogs(prev => [...prev, `[WS] Socket connection linked successfully on channel: ${jobId}`]);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          
          if (payload.status === 'failed') {
            setError(payload.error || 'Unknown rendering error');
            setIsSubmitting(false);
            ws.close();
          } else {
            setProgress(payload.progress);
            setStep(payload.step);
            setInfo(payload.info);
            setLogs(prev => [...prev, `[${payload.step}] ${payload.info}`]);

            if (payload.progress >= 100 && payload.status === 'completed') {
              ws.close();
              // Small pause then trigger reload to selection page
              setTimeout(() => {
                onBack(); // Refresh dashboard list
              }, 1000);
            }
          }
        } catch (wsErr) {
          console.error('Error handling websocket payload', wsErr);
        }
      };

      ws.onerror = (wsErr) => {
        console.error('WebSocket connection errored', wsErr);
        setLogs(prev => [...prev, '[SYSTEM] WebSockets lost, falling back to REST schema polling...']);
        pollJobState(jobId);
      };

    } catch (err: any) {
      setError(err.message || 'Pipeline failed to initiate');
      setIsSubmitting(false);
    }
  };

  // Safe REST fallback polling if websockets disconnect
  const pollJobState = async (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/job/${jobId}`);
        const data = await res.json();
        
        if (data.success && data.job) {
          const job = data.job;
          setProgress(job.progress);
          setStep(job.step);
          
          if (job.status === 'completed') {
            clearInterval(interval);
            onBack();
          } else if (job.status === 'failed') {
            clearInterval(interval);
            setError(job.error || 'Polling reported rendering failure');
            setIsSubmitting(false);
          }
        }
      } catch (err) {
        console.error('Polling error', err);
      }
    }, 2000);
  };

  const cancelAndClose = () => {
    if (socketRef.current) {
      socketRef.current.close();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 md:p-10 relative">
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-4xl mx-auto relative z-10">

        {/* Top Control Header */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-900">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </button>
          
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span className="text-white font-bold text-sm">Creations Studio</span>
          </div>
        </div>

        {/* Creation Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Controls Panel */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Title / Prompt */}
            <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
              <label className="text-white text-sm font-semibold flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-indigo-400" />
                Project Title & Concept
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your project a name (or leave empty for AI auto-title)..."
                className="w-full bg-slate-900/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition mb-4"
              />

              <label className="text-white text-sm font-semibold flex items-center justify-between gap-2 mb-3">
                <span>Narration Script Text</span>
                <span className="text-xs text-slate-500 font-mono">Word count: {script.split(/\s+/).filter(Boolean).length}</span>
              </label>
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Paste your narration text here, or select an AI template script below..."
                rows={6}
                className="w-full bg-slate-900/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition resize-none font-sans leading-relaxed"
              />

              {/* script Templates */}
              <div className="mt-4">
                <span className="text-xs text-slate-500 font-semibold block mb-2 uppercase">
                  Select a Sample Script Theme
                </span>
                <div className="flex flex-wrap gap-2">
                  {TEMPLATE_SCRIPTS.map((tmpl) => (
                    <button
                      key={tmpl.title}
                      onClick={() => loadTemplate(tmpl.text, tmpl.title)}
                      className="px-3.5 py-1.5 hover:bg-slate-900 border border-slate-800 rounded-full text-xs text-indigo-300 hover:text-white transition tracking-wide cursor-pointer"
                    >
                      {tmpl.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Audio Voiceover Options */}
            <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
              <span className="text-white text-sm font-semibold flex items-center gap-2 mb-4">
                <Mic className="w-4 h-4 text-pink-400" />
                Narration & Voiceover Source
              </span>

              {/* Selector Tabs */}
              <div className="flex border-b border-slate-800 mb-6">
                <button
                  onClick={() => setUseVoiceUpload(false)}
                  className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition cursor-pointer ${
                    !useVoiceUpload 
                      ? 'border-indigo-500 text-white' 
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Generative Voice (Gemini TTS)
                </button>
                <button
                  onClick={() => setUseVoiceUpload(true)}
                  className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition cursor-pointer ${
                    useVoiceUpload 
                      ? 'border-indigo-500 text-white' 
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Upload Voice Narration
                </button>
              </div>

              {!useVoiceUpload ? (
                <div>
                  <label className="text-slate-400 text-xs font-mono block mb-3">
                    CHOOSE AI SPEAKER NARRATOR VOICE ACCENT:
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'Kore', label: 'Kore (Crisp Male)', details: 'Clean standard' },
                      { id: 'Puck', label: 'Puck (Soft Female)', details: 'Warm & smooth' },
                      { id: 'Charon', label: 'Charon (Deep Voice)', details: 'Deep resonant' },
                      { id: 'Zephyr', label: 'Zephyr (Cheerful)', details: 'Optimized voice' }
                    ].map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setVoiceId(v.id)}
                        className={`p-3.5 rounded-xl border text-left transition relative overflow-hidden flex flex-col justify-between cursor-pointer ${
                          voiceId === v.id
                            ? 'bg-indigo-500/10 border-indigo-500'
                            : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-white text-xs font-bold font-sans block mb-1">{v.label}</span>
                        <span className="text-slate-500 text-[10px] font-mono block">{v.details}</span>
                        {voiceId === v.id && (
                          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                            <Volume2 className="w-4 h-4 text-indigo-400 animate-bounce" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div 
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) handleAudioUpload(e.dataTransfer.files[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="p-8 border-2 border-dashed border-slate-800 rounded-xl hover:border-indigo-500 bg-slate-900/10 hover:bg-slate-900/20 text-center cursor-pointer transition relative"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleAudioUpload(e.target.files[0]);
                    }}
                    accept="audio/*"
                    className="hidden"
                  />
                  
                  {audioFile ? (
                    <div className="flex flex-col items-center gap-3">
                      <Music className="w-10 h-10 text-emerald-400" />
                      <div>
                        <span className="text-white text-sm font-bold block mb-1">
                          {audioFile.name}
                        </span>
                        <span className="text-slate-500 text-xs font-mono">
                          {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setAudioFile(null);
                          setAudioDataUrl(undefined);
                        }}
                        className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-rose-455 text-[10px] rounded-full font-mono transition"
                      >
                        Remove Voice
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-10 h-10 text-indigo-400" />
                      <span className="text-slate-300 text-sm font-semibold">
                        Drag and drop your voiceover clip here, or click to browse
                      </span>
                      <span className="text-slate-500 text-xs">
                        Supports MP3, WAV, audio tracks up to 50MB
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Sizing Panel */}
          <div className="space-y-6">
            
            {/* Aspect Ratio */}
            <div className="p-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl">
              <label className="text-white text-sm font-semibold flex items-center gap-2 mb-4">
                <Smartphone className="w-4 h-4 text-teal-400" />
                Select Output Format
              </label>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setOrientation('landscape')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition cursor-pointer ${
                    orientation === 'landscape'
                      ? 'bg-teal-500/10 border-teal-500'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <Monitor className={`w-8 h-8 ${orientation === 'landscape' ? 'text-teal-400' : 'text-slate-500'}`} />
                  <div className="text-center">
                    <span className="text-white text-xs font-bold block mb-1">Landscape</span>
                    <span className="text-[10px] font-mono block text-slate-500">16:9 Youtube</span>
                  </div>
                </button>

                <button
                  onClick={() => setOrientation('portrait')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition cursor-pointer ${
                    orientation === 'portrait'
                      ? 'bg-teal-500/10 border-teal-500'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <Smartphone className={`w-8 h-8 ${orientation === 'portrait' ? 'text-teal-400' : 'text-slate-500'}`} />
                  <div className="text-center">
                    <span className="text-white text-xs font-bold block mb-1">Portrait</span>
                    <span className="text-[10px] font-mono block text-slate-500">9:16 Shorts</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Render Button */}
            <button
              onClick={startPipeline}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-95 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Wand2 className="w-4.5 h-4.5 animate-pulse" />
              Automate Video Engine
            </button>
          </div>

        </div>

      </div>

      {/* Progress Render Loader Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 backdrop-blur-xl bg-slate-950/80 flex items-center justify-center p-6">
          <div className="w-full max-w-xl p-8 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl shadow-2xl relative overflow-hidden">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
                <span className="text-white font-bold text-base">Media Assembly Engine Active</span>
              </div>
              <button 
                onClick={cancelAndClose}
                className="p-1 px-2.5 bg-slate-900 border border-slate-850 hover:border-red-500/25 text-slate-400 hover:text-red-400 rounded-xl text-xs font-mono transition"
              >
                Abrupt Cancel
              </button>
            </div>

            {/* Error view */}
            {error ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center">
                <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
                <p className="text-white text-sm font-semibold mb-1">Pipeline Rendering Failed</p>
                <p className="text-slate-400 text-xs mb-4">{error}</p>
                <button
                  onClick={() => setIsSubmitting(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs hover:border-slate-700 text-white transition"
                >
                  Modify script
                </button>
              </div>
            ) : (
              <div>
                {/* Stats */}
                <div className="flex justify-between items-center text-xs font-mono mb-2">
                  <span className="text-slate-400 block">{step}</span>
                  <span className="text-indigo-400 font-bold">{progress}%</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden mb-6 border border-slate-850">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 via-pink-400 to-indigo-400 transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* Info Text */}
                <p className="text-slate-300 text-xs font-medium mb-6 animate-pulse leading-relaxed">
                  {info || 'Scanning model coordinates. Syncing audio-waveform variables.'}
                </p>

                {/* Terminal Console Logs */}
                <div className="p-4 bg-black/60 rounded-xl border border-slate-900 h-44 overflow-y-auto font-mono text-[11px] text-slate-500 space-y-1.5 scrollbar-thin">
                  <div className="flex items-center gap-1.5 text-indigo-400/90 mb-2 border-b border-white/5 pb-1 uppercase tracking-wider text-[10px] font-bold">
                    <Terminal className="w-3.5 h-3.5" />
                    Background Compilation Logs:
                  </div>
                  {logs.map((log, idx) => (
                    <div key={idx} className="leading-relaxed">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
