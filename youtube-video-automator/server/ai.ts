/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs/promises';
import path from 'path';

// Setup assets directory
const ASSETS_DIR = path.join(process.cwd(), 'public', 'generated_media');

// Ensure assets directory exists
async function ensureAssetsDir() {
  try {
    await fs.mkdir(ASSETS_DIR, { recursive: true });
  } catch (err) {
    // Already exists or ignore
  }
}

// Lazy initializer for GoogleGenAI Client
let clientInstance: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!clientInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not configured in the host environment. Falling back to local/stub AI processing.");
      throw new Error("GEMINI_API_KEY is required to initialize AI services.");
    }
    clientInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return clientInstance;
}

export interface AnalyzedScene {
  number: number;
  text: string;
  duration: number;
  keywords: string[];
  vibeDescription: string;
  transition: 'fade' | 'slide' | 'zoom' | 'none';
}

export interface SplitResult {
  title: string;
  scenes: AnalyzedScene[];
}

export async function analyzeScript(script: string): Promise<SplitResult> {
  await ensureAssetsDir();
  try {
    const ai = getAIClient();
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are an expert YouTube Script Analyzer and Video Producer.
      Analyze the following YouTube video script. Break it down into clear, emotionally targeted visual scenes.
      For each scene:
      1. Define a focused narration text.
      2. Estimate the duration in seconds (pacing is about 2.5 to 3 words per second, minimum scene duration of 3s, maximum of 12s).
      3. Extract highly descriptive stock video search keywords (e.g., 'aerial drone cinematic landscape mountains', 'developer hands typing glowing code', 'slow motion waves sunset'). Focus on tags Pexels/Unsplash would easily find.
      4. Suggest a visual vibe (e.g., 'cinematic dark, electric blue neon, smooth dolly shot').
      5. Choose a smart transition effect that matches the pacing.
      
      Script to analyze:
      """
      ${script}
      """`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A highly click-worthy, viral YouTube title based on this script."
            },
            scenes: {
              type: Type.ARRAY,
              description: "The chronologically ordered scenes that construct the script.",
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.INTEGER },
                  text: { type: Type.STRING, description: "Narrated segment text for this exact scene" },
                  duration: { type: Type.NUMBER, description: "Pacing duration in seconds (typically text word count divided by 2.5)." },
                  keywords: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "3 to 5 realistic search keywords for cinematic royalty-free stock footage." 
                  },
                  vibeDescription: { type: Type.STRING, description: "Detailed color tones, elements, photography angles." },
                  transition: { 
                    type: Type.STRING, 
                    enum: ["fade", "slide", "zoom", "none"],
                    description: "Transition effect entering this scene."
                  }
                },
                required: ["number", "text", "duration", "keywords", "vibeDescription", "transition"]
              }
            }
          },
          required: ["title", "scenes"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No response text returned from script analyzer");
    }

    const data = JSON.parse(response.text.trim()) as SplitResult;
    return data;

  } catch (err) {
    console.warn("AI Script Analysis failed, building dynamic fallback layout...", err);
    // Dynamic robust fallback if API key is not present or rate limited
    const paragraphs = script.split('\n').map(p => p.trim()).filter(p => p.length > 15);
    const scenes: AnalyzedScene[] = (paragraphs.length ? paragraphs : [script]).map((text, idx) => {
      const words = text.split(/\s+/).length;
      const duration = Math.max(4, Math.min(10, Math.ceil(words / 2.2)));
      const categories = ['nature cinematic', 'cyberpunk code screen', 'urban city rush', 'creative desk office', 'space nebula stars'];
      const matchedCategory = categories[idx % categories.length];
      return {
        number: idx + 1,
        text,
        duration,
        keywords: [matchedCategory, 'cinematic', 'slow motion', '4k resolution'],
        vibeDescription: `A dynamic visual showing ${matchedCategory} in high fidelity, optimized contrast.`,
        transition: idx === 0 ? 'none' : (idx % 2 === 0 ? 'fade' : 'zoom')
      };
    });

    return {
      title: "Automated Video Project",
      scenes
    };
  }
}

/**
 * Generates TTS voice narration from a script text segment.
 * Connects to gemini-3.1-flash-tts-preview or falls back nicely.
 */
export async function generateTTS(
  text: string, 
  voiceName: string = 'Kore', 
  jobId: string, 
  sceneId: string
): Promise<string> {
  await ensureAssetsDir();
  const filename = `tts_${jobId}_${sceneId}.wav`;
  const relativePath = `/generated_media/${filename}`;
  const absolutePath = path.join(ASSETS_DIR, filename);

  try {
    const ai = getAIClient();
    console.log(`Requesting Gemini TTS voice='${voiceName}' for text length: ${text.length}`);
    
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly and professionally: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName as any },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No inline raw audio PCM data returned from Gemini TTS");
    }

    // Write binary wav data
    const buffer = Buffer.from(base64Audio, 'base64');
    await fs.writeFile(absolutePath, buffer);
    console.log(`Saved TTS voice file successfully to ${absolutePath}`);
    return relativePath;

  } catch (err) {
    console.warn(`Gemini TTS failed or key missing ${voiceName}, using text-to-speech visual waveform backup.`, err);
    // We can return a visual tag, or we'll let the user's browser synthesize the voice in high fidelity in real-time!
    // Standard SpeechSynthesis is perfect for client fallback because it sounds amazing, supports multiple accents,
    // and requires absolute zero CPU overhead on local servers!
    return 'browser-speech';
  }
}
