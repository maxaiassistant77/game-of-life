'use client';

import { useState, useCallback, useEffect } from 'react';

interface LifeScore {
  dimension: string;
  score: number;
  emoji: string;
  notes?: string;
  lastUpdated: string;
}

interface LifeWheelProps {
  scores: LifeScore[];
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-emerald-500';
  if (score >= 40) return 'bg-yellow-500';
  if (score >= 20) return 'bg-orange-500';
  return 'bg-red-500';
}

function getScoreGradient(score: number): string {
  if (score >= 80) return 'from-green-600/20 to-emerald-600/20 border-green-500/30';
  if (score >= 60) return 'from-emerald-600/20 to-teal-600/20 border-emerald-500/30';
  if (score >= 40) return 'from-yellow-600/20 to-amber-600/20 border-yellow-500/30';
  if (score >= 20) return 'from-orange-600/20 to-red-600/20 border-orange-500/30';
  return 'from-red-600/20 to-rose-600/20 border-red-500/30';
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Thriving';
  if (score >= 60) return 'Growing';
  if (score >= 40) return 'Steady';
  if (score >= 20) return 'Struggling';
  return 'Needs Attention';
}

export function LifeWheel({ scores: initialScores }: LifeWheelProps) {
  const [scores, setScores] = useState<LifeScore[]>(initialScores);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const totalScore = Math.round(scores.reduce((acc, s) => acc + s.score, 0) / scores.length);

  const handleScoreChange = useCallback(async (dimension: string, newScore: number) => {
    const clampedScore = Math.max(0, Math.min(100, Math.round(newScore)));
    
    setScores(prev => prev.map(s => 
      s.dimension === dimension ? { ...s, score: clampedScore } : s
    ));

    setIsSaving(true);
    try {
      await fetch('/api/life-scores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dimension, score: clampedScore }),
      });
    } catch (error) {
      console.error('Failed to update score:', error);
    } finally {
      setIsSaving(false);
    }
  }, []);

  const handleBarClick = useCallback((dimension: string, e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    handleScoreChange(dimension, percentage);
  }, [handleScoreChange]);

  const handleBarDrag = useCallback((dimension: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    handleScoreChange(dimension, percentage);
  }, [isDragging, handleScoreChange]);

  const selectedScore = selectedDimension 
    ? scores.find(s => s.dimension === selectedDimension) 
    : null;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <div className="inline-block">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Game of Life
          </h1>
        </div>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
          Track your evolution across the 7 dimensions of life. Click the bars to adjust your scores and visualize your progress.
        </p>
      </div>

      {/* Overall Score - Large and Prominent */}
      <div className={`text-center p-12 bg-gradient-to-br ${getScoreGradient(totalScore)} rounded-2xl border-2 transition-all duration-500 shadow-2xl`}>
        <div className="text-8xl font-bold text-zinc-100 transition-all mb-2">{totalScore}</div>
        <div className="text-2xl text-zinc-300 mb-1">{getScoreLabel(totalScore)}</div>
        <div className="text-sm text-zinc-500">Overall Life Score</div>
        {isSaving && (
          <div className="mt-4 text-xs text-zinc-500 animate-pulse">Saving...</div>
        )}
      </div>

      {/* Dimensions Grid */}
      <div className="space-y-6">
        {scores.map((score) => (
          <div 
            key={score.dimension} 
            className={`group p-6 rounded-xl border transition-all ${
              selectedDimension === score.dimension 
                ? 'bg-zinc-800/50 border-violet-500/50' 
                : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700'
            }`}
            onClick={() => setSelectedDimension(
              selectedDimension === score.dimension ? null : score.dimension
            )}
          >
            <div className="flex items-center gap-4 mb-4">
              <span className="text-5xl transition-transform group-hover:scale-110">
                {score.emoji}
              </span>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-zinc-100">{score.dimension}</h3>
                {score.notes && (
                  <p className="text-sm text-zinc-500 mt-1">{score.notes}</p>
                )}
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-zinc-300 tabular-nums">{score.score}</div>
                <div className="text-xs text-zinc-600">/ 100</div>
              </div>
            </div>
            
            {/* Interactive Bar */}
            <div 
              className="h-6 bg-zinc-800 rounded-full overflow-hidden cursor-pointer relative group/bar shadow-inner"
              onClick={(e) => {
                e.stopPropagation();
                handleBarClick(score.dimension, e);
              }}
              onMouseDown={() => setIsDragging(true)}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              onMouseMove={(e) => handleBarDrag(score.dimension, e)}
            >
              <div
                className={`h-full ${getScoreColor(score.score)} transition-all duration-200 shadow-lg`}
                style={{ width: `${score.score}%` }}
              />
              {/* Hover indicator */}
              <div className="absolute inset-0 opacity-0 group-hover/bar:opacity-100 transition pointer-events-none">
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-white/70 rounded-full transition-opacity shadow-lg" 
                  style={{ left: `${score.score}%`, transform: 'translateX(-50%)' }} 
                />
              </div>
            </div>

            {selectedDimension === score.dimension && (
              <div className="mt-4 pt-4 border-t border-zinc-700 text-sm text-zinc-400">
                <p>
                  <span className="text-zinc-500">Last updated:</span> {score.lastUpdated}
                </p>
                <p className="mt-2 text-zinc-500">
                  {getScoreLabel(score.score)} - {score.score >= 80 ? 'Keep up the amazing work!' : score.score >= 60 ? 'You\'re making great progress!' : score.score >= 40 ? 'Room for growth here.' : score.score >= 20 ? 'This area needs some attention.' : 'Focus on improving this dimension.'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="text-center text-sm text-zinc-600 space-y-2 pb-8">
        <p>💡 Click anywhere on a bar to set your score</p>
        <p>🎯 Click a dimension card to see details</p>
        <p>📊 Your overall score updates automatically</p>
      </div>
    </div>
  );
}
