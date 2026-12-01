import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Search,
  Send,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import api from '../../../api/client';
import socketService from '../../../services/socket';
import { getCarModel, getPlayerGarage } from '../../../utils/racingStorage';

export default function RaceInviteModal({
  isOpen,
  onClose,
  roomCode = null,
  roomName = '',
  currentUser = null,
  defaultMode = 'words_100',
  defaultDifficulty = 'intermediate',
  onRoomReady = null,
}) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeCode, setActiveCode] = useState(roomCode || '');
  const [invitedIds, setInvitedIds] = useState({});
  const [sendingId, setSendingId] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveCode(roomCode || '');
  }, [roomCode]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    api
      .get('/typing/users/online')
      .then((res) => {
        if (!cancelled) {
          setUsers(Array.isArray(res.data?.users) ? res.data.users : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Sign in to invite Clearfeed friends.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.username || '').toLowerCase().includes(q) ||
        (u.name || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  if (!isOpen) return null;

  const ensureRoomCreated = async () => {
    if (activeCode) return activeCode;
    const garage = getPlayerGarage(currentUser);
    const created = await socketService.createRaceRoom({
      name: roomName || `${currentUser?.username || 'Racer'}'s Private Room`,
      visibility: 'private',
      config: { mode: defaultMode, difficulty: defaultDifficulty },
      carConfig: garage,
    });
    const newRoom = created?.room;
    if (!newRoom?.code) {
      throw new Error('Could not create private room');
    }
    setActiveCode(newRoom.code);
    if (onRoomReady) onRoomReady(newRoom);
    return newRoom.code;
  };

  const handleCopyInviteLink = async () => {
    try {
      const code = await ensureRoomCreated();
      const url = `${window.location.origin}/typing?room=${code}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError(err.message || 'Unable to generate invite link');
    }
  };

  const handleInviteFriend = async (friend) => {
    setSendingId(friend._id);
    setError('');
    try {
      const code = await ensureRoomCreated();
      await api.post(`/typing/rooms/${code}/invite`, { targetUserId: friend._id });
      setInvitedIds((prev) => ({ ...prev, [friend._id]: true }));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send invitation');
    } finally {
      setSendingId(null);
    }
  };

  const inviteUrl = activeCode ? `${window.location.origin}/typing?room=${activeCode}` : '';

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Invite Friends to 3D Typing Race"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" />
              Invite Friends to Race
            </h3>
            <p className="text-xs text-slate-400">
              {activeCode ? (
                <>
                  Private Room <span className="font-mono font-bold text-sky-300">{activeCode}</span>
                </>
              ) : (
                'Select a friend or copy an instant room invite link'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close invite modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shareable Room Link Box */}
        <div className="px-5 py-3.5 bg-slate-900/40 border-b border-slate-800/80 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied
                ? 'Invite Link Copied!'
                : activeCode
                  ? 'Copy Private Room Link'
                  : 'Create Room & Copy Link'}
            </button>

            {inviteUrl && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Race me in Clearfeed 3D Typing Arena! Room ${activeCode}: ${inviteUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-2 text-xs font-semibold text-emerald-300 transition"
              >
                WhatsApp <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {inviteUrl && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-[11px] text-sky-300 truncate">
              {inviteUrl}
            </div>
          )}
        </div>

        {/* Friend Search */}
        <div className="px-5 pt-3 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search racers by @username or name..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          {error && (
            <div className="mt-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}
        </div>

        {/* Real Clearfeed Users List */}
        <div className="px-5 pb-4 overflow-y-auto flex-1 space-y-2">
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
              Checking live player presence...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-10 text-center space-y-1 text-xs text-slate-400">
              <Sparkles className="w-5 h-5 mx-auto text-slate-500" />
              <p>No matching Clearfeed racers found.</p>
              <p className="text-[11px] text-slate-500">
                Use "Copy Private Room Link" above to invite anyone via WhatsApp, Discord, or Messenger!
              </p>
            </div>
          ) : (
            filteredUsers.map((u) => {
              const invited = Boolean(invitedIds[u._id]);
              const isBusy = sendingId === u._id;
              const carMeta = getCarModel(u.selectedCarId);

              return (
                <div
                  key={u._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative">
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt={u.username}
                          className="w-9 h-9 rounded-full object-cover border border-slate-700"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-200">
                          {(u.username || 'U').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span
                        title={u.isOnline ? 'Online right now' : 'Offline (receives notification)'}
                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 ${
                          u.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-white truncate">
                          {u.name || u.username}
                        </span>
                        <span className="text-[11px] text-slate-400 truncate">@{u.username}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-2">
                        <span className={u.isOnline ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                          {u.isOnline ? 'Online now' : 'Offline'}
                        </span>
                        {u.bestWpm > 0 && <span>· Best {u.bestWpm} WPM</span>}
                        <span className="hidden sm:inline">· {carMeta.name}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={invited || isBusy}
                    onClick={() => handleInviteFriend(u)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      invited
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                        : 'bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-60'
                    }`}
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : invited ? (
                      <UserCheck className="w-3.5 h-3.5" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    {invited ? 'Invited' : 'Invite'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
