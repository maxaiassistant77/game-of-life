import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface LifeScore {
  dimension: string;
  score: number; // 0-100
  emoji: string;
  notes?: string;
  lastUpdated: string;
}

export function getLifeScores(): LifeScore[] {
  const filePath = path.join(DATA_DIR, 'life-scores.json');
  if (!fs.existsSync(filePath)) {
    const initial: LifeScore[] = [
      { dimension: 'Mental', score: 50, emoji: '🧠', notes: 'Focus, clarity, learning, creativity', lastUpdated: new Date().toISOString().split('T')[0] },
      { dimension: 'Physical', score: 50, emoji: '💪', notes: 'Exercise, nutrition, sleep, energy', lastUpdated: new Date().toISOString().split('T')[0] },
      { dimension: 'Emotional', score: 50, emoji: '❤️', notes: 'Joy, peace, emotional regulation', lastUpdated: new Date().toISOString().split('T')[0] },
      { dimension: 'Social', score: 50, emoji: '👥', notes: 'Friendships, community, belonging', lastUpdated: new Date().toISOString().split('T')[0] },
      { dimension: 'Financial', score: 50, emoji: '💰', notes: 'Income, savings, financial freedom', lastUpdated: new Date().toISOString().split('T')[0] },
      { dimension: 'Relational', score: 50, emoji: '💕', notes: 'Love, intimacy, family bonds', lastUpdated: new Date().toISOString().split('T')[0] },
      { dimension: 'Spiritual', score: 50, emoji: '✨', notes: 'Purpose, meaning, connection', lastUpdated: new Date().toISOString().split('T')[0] },
    ];
    saveLifeScores(initial);
    return initial;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function saveLifeScores(scores: LifeScore[]): void {
  const filePath = path.join(DATA_DIR, 'life-scores.json');
  fs.writeFileSync(filePath, JSON.stringify(scores, null, 2));
}
