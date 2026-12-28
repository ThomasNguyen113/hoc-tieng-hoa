import type { ScenarioTurn } from '../content/business/scenarios';
import { asSpoken, similarity } from './text';
import type { Bi } from './types';

export interface TurnFeedback { said: string; covered: Bi[]; missing: Bi[]; closeness: number; score: number }

/**
 * Checks a reply without AI: were the required ideas expressed, and how close is it to the model sentence?
 * It cannot judge free grammar, and the interface says so.
 */
export function checkTurn(turn: ScenarioTurn, said: string): TurnFeedback {
  const text = asSpoken(said);
  const isCovered = (any: string[]) => any.some((word) => text.includes(asSpoken(word)));
  const covered = turn.ideas.filter((idea) => isCovered(idea.any)).map((idea) => idea.label);
  const missing = turn.ideas.filter((idea) => !isCovered(idea.any)).map((idea) => idea.label);
  const closeness = similarity(turn.model.text, said);
  const score = Math.round(100 * (0.75 * (covered.length / turn.ideas.length) + 0.25 * closeness));
  return { said, covered, missing, closeness, score };
}

export interface ScenarioReport { score: number; ideasCovered: number; ideasTotal: number; wordsUsed: string[]; weakTurns: number[] }

export function scenarioReport(turns: ScenarioTurn[], feedback: TurnFeedback[]): ScenarioReport {
  const wordsUsed = [...new Set(turns.flatMap((turn, i) => turn.model.tokens
    .filter((token) => token.reading && token.text.length > 1 && asSpoken(feedback[i]?.said ?? '').includes(asSpoken(token.text)))
    .map((token) => token.text)))];
  const total = feedback.reduce((sum, item) => sum + item.score, 0);
  return {
    score: feedback.length === 0 ? 0 : Math.round(total / feedback.length),
    ideasCovered: feedback.reduce((sum, item) => sum + item.covered.length, 0),
    ideasTotal: turns.reduce((sum, turn) => sum + turn.ideas.length, 0),
    wordsUsed,
    weakTurns: feedback.flatMap((item, i) => (item.score < 80 ? [i] : [])),
  };
}
