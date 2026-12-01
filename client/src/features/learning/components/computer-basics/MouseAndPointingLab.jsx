import React, { useState } from 'react';
import {
  Mouse,
  MousePointerClick,
  Camera,
  Move,
  CheckCircle2,
} from 'lucide-react';

const POINTING_DEVICES = [
  {
    id: 'optical',
    name: 'Optical / Laser Mouse',
    sensor: 'LED + CMOS Camera (1,500+ FPS)',
    descEn: 'Takes thousands of micro-photos per second of surface texture to compute exact ΔX and ΔY cursor movement with zero moving parts.',
    descBn: 'প্রতি সেকেন্ডে ১৫০০+ ছবি তুলে নিখুঁতভাবে ΔX ও ΔY নড়াচড়া মাপে; কোনো ধুলো জমার ভয় নেই।',
  },
  {
    id: 'mechanical',
    name: 'Mechanical Ball Mouse',
    sensor: 'Rubber Ball + X/Y Rollers',
    descEn: 'Rolled a rubber-coated steel ball against perpendicular X and Y optical encoder wheels; easily clogged by desk dust.',
    descBn: 'রাবারের বল X ও Y অক্ষের চাকা ঘোরাত, কিন্তু টেবিলের ধুলো জমে প্রায়ই আটকে যেত।',
  },
  {
    id: 'trackball',
    name: 'Trackball',
    sensor: 'Stationary Base + Thumb Ball',
    descEn: 'An upside-down mouse: the base never moves while your thumb spins the ball. Ideal for cramped desks, ships & radar!',
    descBn: 'উল্টানো মাউসের মতো—বডি স্থির থাকে এবং বৃদ্ধাঙ্গুলি দিয়ে বল ঘুরিয়ে কার্সর চালানো যায়।',
  },
  {
    id: 'joystick',
    name: 'Joystick',
    sensor: '360° Pivot Lever',
    descEn: 'Sends continuous directional X-Y angles to flight simulators, CAD engineering tools, and arcade games.',
    descBn: '৩৬০° লিভার যা ফ্লাইট সিমুলেটর, গেমিং ও CAD ডিজাইনে ব্যবহৃত হয়।',
  },
];

export const MouseAndPointingLab = ({ lang = 'both' }) => {
  const [cursorCoords, setCursorCoords] = useState({ x: 120, y: 80, dx: 0, dy: 0 });
  const [techniqueLog, setTechniqueLog] = useState('Hover, Click, Double-Click, Right-Click, or Drag the blue file below!');
  const [completedTechniques, setCompletedTechniques] = useState({});
  const [fileDropped, setFileDropped] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState('optical');

  const markTechnique = (key, message) => {
    setCompletedTechniques((prev) => ({ ...prev, [key]: true }));
    setTechniqueLog(message);
  };

  const handlePadMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nextX = Math.max(0, Math.round(e.clientX - rect.left));
    const nextY = Math.max(0, Math.round(e.clientY - rect.top));
    setCursorCoords((prev) => ({
      x: nextX,
      y: nextY,
      dx: nextX - prev.x,
      dy: nextY - prev.y,
    }));
    if (!completedTechniques.point) {
      markTechnique('point', '1. Pointing detected! Optical sensor reading ΔX/ΔY.');
    }
  };

  const device = POINTING_DEVICES.find((d) => d.id === selectedDevice) || POINTING_DEVICES[0];
  const masteredCount = Object.keys(completedTechniques).length;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              Interactive Pointing &amp; Optical Sensor Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 04 · Lesson 20</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Optical Mouse Camera, 5 Hand Techniques &amp; Pointing Devices
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'মাউসপ্যাডে কার্সর ঘুরিয়ে অপটিক্যাল ΔX/ΔY সেন্সর দেখুন এবং ৫টি মাউস কৌশল অনুশীলন করুন।'
              : 'Move across the optical tracking pad to inspect ΔX/ΔY deltas and practice all 5 mouse actions!'}
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
          Techniques Tested: {masteredCount} / 5
        </span>
      </div>

      {/* Optical Pad + 5 Techniques Practice */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          onMouseMove={handlePadMove}
          className="lg:col-span-7 rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4 relative overflow-hidden"
        >
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-400 font-bold">
              <Camera className="w-4 h-4" /> Optical LED Pad (1,500 FPS)
            </span>
            <span className="text-emerald-400">
              X:{cursorCoords.x} Y:{cursorCoords.y} | ΔX:{cursorCoords.dx} ΔY:{cursorCoords.dy}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => markTechnique('click', '2. Left-Click! File/button selected.')}
              onDoubleClick={() => markTechnique('dblclick', '3. Double-Click! Program launched.')}
              onContextMenu={(e) => {
                e.preventDefault();
                markTechnique('rightclick', '5. Right-Click! Shortcut Context Menu opened.');
              }}
              className="p-4 rounded-xl bg-neutral-900 border border-sky-500/40 hover:border-sky-400 text-left space-y-1 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-xs font-black text-sky-400">
                <MousePointerClick className="w-4 h-4" /> Interactive Target Button
              </div>
              <p className="text-[11px] text-neutral-400">
                Try Single-Click, Double-Click, or Right-Click right here!
              </p>
            </button>

            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-2">
              <div
                draggable
                onDragStart={() => setFileDropped(false)}
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-grab active:cursor-grabbing"
              >
                <Move className="w-3.5 h-3.5" />
                <span>report.pdf</span>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  setFileDropped(true);
                  markTechnique('drag', '4. Drag-and-Drop completed! File moved into folder.');
                }}
                className={`px-3 py-2 rounded-lg border-2 border-dashed text-[11px] font-bold transition-all ${
                  fileDropped
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-neutral-700 text-neutral-400'
                }`}
              >
                {fileDropped ? '✓ Moved!' : 'Drop Folder'}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-black/50 border border-neutral-800 text-xs font-mono text-amber-300">
            Event: {techniqueLog}
          </div>
        </div>

        {/* 5 Techniques Checklist + Pointing Devices */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
            <div className="text-xs font-black text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
              <Mouse className="w-4 h-4 text-sky-500" /> 5 Essential Mouse Techniques
            </div>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {[
                { key: 'point', label: '1. Pointing (Hover)' },
                { key: 'click', label: '2. Clicking (Left-Click)' },
                { key: 'dblclick', label: '3. Double-Clicking' },
                { key: 'drag', label: '4. Dragging (Drag & Drop)' },
                { key: 'rightclick', label: '5. Right-Clicking (Context Menu)' },
              ].map((t) => (
                <div
                  key={t.key}
                  className={`px-3 py-1.5 rounded-lg border flex items-center justify-between ${
                    completedTechniques[t.key]
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold'
                      : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-500'
                  }`}
                >
                  <span>{t.label}</span>
                  {completedTechniques[t.key] && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pointing Device Comparator */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {POINTING_DEVICES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDevice(d.id)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                selectedDevice === d.id
                  ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-xs space-y-1">
          <div className="font-black text-neutral-900 dark:text-neutral-100">
            {device.name} · <span className="font-mono text-sky-600 dark:text-sky-400">{device.sensor}</span>
          </div>
          <p className="text-neutral-600 dark:text-neutral-300">{lang === 'bn' ? device.descBn : device.descEn}</p>
          {lang === 'both' && <p className="text-emerald-700 dark:text-emerald-400">🇧🇩 {device.descBn}</p>}
        </div>
      </div>
    </div>
  );
};

export default MouseAndPointingLab;
