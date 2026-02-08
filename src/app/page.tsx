import { LifeWheel } from '@/components/LifeWheel';

const DEFAULT_SCORES = [
  { dimension: 'Mental', score: 50, emoji: '🧠', color: '#8b5cf6', lastUpdated: new Date().toISOString().split('T')[0] },
  { dimension: 'Physical', score: 50, emoji: '💪', color: '#ef4444', lastUpdated: new Date().toISOString().split('T')[0] },
  { dimension: 'Emotional', score: 50, emoji: '❤️', color: '#f59e0b', lastUpdated: new Date().toISOString().split('T')[0] },
  { dimension: 'Social', score: 50, emoji: '👥', color: '#3b82f6', lastUpdated: new Date().toISOString().split('T')[0] },
  { dimension: 'Financial', score: 50, emoji: '💰', color: '#10b981', lastUpdated: new Date().toISOString().split('T')[0] },
  { dimension: 'Relational', score: 50, emoji: '💕', color: '#ec4899', lastUpdated: new Date().toISOString().split('T')[0] },
  { dimension: 'Spiritual', score: 50, emoji: '✨', color: '#a855f7', lastUpdated: new Date().toISOString().split('T')[0] },
];

export default function Home() {
  return <LifeWheel defaultScores={DEFAULT_SCORES} />;
}
