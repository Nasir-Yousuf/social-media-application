import React, { useEffect, useState } from 'react';
import { Award, Car, Flame, RefreshCw, Trophy, Zap } from 'lucide-react';
import api from '../../../api/client';
import { getCarModel } from '../../../utils/racingStorage';

export default function RacingLeaderboardPanel({ onPlayRace = null }) {
  const [sortBy, setSortBy] = useState('wpm');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = async (sort = sortBy) => {
    setLoading(true);
    try {
      const res = await api.get('/typing/racing/leaderboard', { params: { sortBy: sort } });
      setRows(Array.isArray(res.data?.leaderboard) ? res.data.leaderboard : []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard(sortBy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy]);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            3D Circuit Racing Standings
          </h3>
          <p className="text-xs text-slate-400">
            Official server-verified multiplayer race records
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setSortBy('wpm')}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                sortBy === 'wpm' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Peak WPM
            </button>
            <button
              type="button"
              onClick={() => setSortBy('wins')}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                sortBy === 'wins' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Most Wins
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadLeaderboard(sortBy)}
            className="rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 p-2 text-slate-300 transition"
            aria-label="Refresh racing leaderboard"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {rows.length === 0 && !loading ? (
        <div className="rounded-2xl border border-dashed border-slate-800 py-8 text-center space-y-2">
          <Award className="w-6 h-6 mx-auto text-slate-500" />
          <p className="text-xs text-slate-400">
            No completed verified races recorded yet. Be the first on the circuit leaderboard!
          </p>
          {onPlayRace && (
            <button
              type="button"
              onClick={onPlayRace}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-1.5 text-xs font-bold text-slate-950 transition"
            >
              Enter Circuit
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/70 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-3 py-2.5">Rank</th>
                <th className="px-3 py-2.5">Racer</th>
                <th className="px-3 py-2.5">Garage Car</th>
                <th className="px-3 py-2.5 text-right">Best WPM</th>
                <th className="px-3 py-2.5 text-right">Wins</th>
                <th className="px-3 py-2.5 text-right">Races</th>
                <th className="px-3 py-2.5 text-right">Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((r, idx) => {
                const driver = r.user || r;
                const username = driver.username || 'racer';
                const avatarUrl = driver.avatarUrl || r.avatarUrl || '';
                const car = getCarModel(r.carId || r.selectedCarId);
                return (
                  <tr key={r._id || driver._id || username || idx} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 font-mono font-black text-slate-300">
                      #{r.rank || idx + 1}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={username}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-300">
                            {username.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="font-bold text-white">@{username}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-sky-400" />
                        {car.name}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-400">
                      <span className="inline-flex items-center gap-1">
                        <Zap className="w-3 h-3" /> {Math.round(r.highestRaceWpm || 0)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-amber-300">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3 h-3" /> {r.totalWins || 0}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-300">
                      {r.totalRaces || 0}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-sky-300">
                      Lv.{r.level || 1}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
