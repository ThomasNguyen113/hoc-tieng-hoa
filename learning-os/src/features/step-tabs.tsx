import { Chip, Row } from '../ui/kit';
import { useApp } from '../ui/store';
import { stepScore } from '../core/mastery';
import { STEP_TITLES } from './next-step';

export function StepTabs({ id, steps, at, onPick }: { id: string; steps: readonly string[]; at: string; onPick: (step: string) => void }) {
  const { state, b } = useApp();
  return <Row>{steps.map((step) => <Chip key={step} icon={(stepScore(state, id, step) ?? 0) >= 80 ? 'check' : undefined} label={b(STEP_TITLES[step]!)} on={step === at} onPress={() => onPick(step)} />)}</Row>;
}

/** First step that is not passed yet, or the first one. */
export const firstOpen = (score: (step: string) => number | null, steps: readonly string[]) => steps.find((step) => (score(step) ?? 0) < 80) ?? steps[0]!;
