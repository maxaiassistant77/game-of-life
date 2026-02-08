import { LifeWheel } from '@/components/LifeWheel';
import type { LifeScore } from '@/components/LifeWheel';
import { getLifeScores } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default function Home() {
  const scores = getLifeScores() as LifeScore[];
  return <LifeWheel scores={scores} />;
}
