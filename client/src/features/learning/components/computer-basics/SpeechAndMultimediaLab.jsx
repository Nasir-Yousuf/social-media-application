import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Volume2,
  AudioLines,
  ArrowRight,
  Play,
} from 'lucide-react';

const VOICE_SAMPLES = [
  { id: 'weather', audio: '"What is the weather in Dhaka?"', phonemes: 'w-ah-t / ih-z / dh-uh / w-eh-dh-er', text: 'What is the weather in Dhaka?' },
  { id: 'code', audio: '"Open browser and search Python"', phonemes: 'oh-p-uh-n / b-r-aw-z-er / p-ai-th-ah-n', text: 'Open browser and search Python' },
];

export const SpeechAndMultimediaLab = ({ lang = 'both' }) => {
  const [mode, setMode] = useState('stt'); // 'stt' | 'tts'
  const [sampleIdx, setSampleIdx] = useState(0);
  const [ttsInput, setTtsInput] = useState('In 200 meters, turn left onto Binary Street.');
  const [sampleRateKhz, setSampleRateKhz] = useState(44.1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const sample = VOICE_SAMPLES[sampleIdx];

  const handlePlayTts = () => {
    setIsSpeaking(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(ttsInput);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Fallback visual pulse below
      }
    }
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    speakTimerRef.current = setTimeout(() => setIsSpeaking(false), 1400);
  };

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
              Interactive Audio &amp; Speech Pipeline
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 04 · Lesson 22</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Microphone ADC Sampling, Speech-to-Text (STT) &amp; Text-to-Speech (TTS)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'শব্দতরঙ্গ কীভাবে ৪৪.১ kHz এডিসি দিয়ে ডিজিটাল হয় এবং STT ও TTS কীভাবে কাজ করে দেখুন।'
              : 'Explore Microphone ADC sampling rates and compare Speech-to-Text (Ear) vs. Speech Synthesis (Voice)!'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setMode('stt')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'stt' ? 'bg-violet-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            STT (Voice → Text)
          </button>
          <button
            type="button"
            onClick={() => setMode('tts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'tts' ? 'bg-emerald-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            TTS (Text → Voice)
          </button>
        </div>
      </div>

      {/* ADC Sampling Slider */}
      <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <AudioLines className="w-4 h-4 text-violet-500" />
            Sound Card ADC Sampling Rate:
          </span>
          <span className="font-mono text-violet-600 dark:text-violet-400">
            {sampleRateKhz} kHz ({Math.round(sampleRateKhz * 1000).toLocaleString()} samples/sec)
          </span>
        </div>
        <div className="flex gap-2">
          {[8, 16, 44.1, 96].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setSampleRateKhz(rate)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                sampleRateKhz === rate
                  ? 'bg-violet-600 text-white border-violet-500'
                  : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {rate} kHz
            </button>
          ))}
        </div>
        <div className="text-[10px] text-neutral-400">
          {sampleRateKhz === 8
            ? 'Telephone voice quality (low bandwidth)'
            : sampleRateKhz === 44.1
              ? 'CD-quality audio standard (44,100 voltage measurements/sec)'
              : sampleRateKhz === 96
                ? 'Studio mastering high-resolution PCM audio'
                : 'Wideband VoIP speech clarity'}
        </div>
      </div>

      {mode === 'stt' ? (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
          <div className="flex flex-wrap gap-2">
            {VOICE_SAMPLES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSampleIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  sampleIdx === idx ? 'bg-violet-600 text-white' : 'bg-neutral-900 border border-neutral-800 text-neutral-400'
                }`}
              >
                Mic Sample #{idx + 1}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-3 items-center text-xs">
            <div className="md:col-span-2 p-3.5 rounded-xl bg-neutral-900 border border-violet-500/40 space-y-1">
              <div className="text-[10px] font-bold text-violet-400 flex items-center gap-1">
                <Mic className="w-3.5 h-3.5" /> 1. Acoustic Wave
              </div>
              <div className="font-semibold">{sample.audio}</div>
            </div>
            <div className="flex justify-center">
              <ArrowRight className="w-4 h-4 text-violet-400" />
            </div>
            <div className="md:col-span-2 p-3.5 rounded-xl bg-neutral-900 border border-sky-500/40 space-y-1">
              <div className="text-[10px] font-bold text-sky-400">2. ADC + Phonemes</div>
              <div className="font-mono text-[11px] text-sky-200">{sample.phonemes}</div>
            </div>
            <div className="md:col-span-2 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-1">
              <div className="text-[10px] font-bold text-emerald-400">3. Editable Digital Text</div>
              <div className="font-mono font-bold text-emerald-200">{sample.text}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={ttsInput}
              onChange={(e) => setTtsInput(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handlePlayTts}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isSpeaking ? 'Synthesizing Voice...' : 'Speak via TTS'}</span>
            </button>
          </div>
          <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center gap-2 text-xs text-emerald-300 font-mono">
            <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce text-emerald-400' : 'text-neutral-500'}`} />
            <span>
              {isSpeaking
                ? 'DAC converting phonetic syllables into speaker sound waves!'
                : 'Screen Readers (NVDA / JAWS) use TTS to empower visually impaired learners.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpeechAndMultimediaLab;
