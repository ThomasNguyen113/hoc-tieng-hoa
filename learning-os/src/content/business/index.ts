import { COURSES_A } from './courses-a';
import { COURSES_B } from './courses-b';

export type { BusinessCourse } from './types';
export { SCENARIOS, type Scenario, type ScenarioTurn } from './scenarios';
export const BUSINESS_COURSES = [...COURSES_A, ...COURSES_B];
