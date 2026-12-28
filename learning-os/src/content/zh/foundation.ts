import { RULE_MODULES } from './foundation-rules';
import { SOUND_MODULES } from './foundation-sounds';

export type * from './foundation-types';
export const FOUNDATION = [...SOUND_MODULES, ...RULE_MODULES];
