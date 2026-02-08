'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  Trophy, TrendingUp, Flame, Brain, Heart, Users,
  Sparkles, DollarSign, Target, ChevronRight, History,
  Plus
} from 'lucide-react';

const STORAGE_KEY = 'game-of-life-scores';
const STATE_KEY = 'game-of-life-state';

interface Dimension {
  key: string;
  label: string;
  icon: typeof Brain;
  color: string;
  score: number;
}

interface GameState {
  level: number;
  xp: number;
  streak: number;
  day: number;
}

const DEFAULT_DIMENSIONS: Dimension[] = [
  { key: 'mental', label: 'Mental', icon: Brain, color: '#8B5CF6', score: 20 },
  { key: 'physical', label: 'Physical', icon: Flame, color: '#EF4444', score: 20 },
  { key: 'relational', label: 'Relational', icon: Heart, color: '#EC4899', score: 20 },
  { key: 'social', label: 'Social', icon: Users, color: '#F59E0B', score: 20 },
  { key: 'spiritual', label: 'Spiritual', icon: Sparkles, color: '#06B6D4', score: 20 },
  { key: 'financial', label: 'Financial', icon: DollarSign, color: '#10B981', score: 20 },
];

function loadDimensions(): Dimension[] {
  if (typeof window === 'undefined') return DEFAULT_DIMENSIONS;
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return DEFAULT_DIMENSIONS;
}

function loadState(): GameState {
  if (typeof window === 'undefined') return { level: 1, xp: 0, streak: 0, day: 1 };
  try {
    const s = localStorage.getItem(STATE_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return { level: 1, xp: 0, streak: 0, day: 1 };
}

function persist(dims: Dimension[], state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dims));
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {}
}

export function LifeWheel() {
  const [dims, setDims] = useState(DEFAULT_DIMENSIONS);
  const [state, setState] = useState<GameState>({ level: 1, xp: 0, streak: 0, day: 1 });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDims(loadDimensions());
    setState(loadState());
    setMounted(true);
  }, []);

  const xpForLevel = state.level * 500;
  const xpPct = Math.min((state.xp / xpForLevel) * 100, 100);
  const lifeScore = Math.round(dims.reduce((a, d) => a + d.score, 0) / dims.length);

  const logActivity = useCallback((key: string, points: number) => {
    setDims(prev => {
      const updated = prev.map(d => d.key === key ? { ...d, score: Math.min(100, d.score + points) } : d);
      setShowLog(false);
      setState(prev2 => {
        let newXp = prev2.xp + 50;
        let newLevel = prev2.level;
        const needed = newLevel * 500;
        if (newXp >= needed) { newXp -= needed; newLevel++; }
        const ns = { ...prev2, xp: newXp, level: newLevel };
        persist(updated, ns);
        return ns;
      });
      return updated;
    });
  }, []);

  if (!mounted) return <div className="min-h-screen" style={{ background: '#0f0f1a' }} />;

  // Radar geometry
  const cx = 150, cy = 150, maxR = 130;
  const n = dims.length;

  const radarPoints = dims.map((d, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = (d.score / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });
  const radarPath = radarPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  // Icon positions (outside the chart)
  const iconPositions = dims.map((_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = maxR + 25;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  return (
    <div className="min-h-screen text-white p-6 pb-24" style={{ background: '#0f0f1a' }}>
      {/* Title */}
      <div className="text-center mb-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 bg-clip-text text-transparent">
          Level Up
        </h1>
        <p className="text-white/50 mt-1">Day {state.day} • Day {state.day}</p>
      </div>

      {/* Stats Row */}
      <div className="flex justify-center gap-6 mb-3">
        <div className="text-center">
          <div className="flex items-center gap-1 text-yellow-400">
            <Trophy size={18} />
            <span className="font-bold text-lg">{state.level}</span>
          </div>
          <span className="text-xs text-white/50">Level</span>
        </div>
        <div className="text-center">
          <div className="flex items-center gap-1 text-purple-400">
            <TrendingUp size={18} />
            <span className="font-bold text-lg">{state.xp}</span>
          </div>
          <span className="text-xs text-white/50">XP</span>
        </div>
        <div className="text-center">
          <div className="flex items-center gap-1 text-orange-400">
            <Flame size={18} />
            <span className="font-bold text-lg">{state.streak}</span>
          </div>
          <span className="text-xs text-white/50">Streak</span>
        </div>
      </div>

      {/* XP Progress */}
      <div className="max-w-xs mx-auto mb-4">
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
            style={{ width: `${xpPct}%` }}
          />
        </div>
        <p className="text-center text-xs text-white/40 mt-1">
          {xpForLevel - state.xp} XP to Level {state.level + 1}
        </p>
      </div>

      {/* Next Mission */}
      <button className="mx-auto mb-4 flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-full px-4 py-2 text-sm text-white/70 transition-all">
        <Target size={16} className="text-purple-400" />
        Next: Week 1 (Level 3)
        <ChevronRight size={16} />
      </button>

      {/* Radar Chart */}
      <div className="flex justify-center mb-4">
        <div className="relative">
          <svg width="300" height="300" className="drop-shadow-2xl">
            <defs>
              <linearGradient id="wheelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.8} />
                <stop offset="25%" stopColor="#EC4899" stopOpacity={0.8} />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity={0.8} />
                <stop offset="75%" stopColor="#06B6D4" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0.8} />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Concentric rings */}
            {[1, 2, 3, 4, 5].map(ring => (
              <circle key={ring} cx={cx} cy={cy} r={maxR * ring / 5} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            ))}

            {/* Axis lines */}
            {dims.map((_, i) => {
              const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
              return (
                <line key={i} x1={cx} y1={cy}
                  x2={cx + maxR * Math.cos(angle)} y2={cy + maxR * Math.sin(angle)}
                  stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              );
            })}

            {/* Score polygon */}
            <path d={radarPath} fill="url(#wheelGradient)" fillOpacity={0.3}
              stroke="url(#wheelGradient)" strokeWidth="3" filter="url(#glow)" />

            {/* Score dots */}
            {radarPoints.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="8" fill={dims[i].color}
                stroke="white" strokeWidth="2" className="cursor-pointer" style={{ touchAction: 'none' }} />
            ))}
          </svg>

          {/* Dimension icons */}
          {dims.map((d, i) => {
            const pos = iconPositions[i];
            const Icon = d.icon;
            return (
              <div key={d.key}
                className="absolute flex flex-col items-center cursor-pointer select-none"
                style={{
                  left: pos.x - 20,
                  top: pos.y - 20,
                  touchAction: 'none',
                }}
                onClick={() => setExpanded(expanded === d.key ? null : d.key)}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
                  style={{ backgroundColor: d.color + '33' }}>
                  <Icon size={20} style={{ color: d.color }} />
                </div>
                <span className="text-xs text-white/70 mt-1 font-medium">{d.score}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hint */}
      <p className="text-center text-white/40 text-sm mb-4">Hold a category to expand it</p>

      {/* Life Score */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-6 py-3">
          <span className="text-white/70">Life Score:</span>
          <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
            {lifeScore}%
          </span>
        </div>
      </div>

      {/* Expanded dimension */}
      {expanded && (() => {
        const d = dims.find(x => x.key === expanded);
        if (!d) return null;
        const Icon = d.icon;
        return (
          <div className="mt-4 bg-white/5 rounded-2xl p-4 max-w-xs mx-auto">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: d.color + '33' }}>
                <Icon size={20} style={{ color: d.color }} />
              </div>
              <div>
                <div className="font-bold">{d.label}</div>
                <div className="text-xs text-white/50">{d.score}%</div>
              </div>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-3">
              <div className="h-full rounded-full" style={{ width: `${d.score}%`, backgroundColor: d.color }} />
            </div>
            <div className="flex gap-2">
              {[5, 10, 25].map(amt => (
                <button key={amt} onClick={() => logActivity(d.key, amt)}
                  className="flex-1 py-2 text-xs font-medium rounded-xl bg-white/10 hover:bg-white/20 transition">
                  +{amt} pts
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Bottom Bar */}
      <div className="fixed bottom-6 left-6 right-6 flex gap-3">
        <button className="p-4 bg-white/10 rounded-2xl">
          <History size={24} />
        </button>
        <button className="p-4 bg-white/10 rounded-2xl">
          <Target size={24} />
        </button>
        <button
          className="flex-1 py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-2xl font-bold text-lg shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2"
          onClick={() => setShowLog(true)}
        >
          <Plus size={24} />
          Log Activity
        </button>
      </div>

      {/* Log Modal */}
      {showLog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end" onClick={() => setShowLog(false)}>
          <div className="bg-gray-900 rounded-t-3xl w-full p-6 pb-8" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />
            <h3 className="text-lg font-bold mb-4">Log Activity</h3>
            <div className="grid grid-cols-2 gap-3">
              {dims.map(d => {
                const Icon = d.icon;
                return (
                  <button key={d.key}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
                    onClick={() => logActivity(d.key, 10)}
                  >
                    <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: d.color + '33' }}>
                      <Icon size={18} style={{ color: d.color }} />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium">{d.label}</div>
                      <div className="text-xs text-white/50">+10 pts · +50 XP</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
