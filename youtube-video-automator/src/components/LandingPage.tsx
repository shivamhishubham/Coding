/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Play, Sparkles, Cpu, Video, Download, RefreshCw, Layers, Clapperboard } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      {/* Navigation */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
            <Clapperboard className="w-6 h-6 text-indigo-400" />
          </div>
          <span className="font-sans font-bold tracking-tight text-xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-indigo-400">
            RenderVibe AI
          </span>
        </div>
        <button
          onClick={onStart}
          className="px-5 py-2 hover:bg-slate-900 border border-slate-800 rounded-xl text-sm font-medium transition cursor-pointer"
        >
          Launch Console
        </button>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-8"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Next-Gen AI Script-to-Video Engine
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-sans font-black tracking-tight leading-[1.1] mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-400"
        >
          Script. Narrate.<br />Automate YouTube.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl mx-auto text-slate-400 text-base md:text-lg leading-relaxed mb-10"
        >
          Turn scripts and recordings into faceless YouTube videos and viral Shorts instantly. Our serverless AI splits scenes, pairs stock footage, generates subtitles, and syncs AI narrator voicing on tap.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <button
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-95 text-white font-semibold rounded-xl flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-500/20 transition group cursor-pointer"
          >
            Start Crafting Free
            <Play className="w-4.5 h-4.5 transition-transform group-hover:translate-x-0.5" />
          </button>
          <a
            href="#features"
            className="w-full sm:w-auto px-8 py-4 hover:bg-slate-900 border border-slate-800 rounded-xl font-medium text-slate-300 hover:text-white transition text-center"
          >
            Learn More
          </a>
        </motion.div>
      </section>

      {/* Workflow Showcase */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-900">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-sans font-bold tracking-tight text-white mb-4">
            How It Works
          </h2>
          <p className="max-w-md mx-auto text-slate-400 text-sm">
            Unlock fully automated video creation with 4 high-performance pipelines.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Box 1 */}
          <div className="p-8 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl flex flex-col justify-between group hover:border-indigo-500/30 transition">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl w-fit mb-6">
              <Cpu className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-lg font-sans font-bold text-white mb-2">1. Intelligent script split</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Gemini AI parses your textual instructions, generates click-worthy video concepts, and breaks files down into sequenced, time-measured scenes.
              </p>
            </div>
          </div>

          {/* Box 2 */}
          <div className="p-8 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl flex flex-col justify-between group hover:border-pink-500/30 transition">
            <div className="p-3 bg-pink-500/10 border border-pink-500/20 rounded-xl w-fit mb-6">
              <Video className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h3 className="text-lg font-sans font-bold text-white mb-2">2. Visual Loop Matching</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Applies advanced semantic keyword filters to map cinematic background stock footage tracks, blending custom color grades onto the timeline.
              </p>
            </div>
          </div>

          {/* Box 3 */}
          <div className="p-8 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl flex flex-col justify-between group hover:border-cyan-500/30 transition">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl w-fit mb-6">
              <Layers className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-lg font-sans font-bold text-white mb-2">3. Subtitle & Voice Fusion</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Synthesizes clear multithreaded AI narrator voicings (or handles voice uploads) and auto-generates exact time-coded captioned subtitles.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Performance Specs badge */}
        <div className="mt-16 p-6 backdrop-blur-md bg-white/2 border border-white/5 rounded-2xl text-center flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
            <span className="text-slate-300 text-sm font-semibold text-left">
              Hardware-Optimized: Runs comfortably on Intel Core i5 | 8GB RAM | Zero CUDA GPU targets required!
            </span>
          </div>
          <span className="text-indigo-300 text-xs font-mono bg-indigo-505/10 px-3 py-1.5 rounded-full border border-indigo-500/20">
            FAST CPU COMPILE
          </span>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-900 py-8 text-center text-slate-500 text-xs">
        <p>© 2026 RenderVibe. Crafted with Gemini & Node.js sandboxed deployment architecture.</p>
      </footer>
    </div>
  );
}
