import { weakestSkill } from '../core/analytics';
import { isFoundationPassed } from '../core/mastery';
import { buildPlan, type Block } from '../core/planner';
import type { AppState } from '../core/state';

export function planFor(state: AppState): Block[] {
  const { dailyMinutes, chineseShare, skills } = state.settings;
  return buildPlan({ dailyMinutes, chineseShare, skills, isFoundation: !isFoundationPassed(state), weak: { zh: weakestSkill(state, 'zh'), en: weakestSkill(state, 'en') } });
}
