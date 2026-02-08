'use client';

import { useState, useCallback, useEffect } from 'react';

export interface LifeScore {
  dimension: string;
  score: number;
  emoji: string;
  color: string;
  notes?: string;
  lastUpdated: string;
}

interface LifeWheelProps {
  defaultScores: LifeScore[];
}

const STORAGE_KEY = 'game-of-life-scores';
const STATE_KEY = 'game-of-life-state';

interface GameState {
  level: number;
  xp: number;
  streak: number;
  day: number;
  lastActivity: string;
}

function loadScores(defaults: LifeScore[]): LifeScore[] {
  if (typeof window === 'undefined') return defaults;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return defaults;
}

function persistScores(scores: LifeScore[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(scores)); } catch {}
}

function loadState(): GameState {
  if (typeof window === 'undefined') return { level: 1, xp: 250, streak: 1, day: 1, lastActivity: '' };
  try {
    const saved = localStorage.getItem(STATE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return { level: 1, xp: 250, streak: 1, day: 1, lastActivity: '' };
}

function persistState(state: GameState) {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
}

function xpForLevel(level: number): number {
  return level * 500;
}

export function LifeWheel({ defaultScores }: LifeWheelProps) {
  const [scores, setScores] = useState<LifeScore[]>(defaultScores);
  const [gameState, setGameState] = useState<GameState>({ level: 1, xp: 250, streak: 1, day: 1, lastActivity: '' });
  const [expandedDim, setExpandedDim] = useState<string | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setScores(loadScores(defaultScores));
    setGameState(loadState());
    setMounted(true);
  }, [defaultScores]);

  const totalScore = Math.round(scores.reduce((acc, s) => acc + s.score, 0) / scores.length);
  const xpNeeded = xpForLevel(gameState.level);
  const xpProgress = (gameState.xp / xpNeeded) * 100;

  const handleScoreChange = useCallback((dimension: string, newScore: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(newScore)));
    setScores(prev => {
      const updated = prev.map(s => s.dimension === dimension ? { ...s, score: clamped, lastUpdated: new Date().toISOString().split('T')[0] } : s);
      persistScores(updated);
      return updated;
    });
  }, []);

  const logActivity = useCallback((dimension: string, amount: number) => {
    handleScoreChange(dimension, (scores.find(s => s.dimension === dimension)?.score || 0) + amount);
    setGameState(prev => {
      const newXp = prev.xp + 50;
      let newLevel = prev.level;
      let remainingXp = newXp;
      while (remainingXp >= xpForLevel(newLevel)) {
        remainingXp -= xpForLevel(newLevel);
        newLevel++;
      }
      const updated = { ...prev, xp: remainingXp, level: newLevel, day: prev.day, lastActivity: new Date().toISOString() };
      persistState(updated);
      return updated;
    });
    setShowLogModal(false);
  }, [scores, handleScoreChange]);

  if (!mounted) return <div className="min-h-screen bg-[#0d0d1a]" />;

  // Radar chart geometry
  const cx = 150, cy = 170, maxR = 110;
  const iconR = maxR + 40;

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-zinc-100 flex flex-col">
      {/* Main content */}
      <div className="flex-1 flex flex-col items-center px-6 pt-8 pb-24 max-w-lg mx-auto w-full">
        
        {/* Title */}
        <h1 className="text-3xl font-black tracking-tight" style={{
          background: 'linear-gradient(135deg, #e040fb, #ff4081)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>Level Up</h1>
        <p className="text-sm text-zinc-500 mt-1">Day {gameState.day} · Day {gameState.day}</p>

        {/* Stats Row */}
        <div className="flex items-center gap-8 mt-5">
          <div className="text-center">
            <div className="flex items-center gap-1">
              <span className="text-yellow-400 text-lg">👑</span>
              <span className="text-yellow-400 font-bold text-lg">{gameState.level}</span>
            </div>
            <div className="text-xs text-zinc-500">Level</div>
          </div>
          <div className="text-center">
            <div className="flex items-center gap-1">
              <span className="text-pink-400 text-lg">〜</span>
              <span className="text-pink-400 font-bold text-lg">{gameState.xp}</span>
            </div>
            <div className="text-xs text-zinc-500">XP</div>
          </div>
          <div className="text-center">
            <div className="flex items-center gap-1">
              <span className="text-orange-400 text-lg">🔥</span>
              <span className="text-orange-400 font-bold text-lg">{gameState.streak}</span>
            </div>
            <div className="text-xs text-zinc-500">Streak</div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="w-full mt-4 max-w-xs">
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${xpProgress}%`,
                background: 'linear-gradient(90deg, #7c3aed, #e040fb, #ff4081)',
              }}
            />
          </div>
          <p className="text-xs text-zinc-600 text-center mt-1">{xpNeeded - gameState.xp} XP to Level {gameState.level + 1}</p>
        </div>

        {/* Next Mission */}
        <button className="mt-4 px-5 py-2 bg-zinc-800/80 border border-zinc-700/50 rounded-full text-sm text-zinc-300 flex items-center gap-2 hover:bg-zinc-700/80 transition">
          <span className="w-2 h-2 rounded-full bg-green-400" />
          Next: Week 1 (Level 3) <span className="text-zinc-500">›</span>
        </button>

        {/* Radar Chart */}
        <div className="relative mt-6 w-full" style={{ maxWidth: 340 }}>
          <svg viewBox="0 0 300 340" className="w-full">
            {/* Background rings */}
            {[0.2, 0.4, 0.6, 0.8, 1.0].map((pct, i) => (
              <circle key={i} cx={cx} cy={cy} r={maxR * pct} fill="none" stroke="#1e1e3a" strokeWidth="1" />
            ))}
            {/* Axis lines */}
            {scores.map((_, i) => {
              const angle = (Math.PI * 2 * i) / scores.length - Math.PI / 2;
              return (
                <line key={i} x1={cx} y1={cy} x2={cx + maxR * Math.cos(angle)} y2={cy + maxR * Math.sin(angle)} stroke="#1e1e3a" strokeWidth="1" />
              );
            })}
            {/* Score polygon */}
            <polygon
              points={scores.map((s, i) => {
                const angle = (Math.PI * 2 * i) / scores.length - Math.PI / 2;
                const r = (s.score / 100) * maxR;
                return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
              }).join(' ')}
              fill="url(#radarFill)"
              fillOpacity={0.3}
              stroke="none"
            />
            {/* Score dots */}
            {scores.map((s, i) => {
              const angle = (Math.PI * 2 * i) / scores.length - Math.PI / 2;
              const r = (s.score / 100) * maxR;
              return (
                <circle key={s.dimension} cx={cx + r * Math.cos(angle)} cy={cy + r * Math.sin(angle)} r="4" fill={s.color} stroke="#0d0d1a" strokeWidth="2" />
              );
            })}
            <defs>
              <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#e040fb" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#ff4081" stopOpacity="0.2" />
              </radialGradient>
            </defs>
          </svg>

          {/* Dimension icons positioned around the chart */}
          {scores.map((s, i) => {
            const angle = (Math.PI * 2 * i) / scores.length - Math.PI / 2;
            const posX = 50 + (iconR / maxR) * 38 * Math.cos(angle);
            const posY = 50 + (iconR / (maxR + 20)) * 42 * Math.sin(angle);
            return (
              <button
                key={s.dimension}
                className="absolute flex flex-col items-center gap-0.5 transition-transform hover:scale-110"
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                onClick={() => setExpandedDim(expandedDim === s.dimension ? null : s.dimension)}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2"
                  style={{ backgroundColor: s.color + '20', borderColor: s.color }}
                >
                  {s.emoji}
                </div>
                <span className="text-xs text-zinc-400 font-medium">{s.score}%</span>
              </button>
            );
          })}
        </div>

        {/* Hold hint */}
        <p className="text-xs text-zinc-600 mt-2">Hold a category to expand it</p>

        {/* Life Score */}
        <div className="mt-4 px-6 py-3 bg-zinc-800/60 border border-zinc-700/40 rounded-xl">
          <span className="text-sm text-zinc-400">Life Score: </span>
          <span className="text-xl font-black text-green-400">{totalScore}%</span>
        </div>

        {/* Expanded dimension */}
        {expandedDim && (() => {
          const s = scores.find(sc => sc.dimension === expandedDim);
          if (!s) return null;
          return (
            <div className="w-full mt-4 bg-zinc-800/40 border border-zinc-700/30 rounded-2xl p-5 animate-in fade-in">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg" style={{ backgroundColor: s.color + '20', border: `2px solid ${s.color}` }}>
                  {s.emoji}
                </div>
                <div>
                  <div className="font-semibold">{s.dimension}</div>
                  <div className="text-xs text-zinc-500">{s.score}%</div>
                </div>
              </div>
              <div className="h-3 bg-zinc-800 rounded-full overflow-hidden cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  handleScoreChange(s.dimension, ((e.clientX - rect.left) / rect.width) * 100);
                }}
              >
                <div className="h-full rounded-full transition-all" style={{ width: `${s.score}%`, backgroundColor: s.color }} />
              </div>
              <div className="flex gap-2 mt-3">
                {[5, 10, 25].map(amt => (
                  <button key={amt} onClick={() => logActivity(s.dimension, amt)}
                    className="flex-1 py-2 text-xs font-medium rounded-lg border border-zinc-700/50 bg-zinc-800/50 hover:bg-zinc-700/50 transition">
                    +{amt} XP
                  </button>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0d0d1a]/95 backdrop-blur-xl border-t border-zinc-800/50 px-4 py-3 flex items-center gap-3">
        <button className="w-10 h-10 rounded-full bg-zinc-800/80 border border-zinc-700/40 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition">
          🔄
        </button>
        <button className="w-10 h-10 rounded-full bg-zinc-800/80 border border-zinc-700/40 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition">
          ⚙️
        </button>
        <button
          className="flex-1 py-3 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(90deg, #e040fb, #ff4081, #ff6d00)' }}
          onClick={() => setShowLogModal(true)}
        >
          + Log Activity
        </button>
      </div>

      {/* Log Activity Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setShowLogModal(false)}>
          <div className="bg-[#151528] border border-zinc-800/50 rounded-t-3xl w-full max-w-lg p-6 pb-8" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-5" />
            <h3 className="text-lg font-bold mb-4">Log Activity</h3>
            <div className="grid grid-cols-2 gap-3">
              {scores.map(s => (
                <button
                  key={s.dimension}
                  className="flex items-center gap-3 p-3 rounded-xl border border-zinc-800/50 bg-zinc-800/30 hover:bg-zinc-700/40 transition"
                  onClick={() => logActivity(s.dimension, 10)}
                >
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-base" style={{ backgroundColor: s.color + '20', border: `2px solid ${s.color}` }}>
                    {s.emoji}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium">{s.dimension}</div>
                    <div className="text-xs text-zinc-500">+10 pts · +50 XP</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
