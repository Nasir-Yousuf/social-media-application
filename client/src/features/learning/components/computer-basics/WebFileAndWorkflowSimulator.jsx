import React, { useState, useEffect } from 'react';
import {
  FileCode2,
  Palette,
  Sparkles,
  ZoomIn,
  Play,
  RotateCcw,
  Layers,
  CheckCircle2,
} from 'lucide-react';

const FILE_TYPES = [
  { ext: '.html, .htm', type: 'HTML', cat: 'Core Web', role: 'Creates webpage structure & content (headings, links, forms).' },
  { ext: '.css', type: 'CSS', cat: 'Core Web', role: 'Controls layout, colors, spacing, typography & responsiveness.' },
  { ext: '.js', type: 'JavaScript', cat: 'Core Web', role: 'Adds live interactivity, button logic & dynamic updates.' },
  { ext: '.json', type: 'JSON', cat: 'Data & Server', role: 'Lightweight structured data exchange between server & browser.' },
  { ext: '.xml', type: 'XML', cat: 'Data & Server', role: 'Tag-based structured data storage & transfer (feeds, configs).' },
  { ext: '.php', type: 'PHP', cat: 'Data & Server', role: 'Server-side scripting powering dynamic web applications.' },
  { ext: '.svg', type: 'SVG', cat: 'Images', role: 'Math-based scalable vector graphics (logos/icons) — never blurs!' },
  { ext: '.jpg, .jpeg', type: 'JPEG/JPG', cat: 'Images', role: 'Lossy compressed format ideal for real-world photographs.' },
  { ext: '.png', type: 'PNG', cat: 'Images', role: 'Lossless high-quality images supporting transparent backgrounds.' },
  { ext: '.gif', type: 'GIF', cat: 'Images', role: 'Simple looping frame animations and small graphics.' },
  { ext: '.webp', type: 'WebP', cat: 'Images', role: 'Modern compressed web images with small file size & crisp quality.' },
  { ext: '.avif', type: 'AVIF', cat: 'Images', role: 'Ultra-modern, next-gen highly compressed web image format.' },
  { ext: '.mp4', type: 'MP4', cat: 'Media & Fonts', role: 'Standard streaming web video format.' },
  { ext: '.mp3', type: 'MP3', cat: 'Media & Fonts', role: 'Compressed web audio format.' },
  { ext: '.ico', type: 'ICO', cat: 'Media & Fonts', role: 'Tiny icon displayed in your browser tab (Favicon).' },
  { ext: '.woff, .woff2', type: 'WOFF/WOFF2', cat: 'Media & Fonts', role: 'Compressed custom typography fonts loaded by browsers.' },
];

const DEV_WORKFLOW = [
  { stage: 1, name: 'Planning', tools: 'Goals, Target Users, Feature Scope', desc: 'Decide WHY the website exists, who will use it, and what features are needed before writing any code.' },
  { stage: 2, name: 'Designing', tools: 'Wireframes, Mockups, Colors, Typography', desc: 'Sketch the layout and user interface (UI) so pages feel intuitive on desktop and mobile.' },
  { stage: 3, name: 'Front-End Dev', tools: 'HTML + CSS + JavaScript', desc: 'Build everything the user sees and clicks inside the browser.' },
  { stage: 4, name: 'Back-End Dev', tools: 'PHP, Python, Java, Node.js, APIs', desc: 'Implement server-side logic, user authentication, security checks, and APIs.' },
  { stage: 5, name: 'Database Dev', tools: 'MySQL, PostgreSQL, MongoDB', desc: 'Design tables/collections to safely store users, posts, orders, and dynamic records.' },
  { stage: 6, name: 'Testing', tools: 'Bugs, Links, Security, Speed, Mobile', desc: 'Verify zero broken links, fast loading, mobile responsiveness, and cross-browser support.' },
  { stage: 7, name: 'Deployment', tools: 'Hosting Server, Domain + SSL/HTTPS', desc: 'Upload the project, link DNS domain name, enable HTTPS padlock, and launch publicly.' },
  { stage: 8, name: 'Maintenance ↺', tools: 'Bug Fixes, Updates, Monitoring, Features', desc: 'Continuously monitor performance, patch security holes, and add new features in an ongoing loop!' },
];

export const WebFileAndWorkflowSimulator = ({ lang = 'both', initialTab = 'files' }) => {
  const [activeTab, setActiveTab] = useState(initialTab); // 'files' | 'workflow'

  // TAB 1: Browser Layer Toggle + SVG vs Raster Zoom + File Filter
  const [enableCss, setEnableCss] = useState(true);
  const [enableJs, setEnableJs] = useState(true);
  const [demoClicks, setDemoClicks] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [fileCat, setFileCat] = useState('All');

  // TAB 2: 8-Stage Workflow Stepper
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [isTouring, setIsTouring] = useState(false);

  useEffect(() => {
    if (!isTouring) return;
    const timer = setTimeout(() => {
      if (activeStageIdx < DEV_WORKFLOW.length - 1) {
        setActiveStageIdx((i) => i + 1);
      } else {
        setIsTouring(false);
      }
    }, 950);
    return () => clearTimeout(timer);
  }, [isTouring, activeStageIdx]);

  const filteredFiles =
    fileCat === 'All' ? FILE_TYPES : FILE_TYPES.filter((f) => f.cat === fileCat);

  const stageObj = DEV_WORKFLOW[activeStageIdx];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              Interactive Web Files &amp; Workflow Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · Assets &amp; Lifecycle</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            {activeTab === 'files'
              ? 'Browser Rendering (HTML + CSS + JS), SVG vs. PNG & 16 Web File Types'
              : 'The 8-Stage Web Development Workflow Loop'}
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'ব্রাউজার কীভাবে HTML, CSS ও JavaScript একত্র করে, SVG ও PNG-র পার্থক্য এবং ওয়েবসাইট তৈরির ৮টি ধাপ দেখুন।'
              : 'Strip away CSS or JS to see what each file does inside a browser, zoom in on SVG vs PNG, or tour the 8-stage build loop!'}
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'files'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            Browser &amp; 16 File Types
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('workflow')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'workflow'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            8-Stage Dev Loop
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: BROWSER RENDERING LAYERS + SVG VS PNG + 16 FILE TYPES
         ======================================================== */}
      {activeTab === 'files' && (
        <div className="space-y-6">
          {/* Interactive Browser Layer Stripper + SVG vs PNG Zoom */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Live HTML/CSS/JS Layer Preview */}
            <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-sky-400 flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  <span>1. Live Browser Layer Inspector</span>
                </span>
                <div className="flex items-center gap-1.5 text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30">
                    HTML: ON
                  </span>
                  <button
                    type="button"
                    onClick={() => setEnableCss((c) => !c)}
                    className={`px-2 py-0.5 rounded border cursor-pointer transition-all ${
                      enableCss
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                        : 'bg-neutral-900 text-neutral-500 border-neutral-700 line-through'
                    }`}
                  >
                    CSS: {enableCss ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnableJs((j) => !j)}
                    className={`px-2 py-0.5 rounded border cursor-pointer transition-all ${
                      enableJs
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-neutral-900 text-neutral-500 border-neutral-700 line-through'
                    }`}
                  >
                    JS: {enableJs ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Simulated Webpage Viewport */}
              <div
                className={
                  enableCss
                    ? 'rounded-xl p-4 bg-gradient-to-br from-sky-900/50 to-emerald-900/40 border border-sky-500/40 space-y-3 transition-all'
                    : 'rounded-none p-3 bg-white text-black font-serif space-y-2 border border-neutral-400 transition-all'
                }
              >
                <div className={enableCss ? 'text-base font-black text-white' : 'text-lg font-bold underline'}>
                  Welcome to My Site
                </div>
                <p className={enableCss ? 'text-xs text-neutral-200' : 'text-xs text-black'}>
                  {enableCss
                    ? 'CSS gives me colors, rounded cards, and clean spacing!'
                    : 'CSS is OFF! Only raw unstyled HTML skeleton remains.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (enableJs) setDemoClicks((d) => d + 1);
                  }}
                  className={
                    enableCss
                      ? 'px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer'
                      : 'px-2 py-0.5 border border-black bg-neutral-200 text-black text-xs cursor-pointer'
                  }
                >
                  {enableJs ? `Like Button (${demoClicks} clicks)` : 'Dead Button (JS is OFF)'}
                </button>
              </div>

              <div className="flex items-center gap-4 text-[11px] text-neutral-400">
                <span className="flex items-center gap-1"><FileCode2 className="w-3.5 h-3.5 text-orange-400" /> HTML = Skeleton</span>
                <span className="flex items-center gap-1"><Palette className="w-3.5 h-3.5 text-sky-400" /> CSS = Style</span>
                <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> JS = Brain</span>
              </div>
            </div>

            {/* SVG Vector vs Raster Bitmap Microscope */}
            <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                  <ZoomIn className="w-4 h-4" />
                  <span>2. Vector (.svg) vs. Raster (.png/.jpg) Microscope</span>
                </span>
                <span className="font-mono text-xs font-black text-emerald-300">{zoomScale}x Zoom</span>
              </div>

              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={zoomScale}
                onChange={(e) => setZoomScale(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-neutral-900 border border-emerald-500/30 text-center space-y-2 overflow-hidden">
                  <div className="text-[11px] font-bold text-emerald-400">.SVG (Math Curves)</div>
                  <div className="h-20 flex items-center justify-center overflow-hidden bg-black/50 rounded-lg">
                    <svg
                      viewBox="0 0 40 40"
                      className="w-10 h-10 transition-transform duration-200"
                      style={{ transform: `scale(${1 + (zoomScale - 1) * 0.25})` }}
                    >
                      <circle cx="20" cy="20" r="16" fill="none" stroke="#10b981" strokeWidth="3" />
                      <path d="M12 20 L18 26 L29 14" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="text-[10px] text-neutral-400">Always razor sharp at {zoomScale}x!</div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-900 border border-amber-500/30 text-center space-y-2 overflow-hidden">
                  <div className="text-[11px] font-bold text-amber-400">.PNG / .JPG (Pixel Grid)</div>
                  <div className="h-20 flex items-center justify-center overflow-hidden bg-black/50 rounded-lg">
                    <div
                      className="grid grid-cols-5 gap-0.5 transition-transform duration-200"
                      style={{
                        transform: `scale(${1 + (zoomScale - 1) * 0.28})`,
                        filter: zoomScale >= 4 ? 'contrast(1.3)' : 'none',
                      }}
                    >
                      {[
                        0, 1, 1, 1, 0,
                        1, 0, 0, 0, 1,
                        1, 0, 1, 0, 1,
                        1, 0, 0, 0, 1,
                        0, 1, 1, 1, 0,
                      ].map((on, pIdx) => (
                        <span
                          key={pIdx}
                          className={`w-1.5 h-1.5 ${on ? 'bg-amber-400' : 'bg-transparent'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    {zoomScale >= 4 ? 'Blocky pixel squares visible!' : 'Fixed pixel grid'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 16 Web File Types Filter Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100">
                All 16 Common Web File Types (Filter by Purpose)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Core Web', 'Data & Server', 'Images', 'Media & Fonts'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFileCat(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      fileCat === cat
                        ? 'bg-sky-600 text-white'
                        : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {filteredFiles.map((f) => (
                <div
                  key={f.type}
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-neutral-900 dark:text-white">{f.type}</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400">
                      {f.ext}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-snug">
                    {f.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: 8-STAGE WEB DEVELOPMENT WORKFLOW LOOP
         ======================================================== */}
      {activeTab === 'workflow' && (
        <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DEV_WORKFLOW.map((st, idx) => {
              const active = idx === activeStageIdx;
              const done = idx < activeStageIdx;
              return (
                <button
                  key={st.stage}
                  type="button"
                  onClick={() => {
                    setIsTouring(false);
                    setActiveStageIdx(idx);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-emerald-400 bg-emerald-500/20 scale-[1.03] shadow-lg shadow-emerald-500/20'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                        : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span>Stage {st.stage}</span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-xs font-black text-white mt-1">{st.name}</div>
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-black text-emerald-400">
                Stage {stageObj.stage}: {stageObj.name}
              </span>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                {stageObj.tools}
              </span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">{stageObj.desc}</p>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveStageIdx(0);
                setIsTouring(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Tour All 8 Stages</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsTouring(false);
                setActiveStageIdx(0);
              }}
              className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebFileAndWorkflowSimulator;
