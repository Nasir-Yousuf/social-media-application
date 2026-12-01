import React, { useState } from 'react';
import {
  Volume2,
  Headphones,
  Speaker,
  ArrowRight,
  Binary,
  Radio,
} from 'lucide-react';

const AUDIO_DEVICES = [
  {
    id: 'speaker',
    name: 'Desktop / Room Speakers',
    privacy: 'Shared Room Audio',
    mic: false,
    descEn: 'Electromagnet vibrates a paper/plastic cone to radiate sound waves across an entire room.',
    descBn: 'তড়িৎ-চৌম্বকের মাধ্যমে কাগজের পর্দা কাঁপিয়ে পুরো ঘরে শব্দ ছড়িয়ে দেয়।',
  },
  {
    id: 'headphone',
    name: 'Studio Headphones',
    privacy: '100% Private Stereo',
    mic: false,
    descEn: 'Two miniature drivers resting over your ears for private high-fidelity listening.',
    descBn: 'কানের কাছে থাকা দুটি ক্ষুদ্র স্পিকার যা সম্পূর্ণ ব্যক্তিগতভাবে গান বা অডিও শোনায়।',
  },
  {
    id: 'headset',
    name: 'VoIP / Gaming Headset (Hybrid I/O)',
    privacy: 'Private + Voice Mic',
    mic: true,
    descEn: 'Combines stereo headphones (Output) with a noise-canceling boom microphone (Input) for Zoom & gaming!',
    descBn: 'হেডফোন (আউটপুট) এবং মাইক্রোফোনের (ইনপুট) সমন্বিত হাইব্রিড ডিভাইস—অনলাইন ক্লাস ও মিটিংয়ের জন্য সেরা।',
  },
];

export const AudioOutputDacLab = ({ lang = 'both' }) => {
  const [freqHz, setFreqHz] = useState(440);
  const [deviceId, setDeviceId] = useState('headset');

  const device = AUDIO_DEVICES.find((d) => d.id === deviceId) || AUDIO_DEVICES[0];
  const toneLabel = freqHz < 250 ? 'Deep Bass (Low Pitch)' : freqHz < 2000 ? 'Human Voice / Midrange' : 'Crisp Treble (High Pitch)';

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Interactive Sound Card &amp; DAC Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 05 · Lesson 26</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Binary PCM → Sound Card DAC → Speaker Cone Vibration
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'কীভাবে সাউন্ড কার্ডের DAC ডিজিটাল বাইনারি থেকে এনালগ ভোল্টেজ ও স্পিকারে শব্দতরঙ্গ তৈরি করে দেখুন।'
              : 'Slide the frequency from 20 Hz bass to 20,000 Hz treble and trace the DAC conversion pipeline!'}
          </p>
        </div>
      </div>

      {/* Frequency Slider */}
      <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <Radio className="w-4 h-4 text-emerald-500" />
            Human Hearing Range (20 Hz – 20,000 Hz):
          </span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400">
            {freqHz.toLocaleString()} Hz · {toneLabel}
          </span>
        </div>
        <input
          type="range"
          min="20"
          max="20000"
          step="20"
          value={freqHz}
          onChange={(e) => setFreqHz(Number(e.target.value))}
          className="w-full accent-emerald-500 cursor-pointer"
        />
      </div>

      {/* 4-Stage Pipeline */}
      <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white grid grid-cols-1 md:grid-cols-7 gap-3 items-center text-xs">
        <div className="md:col-span-2 p-3.5 rounded-xl bg-neutral-900 border border-sky-500/40 space-y-1">
          <div className="text-[10px] font-bold text-sky-400 flex items-center gap-1">
            <Binary className="w-3.5 h-3.5" /> 1. Digital MP3 Bits
          </div>
          <div className="font-mono text-[11px] text-sky-200">01001011 11010010 00110101</div>
        </div>
        <div className="flex justify-center">
          <ArrowRight className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="md:col-span-2 p-3.5 rounded-xl bg-neutral-900 border border-amber-500/40 space-y-1">
          <div className="text-[10px] font-bold text-amber-400">2. Sound Card DAC + Amp</div>
          <div className="text-[11px] text-neutral-300">
            Converts binary numbers into smooth {freqHz} Hz analog voltage!
          </div>
        </div>
        <div className="md:col-span-2 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-1">
          <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 animate-pulse" /> 3. Electromagnet Cone
          </div>
          <div className="text-[11px] text-emerald-200">
            Vibrates {freqHz.toLocaleString()} times/sec moving air to your eardrum!
          </div>
        </div>
      </div>

      {/* Speaker vs Headphone vs Headset */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {AUDIO_DEVICES.map((d) => {
            const Icon = d.id === 'speaker' ? Speaker : Headphones;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDeviceId(d.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  deviceId === d.id
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{d.name}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-xs space-y-1">
          <div className="flex items-center justify-between font-black text-neutral-900 dark:text-neutral-100">
            <span>{device.name}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              {device.privacy}
            </span>
          </div>
          <p className="text-neutral-600 dark:text-neutral-300">{lang === 'bn' ? device.descBn : device.descEn}</p>
          {lang === 'both' && <p className="text-emerald-700 dark:text-emerald-400">🇧🇩 {device.descBn}</p>}
        </div>
      </div>
    </div>
  );
};

export default AudioOutputDacLab;
