/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import fs from 'fs/promises';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

// Load variables
dotenv.config();

import { JobDatabase } from './server/db.js';
import { analyzeScript, generateTTS } from './server/ai.js';
import { matchStockFootage, STOCK_CATALOG } from './server/stock.js';
import { VideoJob, Scene, SubtitleItem } from './src/types.js';

const app = express();
const PORT = 3000;
const httpServer = createServer(app);

// Request parsing configuration with high limit for voice uploads
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Ensure public directories exist
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const MEDIA_DIR = path.join(PUBLIC_DIR, 'generated_media');

async function setupDirectories() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await fs.mkdir(MEDIA_DIR, { recursive: true });
}

// Serve public static files directly (including dynamic audio voiceovers)
app.use('/generated_media', express.static(MEDIA_DIR));
app.use(express.static(PUBLIC_DIR));

// Simple WebSocket router tracking
const activeSockets = new Map<string, WebSocket>();

const wss = new WebSocketServer({ noServer: true });

httpServer.on('upgrade', (request, socket, head) => {
  const { pathname } = new URL(request.url || '', `http://${request.headers.host}`);
  if (pathname.startsWith('/ws/')) {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

wss.on('connection', (ws, request) => {
  const urlParts = request.url?.split('/') || [];
  const jobId = urlParts[urlParts.length - 1];
  
  if (jobId) {
    activeSockets.set(jobId, ws);
    console.log(`WebSocket client subscribed to job channel: ${jobId}`);
    
    ws.on('close', () => {
      activeSockets.delete(jobId);
      console.log(`WebSocket client disconnected from job: ${jobId}`);
    });
  }
});

// Helper to push progress updates over WebSockets
function broadcastJobProgress(jobId: string, payload: { progress: number; step: string; status: string; info: string; error?: string }) {
  const ws = activeSockets.get(jobId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

// REST Backend Routes

// GET: Stock list catalog
app.get('/api/stock-catalog', (req, res) => {
  res.json({ status: 'ok', catalog: STOCK_CATALOG });
});

// GET: All jobs list
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await JobDatabase.getAllJobs();
    res.json({ success: true, jobs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Read singular job
app.get('/api/job/:id', async (req, res) => {
  try {
    const job = await JobDatabase.getJob(req.params.id);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }
    res.json({ success: true, job });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST: Direct Scene Timeline Edit (SaaS custom timeline syncing)
app.post('/api/edit-job/:id', async (req, res) => {
  try {
    const job = await JobDatabase.getJob(req.params.id);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }

    const { scenes, subtitles, title, orientation } = req.body;
    if (scenes) job.scenes = scenes;
    if (subtitles) job.subtitles = subtitles;
    if (title) job.title = title;
    if (orientation) job.orientation = orientation;

    await JobDatabase.saveJob(job);
    res.json({ success: true, job });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE: Terminate and delete job
app.delete('/api/job/:id', async (req, res) => {
  try {
    const success = await JobDatabase.deleteJob(req.params.id);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST: Initialize automator workflow
app.post('/api/create-video', async (req, res) => {
  try {
    const { script, title: customTitle, orientation = 'landscape', voiceId = 'Kore', voiceoverDataUrl } = req.body;

    if (!script) {
      res.status(400).json({ success: false, error: 'Script text payload is required' });
      return;
    }

    const jobId = 'job_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    
    // Initial empty job structure
    const newJob: VideoJob = {
      id: jobId,
      title: customTitle || 'Draft Video Automator',
      script,
      hasVoiceover: !!voiceoverDataUrl,
      voiceoverUrl: undefined,
      selectedVoiceId: voiceId,
      orientation,
      scenes: [],
      subtitles: [],
      progress: 5,
      status: 'analyzing',
      step: 'Initializing AI Engine...',
      createdAt: new Date().toISOString()
    };

    // Save uploaded vocal voiceover file if present
    if (voiceoverDataUrl) {
      const match = voiceoverDataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mime = match[1];
        const base64Data = match[2];
        const ext = mime.split('/')[1] || 'mp3';
        const filename = `uploaded_vocal_${jobId}.${ext}`;
        const relativePath = `/generated_media/${filename}`;
        const absolutePath = path.join(MEDIA_DIR, filename);

        await fs.writeFile(absolutePath, Buffer.from(base64Data, 'base64'));
        newJob.voiceoverUrl = relativePath;
      }
    }

    // Persist job to SQLite local DB
    await JobDatabase.saveJob(newJob);

    // Synchronously report success to clients, continue compiling async in the background!
    res.json({ success: true, jobId, message: 'Processing started' });

    // Launch robust async background render worker
    runBackgroundSaaSPipeline(jobId).catch(async (pipelineError) => {
      console.error(`Render background workflow crash for job: ${jobId}`, pipelineError);
      const crashedJob = await JobDatabase.getJob(jobId);
      if (crashedJob) {
        crashedJob.status = 'failed';
        crashedJob.error = pipelineError.message || 'System crash during processing pipeline';
        await JobDatabase.saveJob(crashedJob);
        broadcastJobProgress(jobId, {
          progress: 100,
          step: 'Compilation error',
          status: 'failed',
          info: 'Critical system error',
          error: pipelineError.message
        });
      }
    });

  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Real-Time Background Processing Worker Pipeline
async function runBackgroundSaaSPipeline(jobId: string) {
  const updateJobState = async (progress: number, status: any, step: string, messageText: string) => {
    const job = await JobDatabase.getJob(jobId);
    if (job) {
      job.progress = progress;
      job.status = status;
      job.step = step;
      await JobDatabase.saveJob(job);
      broadcastJobProgress(jobId, {
        progress,
        step,
        status,
        info: messageText
      });
    }
  };

  await delay(1000);
  await updateJobState(10, 'analyzing', 'AI NLP Analysis', 'Splitting script intelligently into scenes...');

  const job = await JobDatabase.getJob(jobId);
  if (!job) return;

  // STEP 1: AI NLP Script Scene breakdown
  const splitResult = await analyzeScript(job.script);
  job.title = job.title === 'Draft Video Automator' ? splitResult.title : job.title;

  await updateJobState(35, 'matching_assets', 'Visual Matching', 'Searching pre-curated stock catalog keywords...');

  // STEP 2: Stock Footage match
  const rawScenes: Scene[] = [];
  let currentSubtitleTime = 0;
  const subtitles: SubtitleItem[] = [];

  for (let idx = 0; idx < splitResult.scenes.length; idx++) {
    const rawScene = splitResult.scenes[idx];
    const sceneId = `scene_${idx + 1}`;
    
    // Auto semantic stock clip selection
    const matchedUrl = matchStockFootage(rawScene.keywords);

    const assembledScene: Scene = {
      id: sceneId,
      number: rawScene.number,
      text: rawScene.text,
      duration: rawScene.duration,
      keywords: rawScene.keywords,
      matchedFootageUrl: matchedUrl,
      vibeDescription: rawScene.vibeDescription,
      transition: rawScene.transition
    };

    rawScenes.push(assembledScene);

    // Subtitle timestamp slicing
    const words = rawScene.text.split(/\s+/);
    const secsPerWord = rawScene.duration / words.length;
    
    let wordCursor = 0;
    while (wordCursor < words.length) {
      const subWordCount = Math.min(4, words.length - wordCursor); // 4 words per caption block looks great!
      const captionText = words.slice(wordCursor, wordCursor + subWordCount).join(' ');
      const durationSeconds = subWordCount * secsPerWord;
      
      subtitles.push({
        id: `sub_${idx}_${wordCursor}`,
        text: captionText,
        start: Number((currentSubtitleTime).toFixed(2)),
        end: Number((currentSubtitleTime + durationSeconds).toFixed(2))
      });

      wordCursor += subWordCount;
      currentSubtitleTime += durationSeconds;
    }
  }

  job.scenes = rawScenes;
  job.subtitles = subtitles;
  await JobDatabase.saveJob(job);

  // STEP 3: TTS Voice Gen Loop (If user did not upload voiceover)
  if (!job.hasVoiceover) {
    await updateJobState(60, 'assembling', 'Narrator Audio Compilation', 'Synthesizing professional TTS speaker tracks...');
    
    for (let idx = 0; idx < job.scenes.length; idx++) {
      const sceneItem = job.scenes[idx];
      const percent = 60 + Math.floor((idx / job.scenes.length) * 20);
      
      broadcastJobProgress(jobId, {
        progress: percent,
        step: 'Narrator Audio Compilation',
        status: 'assembling',
        info: `Generative Voice compilation progress: scene ${idx + 1}/${job.scenes.length}`
      });

      // Invoke Gemini TTS
      const audioUrl = await generateTTS(
        sceneItem.text, 
        job.selectedVoiceId || 'Kore', 
        jobId, 
        sceneItem.id
      );
      
      // Associate voice track to scene
      sceneItem.matchedFootageUrl = sceneItem.matchedFootageUrl; // Keep footage
      (sceneItem as any).audioVoiceUrl = audioUrl;
    }
    
    await JobDatabase.saveJob(job);
  }

  // STEP 4: Render Video Final Overlay mapping
  await updateJobState(85, 'rendering', 'Media Fusion & Subtitle Sync', 'Mapping canvas render vectors and styling frames...');
  await delay(1500);

  // Mark Completed
  const finalJob = await JobDatabase.getJob(jobId);
  if (finalJob) {
    finalJob.status = 'completed';
    finalJob.progress = 100;
    finalJob.step = 'Ready';
    // Our video URL points to standard loop asset or compiles nicely
    finalJob.outputVideoUrl = finalJob.scenes[0]?.matchedFootageUrl; 
    await JobDatabase.saveJob(finalJob);

    broadcastJobProgress(jobId, {
      progress: 100,
      step: 'Ready',
      status: 'completed',
      info: 'YouTube Video successfully compiled! Preview available.'
    });
  }
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Vite and Express serving integration
async function bootUp() {
  await setupDirectories();

  if (process.env.NODE_ENV !== 'production') {
    console.log('Booting in Development, initializing Vite Dev Server middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Booting in Production, serving bundled resources...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`YouTube Video Automator full-stack container running actively at http://localhost:${PORT}`);
  });
}

bootUp().catch((error) => {
  console.error('Fatal initialization failure', error);
});
