'use client';

import { useState, useCallback } from 'react';

export interface LifeScore {
  dimension: string;
  score: number;
  emoji: string;
  color: string;
  notes?: string;
  lastUpdated: string;
}

interface LifeWheelProps {
  scores: LifeScore[];
}

function getLevel(score: number): string {
  if (score >= 90) return 'Legendary';
  if (score >= 75) return 'Thriving';
  if (score >= 60) return 'Growing';
  if (score >= 40) return 'Developing';
  if (score >= 20) return 'Awakening';
  return 'Starting';
}

function getOverallTitle(score: number): string {
  if (score >= 90) return '🏆 Living Legend';
  if (score >= 75) return '🔥 On Fire';
  if (score >= 60) return '🚀 Rising Up';
  if (score >= 40) return '🌱 Growing';
  if (score >= 20) return '🌅 Awakening';
  return '🌑 Beginning';
}

export function LifeWheel({ scores: initialScores }: LifeWheelProps) {
  const [scores, setScores] = useState<LifeScore[]>(initialScores);
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>(() => {
    const n: Record<string, string> = {};
    initialScores.forEach(s => { if (s.notes) n[s.dimension] = s.notes; });
    return n;
  });

  const totalScore = Math.round(scores.reduce((acc, s) => acc + s.score, 0) / scores.length);

  const handleScoreChange = useCallback(async (dimension: string, newScore: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(newScore)));
    setScores(prev => prev.map(s => s.dimension === dimension ? { ...s, score: clamped } : s));
    try {
      await fetch('/api/life-scores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dimension, score: clamped }),
      });
    } catch (e) { console.error('Failed to update:', e); }
  }, []);

  const handleBarInteraction = useCallback((dimension: string, e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    handleScoreChange(dimension, pct);
  }, [handleScoreChange]);

  const handleNoteSave = useCallback(async (dimension: string, text: string) => {
    setNotes(prev => ({ ...prev, [dimension]: text }));
    try {
      await fetch('/api/life-scores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dimension, notes: text }),
      });
    } catch (e) { console.error('Failed to save notes:', e); }
  }, []);

  const selected = scores.find(s => s.dimension === selectedDimension);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-zinc-100">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-[#0a0a0f]/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              🎮 Game of Life
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">Fun · Freedom · Fulfillment</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black tabular-nums" style={{
              background: `linear-gradient(135deg, #8b5cf6, #ec4899, #f59e0b)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>{totalScore}</div>
            <div className="text-xs text-zinc-500">{getOverallTitle(totalScore)}</div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Radar / Visual Score */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Wheel visualization */}
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 flex items-center justify-center">
            <svg viewBox="0 0 300 300" className="w-full max-w-[280px]">
              {/* Background rings */}
              {[20, 40, 60, 80, 100].map(ring => (
                <circle key={ring} cx="150" cy="150" r={ring * 1.2} fill="none" stroke="#27272a" strokeWidth="0.5" opacity={0.5} />
              ))}
              {/* Score polygon */}
              <polygon
                points={scores.map((s, i) => {
                  const angle = (Math.PI * 2 * i) / scores.length - Math.PI / 2;
                  const r = (s.score / 100) * 120;
                  return `${150 + r * Math.cos(angle)},${150 + r * Math.sin(angle)}`;
                }).join(' ')}
                fill="url(#wheelGrad)"
                fillOpacity={0.25}
                stroke="url(#wheelGrad)"
                strokeWidth="2"
              />
              {/* Dimension dots + labels */}
              {scores.map((s, i) => {
                const angle = (Math.PI * 2 * i) / scores.length - Math.PI / 2;
                const r = (s.score / 100) * 120;
                const labelR = 135;
                return (
                  <g key={s.dimension} className="cursor-pointer" onClick={() => setSelectedDimension(s.dimension === selectedDimension ? null : s.dimension)}>
                    <circle cx={150 + r * Math.cos(angle)} cy={150 + r * Math.sin(angle)} r="5" fill={s.color} />
                    <line x1="150" y1="150" x2={150 + 120 * Math.cos(angle)} y2={150 + 120 * Math.sin(angle)} stroke="#27272a" strokeWidth="0.5" />
                    <text
                      x={150 + labelR * Math.cos(angle)}
                      y={150 + labelR * Math.sin(angle)}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-[10px] fill-zinc-400"
                    >
                      {s.emoji} {s.dimension}
                    </text>
                  </g>
                );
              })}
              <defs>
                <linearGradient id="wheelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="50%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Stats panel */}
          <div className="space-y-3">
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5">
              <h3 className="text-sm font-medium text-zinc-400 mb-3">Quick Stats</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-800/30 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-green-400">
                    {scores.filter(s => s.score >= 70).length}
                  </div>
                  <div className="text-xs text-zinc-500">Thriving</div>
                </div>
                <div className="bg-zinc-800/30 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-yellow-400">
                    {scores.filter(s => s.score >= 40 && s.score < 70).length}
                  </div>
                  <div className="text-xs text-zinc-500">Growing</div>
                </div>
                <div className="bg-zinc-800/30 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-red-400">
                    {scores.filter(s => s.score < 40).length}
                  </div>
                  <div className="text-xs text-zinc-500">Needs Love</div>
                </div>
                <div className="bg-zinc-800/30 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold" style={{
                    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}>
                    {Math.max(...scores.map(s => s.score)) - Math.min(...scores.map(s => s.score))}
                  </div>
                  <div className="text-xs text-zinc-500">Balance Gap</div>
                </div>
              </div>
            </div>

            {/* Strongest / Weakest */}
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5">
              <div className="flex justify-between text-sm">
                <div>
                  <span className="text-zinc-500">Strongest: </span>
                  <span className="text-green-400">
                    {(() => { const s = [...scores].sort((a, b) => b.score - a.score)[0]; return `${s.emoji} ${s.dimension} (${s.score})`; })()}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500">Focus: </span>
                  <span className="text-amber-400">
                    {(() => { const s = [...scores].sort((a, b) => a.score - b.score)[0]; return `${s.emoji} ${s.dimension} (${s.score})`; })()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Score Bars */}
        <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold">7 Dimensions</h2>
            <span className="text-xs text-zinc-600">Click or drag bars to adjust</span>
          </div>
          <div className="space-y-4">
            {scores.map((score) => (
              <div
                key={score.dimension}
                className={`group cursor-pointer rounded-xl p-3 -mx-3 transition-all ${
                  selectedDimension === score.dimension ? 'bg-zinc-800/50' : 'hover:bg-zinc-800/30'
                }`}
                onClick={() => setSelectedDimension(score.dimension === selectedDimension ? null : score.dimension)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-lg transition-transform group-hover:scale-110">{score.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-200">{score.dimension}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-600">{getLevel(score.score)}</span>
                        <span className="text-sm font-bold tabular-nums w-8 text-right" style={{ color: score.color }}>{score.score}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="h-3 bg-zinc-800 rounded-full overflow-hidden cursor-pointer relative"
                  onClick={(e) => { e.stopPropagation(); handleBarInteraction(score.dimension, e); }}
                  onMouseDown={(e) => { e.stopPropagation(); setIsDragging(true); }}
                  onMouseUp={() => setIsDragging(false)}
                  onMouseLeave={() => setIsDragging(false)}
                  onMouseMove={(e) => { if (isDragging) handleBarInteraction(score.dimension, e); }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{ width: `${score.score}%`, backgroundColor: score.color }}
                  />
                </div>

                {/* Expanded notes */}
                {selectedDimension === score.dimension && (
                  <div className="mt-3 pt-3 border-t border-zinc-800/50">
                    <textarea
                      className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg p-3 text-sm text-zinc-300 placeholder-zinc-600 resize-none focus:outline-none focus:border-zinc-600 transition"
                      placeholder={`Notes on your ${score.dimension.toLowerCase()} journey...`}
                      rows={2}
                      value={notes[score.dimension] || ''}
                      onChange={(e) => setNotes(prev => ({ ...prev, [score.dimension]: e.target.value }))}
                      onBlur={(e) => handleNoteSave(score.dimension, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="text-xs text-zinc-600 mt-1">Last updated: {score.lastUpdated}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6">
          <p className="text-xs text-zinc-700">
            Game of Life — 7 Dimensions of Personal Evolution
          </p>
          <p className="text-xs text-zinc-800 mt-1">
            Fun · Freedom · Fulfillment
          </p>
        </div>
      </main>
    </div>
  );
}
