import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Car,
  Check,
  Coins,
  Disc,
  Lock,
  Palette,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Tag,
  Unlock,
} from 'lucide-react';
import api from '../../../api/client';
import socketService from '../../../services/socket';
import LazyRacing3DScene from './LazyRacing3DScene';
import {
  CAR_CATALOG,
  DECAL_PRESETS,
  NEON_PRESETS,
  PAINT_PRESETS,
  WHEEL_PRESETS,
  getDefaultRacingProfile,
  getGraphicsPreference,
  getPlayerGarage,
  getRacingProfile,
  savePlayerGarage,
  saveRacingProfileLocally,
  setGraphicsPreference,
} from '../../../utils/racingStorage';

export default function GarageView({
  currentUser = null,
  isAuthenticated = false,
  activeRoomCode = null,
  onBackToHub = null,
  onStartRace = null,
}) {
  const [garage, setGarage] = useState(() => getPlayerGarage(currentUser));
  const [profile, setProfile] = useState(() => ({
    ...getDefaultRacingProfile(),
    ...getRacingProfile(currentUser),
  }));
  const [activeTab, setActiveTab] = useState('cars'); // 'cars' | 'paint' | 'neon' | 'decal' | 'wheel' | 'plate'
  const [autoRotate, setAutoRotate] = useState(true);
  const [prefer2D, setPrefer2D] = useState(() => getGraphicsPreference());
  const [saving, setSaving] = useState(false);
  const [unlockingId, setUnlockingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setGarage(getPlayerGarage(currentUser));
    setProfile({ ...getDefaultRacingProfile(), ...getRacingProfile(currentUser) });
    if (!isAuthenticated) return;

    let cancelled = false;
    api
      .get('/typing/racing/profile')
      .then((res) => {
        if (cancelled) return;
        const p = res.data?.profile;
        if (p) {
          setProfile(p);
          saveRacingProfileLocally(p, currentUser);
          if (p.garage) {
            setGarage((prev) => {
              const merged = { ...prev, ...p.garage };
              savePlayerGarage(merged, currentUser);
              return merged;
            });
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [currentUser, isAuthenticated]);

  const unlockedCars = new Set(
    garage.unlockedCars?.length
      ? garage.unlockedCars
      : CAR_CATALOG.filter((c) => c.unlockedByDefault).map((c) => c.id)
  );
  const unlockedCosmetics = new Set(garage.unlockedCosmetics || []);

  const isCosmeticUnlocked = (item) =>
    item.unlockedByDefault || unlockedCosmetics.has(item.key);

  const selectedCar = CAR_CATALOG.find((c) => c.id === garage.selectedCarId) || CAR_CATALOG[0];

  const handleToggle2D = () => {
    const next = !prefer2D;
    setPrefer2D(next);
    setGraphicsPreference(next);
  };

  const handleUnlockItem = async (type, id, item) => {
    if (!isAuthenticated) {
      setFeedback({ type: 'error', text: 'Sign in or create an account to earn coins and unlock items.' });
      return;
    }
    if (profile.level < item.minLevel) {
      setFeedback({ type: 'error', text: `Requires Racer Level ${item.minLevel}.` });
      return;
    }
    if (profile.coins < item.costCoins) {
      setFeedback({ type: 'error', text: `Need ${item.costCoins} coins (${profile.coins} available).` });
      return;
    }

    setUnlockingId(id);
    setFeedback(null);
    try {
      const res = await api.post('/typing/racing/garage/unlock', { type, id });
      const updated = res.data?.profile;
      if (updated) {
        setProfile(updated);
        saveRacingProfileLocally(updated, currentUser);
        if (updated.garage) {
          const nextGarage = {
            ...garage,
            ...updated.garage,
            ...(type === 'car'
              ? { selectedCarId: id }
              : type === 'cosmetic' && id.startsWith('paint:')
                ? { paintColor: item.value }
                : type === 'cosmetic' && id.startsWith('neon:')
                  ? { neonUnderglow: item.value }
                  : type === 'cosmetic' && id.startsWith('decal:')
                    ? { decalId: item.value }
                    : type === 'cosmetic' && id.startsWith('wheel:')
                      ? { wheelId: item.value }
                      : {}),
          };
          setGarage(nextGarage);
          savePlayerGarage(nextGarage, currentUser);
        }
      }
      setFeedback({ type: 'success', text: res.data?.message || 'Unlocked & equipped!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not unlock item',
      });
    } finally {
      setUnlockingId(null);
    }
  };

  const handleSaveAndEquip = async () => {
    setSaving(true);
    setFeedback(null);

    const payload = {
      selectedCarId: garage.selectedCarId,
      paintColor: garage.paintColor,
      neonUnderglow: garage.neonUnderglow,
      decalId: garage.decalId,
      wheelId: garage.wheelId,
      licensePlate: (garage.licensePlate || 'RACER')
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 8) || 'RACER',
    };

    try {
      savePlayerGarage({ ...garage, ...payload }, currentUser);
      if (isAuthenticated && !currentUser?.isGuest) {
        const res = await api.put('/typing/racing/garage', payload);
        if (res.data?.garage) {
          savePlayerGarage({ ...garage, ...res.data.garage }, currentUser);
          setGarage((prev) => ({ ...prev, ...res.data.garage }));
        }
      } else if (isAuthenticated && currentUser?.isGuest) {
        try {
          await api.put('/typing/racing/garage', payload);
        } catch {
          // Safe fallback for ephemeral guest
        }
      }

      if (activeRoomCode && socketService.getIsConnected()) {
        await socketService.updateRaceGarage(activeRoomCode, payload);
      }

      setFeedback({ type: 'success', text: 'Garage build saved and synced!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Saved locally; account sync failed.',
      });
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'cars', label: 'Car Models', icon: Car },
    { id: 'paint', label: 'Paint', icon: Palette },
    { id: 'neon', label: 'Neon', icon: Sparkles },
    { id: 'decal', label: 'Decals', icon: Tag },
    { id: 'wheel', label: 'Wheels', icon: Disc },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-800 bg-slate-950/90 px-4 sm:px-6 py-4">
        <div className="flex items-center gap-3">
          {onBackToHub && (
            <button
              type="button"
              onClick={onBackToHub}
              className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 p-2 text-slate-300 transition"
              title="Back to Racing Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              3D Car Garage & Workshop
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Purely cosmetic personalization — zero typing or speed advantages
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-bold text-sky-300">
            Level {profile.level || 1}
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300">
            <Coins className="w-3.5 h-3.5" />
            {profile.coins || 0} Coins
          </div>
        </div>
      </div>

      {/* Main Split: 3D Turntable Showcase + Customization Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 3D Interactive Turntable */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative h-[300px] sm:h-[380px] rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
            <LazyRacing3DScene
              sceneMode="garage"
              carConfig={garage}
              autoRotate={autoRotate}
              force2D={prefer2D}
              onToggle2D={(val) => {
                setPrefer2D(val);
                setGraphicsPreference(val);
              }}
            />

            {/* Floating Overlay Controls */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <div className="pointer-events-auto rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-1.5 backdrop-blur-md">
                <div className="text-xs font-black text-white">{selectedCar.name}</div>
                <div className="text-[10px] text-sky-300">{selectedCar.tier} Class</div>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                    autoRotate
                      ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                      : 'bg-slate-950/80 border-slate-700 text-slate-400'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {autoRotate ? 'Spinning' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={handleToggle2D}
                  className="rounded-xl border border-slate-700 bg-slate-950/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white backdrop-blur-md transition"
                >
                  {prefer2D ? '3D View' : '2D View'}
                </button>
              </div>
            </div>

            <div className="absolute bottom-3 left-3 pointer-events-none text-[10px] text-slate-400 bg-slate-950/70 px-2.5 py-1 rounded-lg">
              Drag to orbit 360° · Scroll to zoom
            </div>
          </div>

          {/* License Plate + Save Strip */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <label htmlFor="garage-plate-input" className="text-xs font-semibold text-slate-300">
                License Plate
              </label>
              <input
                id="garage-plate-input"
                type="text"
                maxLength={8}
                value={garage.licensePlate || ''}
                onChange={(e) =>
                  setGarage((prev) => ({
                    ...prev,
                    licensePlate: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
                  }))
                }
                placeholder="RACER"
                className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold tracking-widest text-sky-300 uppercase focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {onStartRace && (
                <button
                  type="button"
                  onClick={async () => {
                    await handleSaveAndEquip();
                    onStartRace();
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition"
                >
                  Test on Track
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveAndEquip}
                data-testid="garage-save-btn"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 disabled:opacity-60 px-4 py-2 text-xs font-black text-slate-950 transition shadow-lg shadow-sky-500/20"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save & Equip'}
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium ${
                feedback.type === 'error'
                  ? 'border-rose-500/40 bg-rose-950/35 text-rose-200'
                  : 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>

        {/* Customization Panel */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-950/90 p-4 flex flex-col gap-3">
          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {activeTab === 'cars' &&
              CAR_CATALOG.map((car) => {
                const owned = unlockedCars.has(car.id);
                const equipped = garage.selectedCarId === car.id;
                const busy = unlockingId === car.id;
                return (
                  <div
                    key={car.id}
                    className={`rounded-2xl border p-3 flex items-center justify-between gap-3 transition ${
                      equipped
                        ? 'border-sky-400 bg-sky-950/30'
                        : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={car.image}
                        alt={car.name}
                        className="w-16 h-11 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-white truncate">{car.name}</span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-sky-300">
                            {car.tier}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{car.description}</p>
                        {!owned && (
                          <p className="text-[10px] text-amber-300 font-semibold mt-0.5">
                            Lv {car.minLevel} · {car.costCoins} Coins
                          </p>
                        )}
                      </div>
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        onClick={() =>
                          setGarage((prev) => ({
                            ...prev,
                            selectedCarId: car.id,
                          }))
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold shrink-0 transition ${
                          equipped
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                            : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Select'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUnlockItem('car', car.id, car)}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-300 shrink-0 transition"
                      >
                        {busy ? <Sparkles className="w-3 h-3 animate-spin" /> : <Unlock className="w-3 h-3" />}
                        {car.costCoins}c
                      </button>
                    )}
                  </div>
                );
              })}

            {activeTab === 'paint' && (
              <div className="grid grid-cols-2 gap-2">
                {PAINT_PRESETS.map((p) => {
                  const owned = isCosmeticUnlocked(p);
                  const equipped = garage.paintColor === p.value;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      disabled={unlockingId === p.key}
                      onClick={() =>
                        owned
                          ? setGarage((prev) => ({ ...prev, paintColor: p.value }))
                          : handleUnlockItem('cosmetic', p.key, p)
                      }
                      className={`rounded-2xl border p-2.5 flex items-center justify-between gap-2 text-left transition ${
                        equipped
                          ? 'border-sky-400 bg-sky-950/35'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: p.value }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{p.label}</div>
                          <div className="text-[10px] text-slate-400">
                            {owned ? (equipped ? 'Active' : 'Unlocked') : `Lv${p.minLevel} · ${p.costCoins}c`}
                          </div>
                        </div>
                      </div>
                      {!owned && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'neon' && (
              <div className="grid grid-cols-2 gap-2">
                {NEON_PRESETS.map((n) => {
                  const owned = isCosmeticUnlocked(n);
                  const equipped = garage.neonUnderglow === n.value;
                  return (
                    <button
                      key={n.key}
                      type="button"
                      disabled={unlockingId === n.key}
                      onClick={() =>
                        owned
                          ? setGarage((prev) => ({ ...prev, neonUnderglow: n.value }))
                          : handleUnlockItem('cosmetic', n.key, n)
                      }
                      className={`rounded-2xl border p-2.5 flex items-center justify-between gap-2 text-left transition ${
                        equipped
                          ? 'border-sky-400 bg-sky-950/35'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: n.value, boxShadow: `0 0 12px ${n.value}` }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{n.label}</div>
                          <div className="text-[10px] text-slate-400">
                            {owned ? (equipped ? 'Active' : 'Unlocked') : `Lv${n.minLevel} · ${n.costCoins}c`}
                          </div>
                        </div>
                      </div>
                      {!owned && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'decal' &&
              DECAL_PRESETS.map((d) => {
                const owned = isCosmeticUnlocked(d);
                const equipped = garage.decalId === d.value;
                return (
                  <div
                    key={d.key}
                    className={`rounded-2xl border p-3 flex items-center justify-between transition ${
                      equipped ? 'border-sky-400 bg-sky-950/30' : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{d.label}</div>
                      <div className="text-[10px] text-slate-400">
                        {owned ? 'Ready to apply' : `Requires Level ${d.minLevel} · ${d.costCoins} Coins`}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={unlockingId === d.key}
                      onClick={() =>
                        owned
                          ? setGarage((prev) => ({ ...prev, decalId: d.value }))
                          : handleUnlockItem('cosmetic', d.key, d)
                      }
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        equipped
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : owned
                            ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                            : 'bg-amber-500/15 border border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {equipped ? 'Equipped' : owned ? 'Apply' : `${d.costCoins}c`}
                    </button>
                  </div>
                );
              })}

            {activeTab === 'wheel' &&
              WHEEL_PRESETS.map((w) => {
                const owned = isCosmeticUnlocked(w);
                const equipped = garage.wheelId === w.value;
                return (
                  <div
                    key={w.key}
                    className={`rounded-2xl border p-3 flex items-center justify-between transition ${
                      equipped ? 'border-sky-400 bg-sky-950/30' : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{w.label}</div>
                      <div className="text-[10px] text-slate-400">
                        {owned ? 'Ready to mount' : `Requires Level ${w.minLevel} · ${w.costCoins} Coins`}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={unlockingId === w.key}
                      onClick={() =>
                        owned
                          ? setGarage((prev) => ({ ...prev, wheelId: w.value }))
                          : handleUnlockItem('cosmetic', w.key, w)
                      }
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        equipped
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : owned
                            ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                            : 'bg-amber-500/15 border border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {equipped ? 'Mounted' : owned ? 'Mount' : `${w.costCoins}c`}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
