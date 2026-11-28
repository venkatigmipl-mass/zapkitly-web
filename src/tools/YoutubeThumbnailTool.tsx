import React, { useState } from 'react';
import { Download, Copy, Check, Eye, Sparkles } from 'lucide-react';

export function YoutubeThumbnailTool() {
  const [url, setUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [videoId, setVideoId] = useState('dQw4w9WgXcQ');
  const [copied, setCopied] = useState<string | null>(null);

  const extractVideoId = (input: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = input.match(regExp);
    return match && match[2].length === 11 ? match[2] : input.trim().length === 11 ? input.trim() : 'dQw4w9WgXcQ';
  };

  const handleUrlChange = (val: string) => {
    setUrl(val);
    const id = extractVideoId(val);
    setVideoId(id);
  };

  const thumbnails = [
    { label: 'Max Resolution (HD / 4K)', quality: 'maxresdefault', res: '1280 x 720' },
    { label: 'High Quality (HQ)', quality: 'hqdefault', res: '480 x 360' },
    { label: 'Standard Quality (SD)', quality: 'sddefault', res: '640 x 480' },
    { label: 'Medium Quality (MQ)', quality: 'mqdefault', res: '320 x 180' },
  ];

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const loadSample = () => {
    handleUrlChange('https://www.youtube.com/watch?v=jNQXAC9IVRw');
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              YouTube Thumbnail Extractor & Feed Mockup
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Extract high-res maxresdefault thumbnail URLs and preview how titles and artwork look in user feeds.
            </p>
          </div>
          <button
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
          >
            <Sparkles className="h-4 w-4" />
            <span>Load Sample Video</span>
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              YouTube Video URL or ID
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {thumbnails.map((thumb) => {
              const imgUrl = `https://img.youtube.com/vi/${videoId}/${thumb.quality}.jpg`;
              return (
                <div key={thumb.quality} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                  <div className="relative aspect-video bg-slate-900">
                    <img
                      src={imgUrl}
                      alt={thumb.label}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                      }}
                    />
                    <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-xs">
                      {thumb.res}
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{thumb.label}</h4>
                      <p className="text-xs text-slate-500 font-mono truncate max-w-[220px]">{imgUrl}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(imgUrl, thumb.quality)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        {copied === thumb.quality ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copied === thumb.quality ? 'Copied' : 'Copy URL'}</span>
                      </button>
                      <a
                        href={imgUrl}
                        target="_blank"
                        rel="noreferrer"
                        download={`${videoId}-${thumb.quality}.jpg`}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="h-4 w-4 text-indigo-500" />
              <span>YouTube Home Feed Card Mockup Preview</span>
            </h3>
            <div className="mt-4 max-w-sm rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                  alt="Feed preview"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  14:20
                </span>
              </div>
              <div className="mt-3 flex gap-3">
                <div className="h-9 w-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  ZK
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                    Mastering Client-Side Web Architecture in 2026 (Full Guide & Walkthrough)
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">ZapKitly Creator • 125K views • 2 days ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
