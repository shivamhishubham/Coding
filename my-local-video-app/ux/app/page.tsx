// frontend/app/page.tsx
'use client';
import { useState } from 'react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [zoomSpeed, setZoomSpeed] = useState(1.05);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('zoom_speed', zoomSpeed.toString());
    formData.append('total_frames', '40'); // Kept low for 8GB system RAM safety

    try {
      const res = await fetch('http://localhost:8000/generate', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) setVideoUrl(data.video_url);
      else setError(data.error);
    } catch {
      setError('Could not reach the local python processing engine.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-8 max-w-4xl mx-auto">
      <header className="mb-8 border-b border-zinc-800 pb-4">
        <h1 className="text-xl font-bold tracking-wider uppercase text-emerald-400">Low-Spec Motion Studio</h1>
        <p className="text-xs text-zinc-500">Optimized for 2GB VRAM / 8GB RAM setups</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase text-zinc-400 mb-2">Target Image</label>
            <input type="file" accept="image/*" onChange={(e) => e.target.files && setFile(e.target.files[0])} className="text-sm text-zinc-400" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-400 mb-2">Cinematic Scale Factor</label>
            <input type="range" min="1.01" max="1.15" step="0.01" value={zoomSpeed} onChange={(e) => setZoomSpeed(Number(e.target.value))} className="w-full accent-emerald-400" />
          </div>

          <button onClick={handleGenerate} disabled={!file || loading} className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 font-bold py-3 rounded-lg text-xs uppercase tracking-wider transition">
            {loading ? 'Processing Array...' : 'Compile Motion Video'}
          </button>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="border border-zinc-800 bg-zinc-900/40 rounded-xl flex items-center justify-center p-4 min-h-[250px]">
          {loading && <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />}
          {!loading && videoUrl && <video src={videoUrl} controls autoPlay loop className="w-full rounded-lg" />}
          {!loading && !videoUrl && <p className="text-xs text-zinc-600">Output viewport ready</p>}
        </div>
      </div>
    </main>
  );
}