import React, { useState } from 'react';
import { Calculator, KeyRound, ShieldCheck, ShieldX, Sparkles } from 'lucide-react';
import {
  divisionRemainderHash,
  midSquareHash,
  foldingHash,
  computeVisualDigest128,
} from '../../utils/cipherAndHashLab';

const SLIDE_EMPLOYEE_IDS = [3205, 7148, 2345];

export const HashMathAndPasswordVaultLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('methods'); // 'methods' | 'password' | 'attacks'
  const [employeeKey, setEmployeeKey] = useState(3205);
  const [primeM, setPrimeM] = useState(97);
  const [oneBased, setOneBased] = useState(false);
  const [reverseFold, setReverseFold] = useState(false);

  // Slide 19 Password Verifier State
  const [storedPassword, setStoredPassword] = useState('CyberLion@2026');
  const [loginAttempt, setLoginAttempt] = useState('CyberLion@2026');
  const [attackCard, setAttackCard] = useState('preimage');

  const safeKey = Math.max(100, Math.min(99999, Number(employeeKey) || 3205));
  const divRes = divisionRemainderHash(safeKey, primeM, oneBased);
  const midRes = midSquareHash(safeKey, 2);
  const foldRes = foldingHash(safeKey, 2, reverseFold);

  const storedHash = computeVisualDigest128(storedPassword || ' ');
  const attemptHash = computeVisualDigest128(loginAttempt || ' ');
  const loginGranted = storedHash.rawHex === attemptHash.rawHex;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Hash Algorithms, Math &amp; Login Vault
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 10 · Slides 17–27</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Simple Hash Formulas, Password Storage Vault &amp; Security Properties
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'Division, Mid-Square ও Folding হ্যাশ গাণিতিকভাবে কীভাবে কাজ করে এবং কেন সার্ভার পাসওয়ার্ড সরাসরি সেভ না করে হ্যাশ সেভ করে তা দেখুন।'
              : 'Test Division-Remainder, Mid-Square & Folding math on Slide 25–27 IDs, and step inside Slide 19’s one-way password login checker.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          {[
            { id: 'methods', label: 'Simple Hash Math', icon: Calculator },
            { id: 'password', label: 'Slide 19 Login Vault', icon: KeyRound },
            { id: 'attacks', label: '3 Resistance Properties', icon: Sparkles },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  tab === t.id
                    ? 'bg-white dark:bg-neutral-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'methods' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-neutral-500">Slide 25–27 IDs:</span>
            {SLIDE_EMPLOYEE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setEmployeeKey(id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  safeKey === id
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
                }`}
              >
                k = {id}
              </button>
            ))}
            <input
              type="number"
              value={employeeKey}
              onChange={(e) => setEmployeeKey(e.target.value)}
              className="w-28 px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Division Remainder */}
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-sky-500/5">
              <div className="text-xs font-black text-sky-700 dark:text-sky-300">
                1. Division-Remainder Method
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <label className="font-bold">Prime m:</label>
                <select
                  value={primeM}
                  onChange={(e) => setPrimeM(Number(e.target.value))}
                  className="px-2 py-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono"
                >
                  <option value={97}>97 (Slide 25)</option>
                  <option value={89}>89</option>
                  <option value={53}>53</option>
                </select>
                <button
                  type="button"
                  onClick={() => setOneBased((v) => !v)}
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-bold cursor-pointer"
                >
                  {oneBased ? 'H = mod + 1' : 'H = mod'}
                </button>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs space-y-1">
                <div>
                  H({divRes.k}) = {divRes.k} mod {divRes.m} {oneBased ? '+ 1' : ''}
                </div>
                <div className="text-lg font-black text-sky-600 dark:text-sky-400">
                  Address → {String(divRes.address).padStart(2, '0')}
                </div>
              </div>
            </div>

            {/* Mid-Square */}
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-purple-500/5">
              <div className="text-xs font-black text-purple-700 dark:text-purple-300">
                2. Mid-Square Method (Slide 26)
              </div>
              <div className="text-[11px] text-neutral-500">
                Square k, then pick middle digits (4th &amp; 5th from right):
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs space-y-1">
                <div className="break-all">
                  k² ={' '}
                  {midRes.squaredStr.split('').map((ch, idx) => {
                    const highlighted =
                      idx >= midRes.startIdxInRaw && idx < midRes.startIdxInRaw + 2;
                    return (
                      <span
                        key={idx}
                        className={
                          highlighted
                            ? 'bg-purple-500/25 text-purple-700 dark:text-purple-300 font-black px-0.5 rounded'
                            : 'text-neutral-500'
                        }
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
                <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                  Address → {midRes.slice}
                </div>
              </div>
            </div>

            {/* Folding */}
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-amber-500/5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-700 dark:text-amber-300">
                  3. Folding Method (Slide 27)
                </span>
                <button
                  type="button"
                  onClick={() => setReverseFold((v) => !v)}
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[10px] font-bold cursor-pointer"
                >
                  {reverseFold ? 'Reverse Fold ON' : 'Direct Fold'}
                </button>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs space-y-1">
                <div>
                  Parts: {foldRes.processedParts.join(' + ')} = {foldRes.rawSum}
                </div>
                {foldRes.droppedCarry > 0 && (
                  <div className="text-[11px] text-rose-500 font-bold">
                    Leading carry ({foldRes.droppedCarry}xx) dropped!
                  </div>
                )}
                <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                  Address → {foldRes.paddedAddress}
                </div>
                {safeKey === 2345 && !reverseFold && (
                  <div className="text-[10px] text-neutral-400 font-sans">
                    Exact math is 23 + 45 = 68 (Slide 27 printed 77 via typo for 23 + 54).
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'password' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {/* Alice sets password */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-neutral-50 dark:bg-neutral-900/40">
            <div className="text-xs font-black text-indigo-600 dark:text-indigo-400">
              1. Registration (Alice)
            </div>
            <label className="text-[11px] font-bold text-neutral-500 block">
              Alice’s Real Password (P_A):
            </label>
            <input
              type="text"
              value={storedPassword}
              onChange={(e) => setStoredPassword(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-xs"
            />
            <p className="text-[11px] text-neutral-500">
              System hashes P_A before saving — plaintext NEVER enters disk!
            </p>
          </div>

          {/* Server table */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-amber-500/5">
            <div className="text-xs font-black text-amber-700 dark:text-amber-300">
              2. Bob Server Password File (Even if leaked!)
            </div>
            <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono">
              <div className="grid grid-cols-3 bg-neutral-100 dark:bg-neutral-900 p-2 font-bold">
                <span>User ID</span>
                <span className="col-span-2">Stored Hash h(P_A)</span>
              </div>
              <div className="grid grid-cols-3 bg-white dark:bg-neutral-950 p-2">
                <span className="font-bold">alice</span>
                <span className="col-span-2 text-amber-600 dark:text-amber-400 break-all">
                  {storedHash.rawHex.slice(0, 20)}...
                </span>
              </div>
            </div>
            <p className="text-[11px] text-neutral-500">
              One-way pre-image resistance stops thieves from recovering &quot;{storedPassword}&quot; from that hash!
            </p>
          </div>

          {/* Login Test */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-emerald-500/5">
            <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
              3. Login Attempt h(Pass) == h(P_A)?
            </div>
            <input
              type="text"
              value={loginAttempt}
              onChange={(e) => setLoginAttempt(e.target.value)}
              placeholder="Enter password to test..."
              className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-xs"
            />
            <div className="font-mono text-[10px] p-2 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 break-all">
              h(Pass) = {attemptHash.rawHex.slice(0, 20)}...
            </div>
            <div
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                loginGranted
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
              }`}
            >
              {loginGranted ? <ShieldCheck className="w-4 h-4" /> : <ShieldX className="w-4 h-4" />}
              <span>{loginGranted ? 'GRANT ACCESS (Hashes Match!)' : 'DENY ACCESS (Mismatch)'}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'attacks' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: 'preimage',
                title: 'Pre-Image Resistance (One-Way)',
                given: 'Attacker has ONLY Digest h = 8FD87558...',
                goal: 'Find ANY message m where hash(m) === h.',
                why: 'Protects leaked password hashes & sealed commitments.',
              },
              {
                id: 'second',
                title: 'Second Pre-Image Resistance',
                given: 'Attacker has Message m1 ("Pay Bob $10") AND hash(m1).',
                goal: 'Craft different m2 ("Pay Eve $999") with hash(m2) === hash(m1).',
                why: 'Stops attackers swapping a signed contract with an evil contract.',
              },
              {
                id: 'collision',
                title: 'Collision Resistance (Birthday Attack)',
                given: 'Attacker searches ANY two differing messages (m1 ≠ m2).',
                goal: 'Produce matching digest hash(m1) === hash(m2).',
                why: 'Requires hash length ≥ 2× pre-image strength to foil Birthday Attack (why MD5/SHA-1 retired in favor of SHA-256!).',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAttackCard(item.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  attackCard === item.id
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>

          {(() => {
            const active =
              attackCard === 'preimage'
                ? {
                    name: 'Pre-Image Resistance (Slide 22)',
                    formula: 'Given h → Infeasible to find m with H(m) = h',
                    analogy: 'You are handed a fruit smoothie and asked to reconstruct the exact whole strawberries and bananas.',
                    detail: 'Makes a hash a "one-way function" — trivial forward, practically impossible backward.',
                  }
                : attackCard === 'second'
                  ? {
                      name: 'Second Pre-Image Resistance (Slide 22)',
                      formula: 'Given m1 → Infeasible to find m2 ≠ m1 with H(m1) = H(m2)',
                      analogy: 'Alice holds a key for Room 101; Eve tries to cut a completely different key that also unlocks Room 101.',
                      detail: 'Guarantees a signed message cannot be silently modified without invalidating its digest.',
                    }
                  : {
                      name: 'Collision Resistance / Strong Collision (Slide 23)',
                      formula: 'Infeasible to find ANY pair (m1 ≠ m2) with H(m1) = H(m2)',
                      analogy: 'Birthday Paradox: Only ~23 people in a room give a 50% chance TWO share some birthday (even though 365 days exist!).',
                      detail: 'Because of the Birthday Attack, hash digests must be at least TWICE as long (e.g., SHA-256 = 256 bits) to guarantee 128-bit collision security!',
                    };
            return (
              <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-1.5 text-xs">
                <div className="font-black text-emerald-700 dark:text-emerald-300 text-sm">{active.name}</div>
                <div className="font-mono font-bold text-neutral-800 dark:text-neutral-200">{active.formula}</div>
                <p className="text-neutral-600 dark:text-neutral-300"><strong>Analogy:</strong> {active.analogy}</p>
                <p className="text-neutral-600 dark:text-neutral-400">{active.detail}</p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default HashMathAndPasswordVaultLab;
