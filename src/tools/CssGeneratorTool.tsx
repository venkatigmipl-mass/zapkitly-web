import React, { useState } from 'react';
import { Copy, Check, Sparkles, Sliders } from 'lucide-react';

export function CssGeneratorTool() {
  const [color1, setColor1] = useState('#4f46e5');
  const [color2, setColor2] = useState('#ec4899');
  const [angle, setAngle] = useState(135);
  const [blur, setBlur] = useState(16);
  const [opacity, setOpacity] = useState(0.2);
  const [radius, setRadius] = useState(24);
  const [copied, setCopied] = useState(false);

  const cssCode = `/* Glassmorphic Card with Mesh Gradient */
background: linear-gradient(${angle}deg, ${color1}, ${color2});
padding: 3rem;
border-radius: ${radius}px;

.glass-card {
  background: rgba(255, 255, 255, ${opacity});
  backdrop-filter: blur(${blur}px);
  -webkit-backdrop-filter: blur(${blur}px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}`;

  const tailwindSnippet = `className="backdrop-blur-md bg-white/${Math.round(opacity * 100)} border border-white/30 rounded-[${radius}px] shadow-2xl p-12"`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    setColor1('#3b82f6');
    setColor2('#8b5cf6');
    setAngle(45);
    setBlur(20);
    setOpacity(0.25);
    setRadius(32);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Visual CSS Gradient Mesh & Glassmorphism Card Generator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Interactive sliders for frosted glass cards, backdrop blur, and vibrant gradients with one-click CSS copy.
            </p>
          </div>
          <button
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
          >
            <Sparkles className="h-4 w-4" />
            <span>Load Sample Style</span>
          </button>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {/* Controls */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Gradient Color 1
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={color1}
                    onChange={(e) => setColor1(e.target.value)}
                    className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={color1}
                    onChange={(e) => setColor1(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Gradient Color 2
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={color2}
                    onChange={(e) => setColor2(e.target.value)}
                    className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={color2}
                    onChange={(e) => setColor2(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Gradient Angle: {angle}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Backdrop Blur: {blur}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={blur}
                  onChange={(e) => setBlur(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Glass Opacity: {Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.9}
                  step={0.05}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Border Radius: {radius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={48}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* Live Preview & CSS Output */}
          <div className="space-y-6">
            <div
              style={{ background: `linear-gradient(${angle}deg, ${color1}, ${color2})` }}
              className="relative flex min-h-[220px] items-center justify-center rounded-2xl p-8 shadow-lg"
            >
              <div
                style={{
                  background: `rgba(255, 255, 255, ${opacity})`,
                  backdropFilter: `blur(${blur}px)`,
                  WebkitBackdropFilter: `blur(${blur}px)`,
                  borderRadius: `${radius}px`,
                }}
                className="border border-white/40 p-8 text-center text-slate-900 shadow-2xl dark:text-white"
              >
                <h3 className="font-display text-xl font-bold">Glassmorphic Card</h3>
                <p className="mt-1 text-xs opacity-90">Frosted glass frosted overlay on live mesh gradient</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-5 text-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase">CSS Code</h3>
                <button
                  onClick={() => handleCopy(cssCode)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied CSS' : 'Copy CSS'}</span>
                </button>
              </div>
              <pre className="max-h-40 overflow-y-auto font-mono text-xs text-emerald-400 leading-relaxed whitespace-pre-wrap">
                {cssCode}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
