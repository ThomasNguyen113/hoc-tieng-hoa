import { describe, expect, test } from 'vitest';
import { FOUNDATION, HSK1_LESSONS } from '../src/content/zh';
import { ENGLISH_LESSONS, PLACEMENT_ITEMS } from '../src/content/en';
import { SCENARIOS } from '../src/content/business';
import * as act from '../src/core/actions';
import * as stats from '../src/core/analytics';
import { dateOfDay, dayOf, weekday } from '../src/core/day';
import * as quiz from '../src/core/exercises';
import * as mastery from '../src/core/mastery';
import { mergeStates } from '../src/core/merge';
import { areaLevel, englishPath, nextItem, placementLength, placementResult, type PlacementAnswer } from '../src/core/placement';
import { blockMinutes, buildPlan, recovery, share, targetFor, weekDays, type PlanInput } from '../src/core/planner';
import { checkTurn, scenarioReport } from '../src/core/scenario';
import { isDue, isMastered, newCard, nextMode, reviewCard } from '../src/core/srs';
import { cleanSettings, emptyState, fromLegacy, parseState, type AppState } from '../src/core/state';
import { isEnglishCorrect, isTypedCorrect, matchTokens, matchWords, similarity } from '../src/core/text';

const NOW = new Date(2026, 11, 28, 20, 0);
const TODAY = dayOf(NOW);
const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const study = (state: AppState, day: number, seconds: number, lang: 'zh' | 'en' = 'zh') => act.addStudyTime(state, {
  day, at: day * 86_400_000, lang, skill: 'listening', seconds, device: 'pc' });
const pass = (state: AppState, id: string, steps: readonly string[], score = 100) => steps.reduce(
  (next, step) => act.recordStep(next, id, step, { score, day: TODAY }), state);
const passFoundation = (state: AppState) => pass(FOUNDATION.reduce((next, module) => pass(next, module.id, ['check']), state), 'sound', mastery.SOUND_CHECKS);

describe('days', () => {
  test('uses the local calendar day and Monday as the first weekday', () => {
    expect(dayOf(new Date(2026, 11, 28, 0, 5))).toBe(dayOf(new Date(2026, 11, 28, 23, 55)));
    expect(weekday(TODAY)).toBe(0);
    expect(dateOfDay(TODAY).getDate()).toBe(28);
    expect(weekDays(TODAY + 3)[0]).toBe(TODAY);
  });
});

describe('answers', () => {
  const sentence = { text: '我是越南人。', reading: 'Wǒ shì Yuènánrén.' };
  test.each(['我是越南人', 'wo shi yuenanren', 'Wǒ shì Yuènánrén', 'wo3 shi4 yue4nan2ren2'])('accepts %s', (input) => expect(isTypedCorrect(input, sentence)).toBe(true));
  test('rejects empty and wrong answers', () => {
    expect(isTypedCorrect(' ', sentence)).toBe(false);
    expect(isTypedCorrect('我是中国人', sentence)).toBe(false);
  });
  test('numbers written as digits by the recogniser count as heard', () => {
    expect(similarity('一百八', '180')).toBeGreaterThan(0.7);
    expect(similarity('二十五', '25')).toBe(1);
    expect(similarity('我们要一千把', '我们要1000把')).toBe(1);
  });
  test('word-by-word feedback in both languages', () => {
    const tokens = [{ text: '我', reading: 'wǒ' }, { text: '学', reading: 'xué' }, { text: '。' }];
    expect(matchTokens(tokens, '我').map((item) => item.isHeard)).toEqual([true, false]);
    expect(matchWords('We shipped it.', 'we ship it').map((item) => item.isHeard)).toEqual([true, false, true]);
    expect(similarity('We shipped it', 'we shipped it', 'en')).toBe(1);
  });
  test('English contractions are equal to the long form', () => expect(isEnglishCorrect("I can't. We're late", 'I cannot. We are late.')).toBe(true));
});

describe('review schedule', () => {
  test('intervals grow after success and shrink after forgetting', () => {
    let card = newCard('zh', NOW);
    let now = NOW;
    const gaps: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      card = reviewCard(card, 'good', nextMode(card), now);
      gaps.push(new Date(card.due).getTime() - now.getTime());
      now = new Date(card.due);
    }
    expect(gaps[5]!).toBeGreaterThan(gaps[3]!);
    const lapsed = reviewCard(card, 'again', 'meaning', now);
    expect(new Date(lapsed.due).getTime() - now.getTime()).toBeLessThan(gaps[5]!);
    expect(lapsed.lapses).toBe(1);
  });
  test('seeing a word is not mastery; it takes lasting recall in two ways', () => {
    const card = newCard('zh', NOW);
    expect(isMastered(card)).toBe(false);
    expect(isMastered({ ...card, stability: 40, modes: ['meaning'] })).toBe(false);
    expect(isMastered({ ...card, stability: 40, modes: ['meaning', 'speak'] })).toBe(true);
    expect(isDue(card, NOW)).toBe(true);
  });
  test('a failed recall is not evidence', () => expect(reviewCard(newCard('zh', NOW), 'again', 'speak', NOW).modes).toEqual([]));
});

describe('plan', () => {
  const input: PlanInput = { dailyMinutes: 60, chineseShare: 70, skills: emptyState().settings.skills, isFoundation: false, weak: { zh: null, en: null } };
  const minutes = (plan: ReturnType<typeof buildPlan>) => plan.map((block) => block.minutes);
  test('default day is exactly the one in the specification', () => expect(minutes(buildPlan(input))).toEqual([8, 7, 8, 12, 7, 5, 8, 5]));
  test('Level 0 puts sounds first and keeps 42 Chinese minutes', () => {
    const plan = buildPlan({ ...input, isFoundation: true });
    expect(plan[0]!.minutes).toBe(16);
    expect(plan.filter((block) => block.lang === 'zh').reduce((sum, block) => sum + block.minutes, 0)).toBe(42);
  });
  test.each([[60, 70], [45, 55], [33, 0], [90, 100], [17, 70]])('%i minutes at %i%% always adds up', (dailyMinutes, chineseShare) => {
    expect(minutes(buildPlan({ ...input, dailyMinutes, chineseShare })).reduce((a, b) => a + b, 0)).toBe(dailyMinutes);
  });
  test('moves two minutes to the weakest skill', () => {
    const plan = buildPlan({ ...input, weak: { zh: 'listening', en: null } });
    expect(plan.find((block) => block.id === 'zh-listen')!.minutes).toBe(10);
    expect(plan.find((block) => block.id === 'zh-speak')!.minutes).toBe(10);
  });
  test('only chosen skills are planned', () => expect(buildPlan({ ...input, skills: ['listening'] }).map((block) => block.id)).toEqual(['zh-listen', 'en-talk']));
  test('sharing nothing gives nothing', () => expect(share(0, [1, 2])).toEqual([0, 0]));

  test('missed days get a gentle recovery, not a debt', () => {
    const state = study(study(emptyState(), TODAY - 5, 3600), TODAY - 1, 3600);
    const plan = recovery(state, TODAY);
    expect(plan.missedDays).toEqual([TODAY - 4, TODAY - 3, TODAY - 2]);
    expect(plan.extraPerDay).toBeLessThanOrEqual(15);
    expect(recovery(emptyState(), TODAY).missedMinutes).toBe(0);
  });
  test('a rescheduled day is no longer missed and adds to its new day', () => {
    const state = act.moveSession(study(study(emptyState(), TODAY - 3, 3600), TODAY - 1, 3600), TODAY - 2, TODAY + 1, 1);
    expect(recovery(state, TODAY).missedDays).toEqual([]);
    expect(targetFor(state, TODAY + 1)).toBe(75);
    expect(targetFor(act.moveSession(state, TODAY - 2, null, 1), TODAY + 1)).toBe(60);
  });
});

describe('English placement', () => {
  const run = (ability: number) => {
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const answers: PlacementAnswer[] = [];
    for (let item = nextItem(PLACEMENT_ITEMS, answers); item; item = nextItem(PLACEMENT_ITEMS, answers)) {
      answers.push({ itemId: item.id, area: item.area, level: item.level, isCorrect: levels.indexOf(item.level) <= ability });
    }
    return answers;
  };
  test.each([[0, 'A1'], [1, 'A2'], [2, 'B1'], [3, 'B2'], [4, 'C1']])('finds a learner of ability %i as %s', (ability, level) => {
    const answers = run(ability);
    expect(answers).toHaveLength(placementLength);
    expect(new Set(answers.map((answer) => answer.itemId)).size).toBe(answers.length);
    expect(placementResult(answers).overall).toBe(level);
  });
  test('one lucky guess does not raise the level', () => {
    const answer = (level: PlacementAnswer['level'], isCorrect: boolean): PlacementAnswer => ({ itemId: level, area: 'grammar', level, isCorrect });
    expect(areaLevel([answer('B1', false), answer('A2', false), answer('B1', false), answer('B2', true)])).toBe('A1');
  });
  test('the path starts with the weakest area and skips what is already known', () => {
    const areas = { grammar: 'B2', vocabulary: 'B2', listening: 'A2', reading: 'B2', business: 'B2' } as const;
    const path = englishPath(ENGLISH_LESSONS, areas);
    expect(['listening', 'speaking', 'pronunciation']).toContain(path[0]!.focus);
    expect(path.some((lesson) => lesson.id === 'en-01a')).toBe(false);
    expect(englishPath(ENGLISH_LESSONS, { ...areas, grammar: 'C1' }).some((lesson) => lesson.id === 'en-01b')).toBe(true);
  });
});

describe('unlocking', () => {
  test('time spent opens nothing; passing does', () => {
    const busy = study(emptyState(), TODAY, 100 * 3600);
    expect(mastery.isLessonOpen(busy, 'zh-01')).toBe(false);
    expect(mastery.isModuleOpen(busy, 'f02')).toBe(false);
    const passed = passFoundation(emptyState());
    expect(mastery.isLessonOpen(passed, 'zh-01')).toBe(true);
    expect(mastery.isLessonOpen(passed, 'zh-02')).toBe(false);
  });
  test('HSK 1 stays closed until the sound checks are passed too', () => {
    const modulesOnly = FOUNDATION.reduce((state, module) => pass(state, module.id, ['check']), emptyState());
    expect(mastery.isFoundationPassed(modulesOnly)).toBe(false);
    expect(mastery.nextChinese(modulesOnly)).toEqual({ kind: 'sound', id: 'tones-hear' });
  });
  test('79 is not a pass', () => expect(mastery.isLessonPassed(pass(emptyState(), 'zh-01', mastery.LESSON_STEPS, 79), 'zh-01')).toBe(false));
  test('business vocabulary opens step by step', () => {
    expect(mastery.businessTier(emptyState())).toBe(0);
    let state = passFoundation(emptyState());
    expect(mastery.businessTier(state)).toBe(1);
    HSK1_LESSONS.slice(0, 4).forEach((lesson) => { state = pass(state, lesson.id, mastery.LESSON_STEPS); });
    expect(mastery.businessTier(state)).toBe(2);
    HSK1_LESSONS.slice(4, 8).forEach((lesson) => { state = pass(state, lesson.id, mastery.LESSON_STEPS); });
    expect(mastery.businessTier(state)).toBe(3);
    expect(mastery.nextChinese(state)).toEqual({ kind: 'lesson', id: 'zh-09', step: 'vocab' });
  });
  test('next step from zero, preview mode and course counts', () => {
    expect(mastery.nextChinese(emptyState())).toEqual({ kind: 'foundation', id: 'f01' });
    expect(mastery.chineseLevel(emptyState())).toBe('Level 0');
    expect(mastery.isLessonOpen(act.changeSettings(emptyState(), { unlockAll: true }, 1), 'zh-12')).toBe(true);
    expect(mastery.courseProgress(passFoundation(emptyState())).foundation).toEqual({ done: 14, total: 14 });
  });
});

describe('exercises', () => {
  test('mixing options keeps the right answer right', () => {
    const question = { kind: 'choice' as const, id: 'x', prompt: { vi: '', en: '' }, options: ['a', 'b', 'c'].map((label) => ({ label })), answer: 1 };
    const seen = Array.from({ length: 60 }, () => quiz.mixOptions(question) as typeof question);
    expect(seen.every((item) => item.options[item.answer]!.label === 'b')).toBe(true);
    expect(new Set(seen.map((item) => item.answer)).size).toBe(3);
  });
  const lesson = HSK1_LESSONS[6]!;
  test('one and only one right option in every generated question', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const questions = [...quiz.vocabQuiz(lesson.vocab, lesson.vocab, seeded(seed)), ...quiz.listeningQuiz(lesson.vocab, lesson.sentences, seeded(seed))];
      questions.forEach((question) => {
        if (question.kind !== 'choice') return;
        const faces = question.options.map((option) => JSON.stringify(option));
        expect(new Set(faces).size).toBe(faces.length);
        expect(question.options[question.answer]).toBeDefined();
      });
    }
  });
  test('tone questions mark the tone that is played', () => {
    const module = FOUNDATION.find((item) => item.id === 'f02')!;
    const questions = quiz.toneQuiz(module.say!, 12, seeded());
    expect(questions).toHaveLength(12);
    const ma = questions.find((question) => question.id.endsWith('麻'))!;
    expect(ma.kind === 'choice' && ma.answer).toBe(1);
  });
  test('pair questions never use two identical characters', () => {
    const section = FOUNDATION.find((item) => item.id === 'f06')!.sections.find((item) => item.kind === 'pairs')!;
    expect(section.kind === 'pairs' && quiz.pairQuiz(section.pairs, 5)).toEqual([]);
  });
  test('a missed question returns and does not count as a first-try success', () => {
    let session = quiz.startQuiz(quiz.writingQuiz(lesson.sentences.slice(0, 1), seeded()));
    const total = session.total;
    session = quiz.answerQuiz(session, false);
    expect(session.queue).toHaveLength(total);
    while (session.queue.length > 0) session = quiz.answerQuiz(session, true);
    expect(quiz.quizScore(session)).toBe(Math.round(((total - 1) / total) * 100));
    expect(quiz.answerQuiz(session, true)).toBe(session);
  });
  test('reading questions keep their answers', () => expect(quiz.readingQuiz(lesson.reading.questions)).toHaveLength(lesson.reading.questions.length));
});

describe('guided role-play', () => {
  const scenario = SCENARIOS.find((item) => item.id === 'price-negotiation')!;
  test('accepts a different wording that carries the idea and names what is missing', () => {
    expect(checkTurn(scenario.turns[1]!, '我要1000个').covered).toHaveLength(1);
    const feedback = checkTurn(scenario.turns[0]!, '太贵了');
    expect(feedback.missing.map((item) => item.en)).toEqual(['cheaper']);
  });
  test('report lists weak turns and words that were really used', () => {
    const feedback = scenario.turns.map((turn, i) => checkTurn(turn, i === 0 ? '你好' : turn.model.text));
    const report = scenarioReport(scenario.turns, feedback);
    expect(report.weakTurns).toEqual([0]);
    expect(report.wordsUsed).toContain('运费');
    expect(report.wordsUsed).not.toContain('便宜');
    expect(scenarioReport(scenario.turns, []).score).toBe(0);
  });
});

describe('saved data', () => {
  const full = () => {
    let state = pass(study(emptyState(), TODAY, 600), 'zh-01', ['vocab']);
    state = act.addCards(state, ['zh-wo', 'zh-ni'], 'zh', NOW);
    state = act.recordReview(state, 'zh-wo', 'good', 'meaning', NOW);
    state = act.recordScore(state, { day: TODAY, at: 1, lang: 'zh', skill: 'listening', score: 70, source: 'zh-01' });
    state = act.recordTone(state, { day: TODAY, at: 2, hanzi: '妈', expected: 1, detected: 1, match: 0.9 });
    return act.saveConversation(act.toggleFavorite(state, 'zh-wo', 1), { id: 'c1', at: 3, mode: 'zh', turns: [{ from: 'learner', text: '你好' }] });
  };
  test('survives saving and loading', () => expect(parseState(JSON.stringify(full()))).toEqual(full()));
  test('drops only the damaged parts', () => {
    const broken = { ...full(), cards: { good: full().cards['zh-wo'], bad: { due: 'x' } }, sessions: [{ id: 1 }], settings: { dailyMinutes: 9999, display: 'hack' } };
    const state = parseState(JSON.stringify(broken));
    expect(Object.keys(state.cards)).toEqual(['good']);
    expect(state.sessions).toEqual([]);
    expect(state.settings.dailyMinutes).toBe(240);
    expect(state.settings.display).toBe('all');
    expect(() => parseState('{"version":7}')).toThrow();
    expect(cleanSettings(null)).toEqual(emptyState().settings);
  });
  test('brings over progress from the first app', () => {
    const old = { version: 1, courses: { zh: { lessons: { 'zh-01': { vocab: 90, speak: 100 } }, cards: { 'zh-wo': { box: 2, due: TODAY }, 'zh-ni': { box: 0, due: TODAY } } } }, days: [TODAY - 1] };
    const state = fromLegacy(JSON.stringify(old), TODAY);
    expect(state.steps['zh-01']!.vocab!.score).toBe(90);
    expect(isDue(state.cards['zh-wo']!, NOW)).toBe(true);
    expect(mastery.isLessonOpen(state, 'zh-01')).toBe(true);
    expect(stats.streak(state, TODAY)).toBe(1);
    expect(parseState(JSON.stringify(state))).toEqual(state);
    expect(reviewCard(state.cards['zh-wo']!, 'good', 'listen', NOW).reps).toBe(3);
    expect(() => fromLegacy('{}', TODAY)).toThrow();
  });
  test('merging two devices loses nothing and does not depend on order', () => {
    const a = full();
    const b = act.changeSettings(act.recordReview(act.addCards(study(study(emptyState(), TODAY, 900), TODAY - 1, 300, 'en'), ['zh-wo'], 'zh', NOW), 'zh-wo', 'again', 'listen', new Date(NOW.getTime() + 1000)), { dailyMinutes: 30 }, 99);
    const merged = mergeStates(a, b);
    expect(mergeStates(b, a)).toEqual(merged);
    expect(mergeStates(merged, a)).toEqual(merged);
    expect(merged.settings.dailyMinutes).toBe(30);
    expect(merged.cards['zh-ni']).toBeDefined();
    expect(merged.sessions).toHaveLength(2);
    expect(merged.steps['zh-01']).toBeDefined();
  });
  test('a removed favourite and an undone move stay removed after joining another device', () => {
    const before = act.moveSession(act.toggleFavorite(emptyState(), 'zh-wo', 10), TODAY, TODAY + 1, 10);
    const after = act.moveSession(act.toggleFavorite(before, 'zh-wo', 20), TODAY, null, 20);
    for (const joined of [mergeStates(before, after), mergeStates(after, before)]) {
      expect(joined.favorites).toEqual([]);
      expect(joined.moves).toEqual({});
    }
    expect(mergeStates(act.toggleFavorite(after, 'zh-wo', 30), before).favorites).toEqual(['zh-wo']);
  });
  test('a crafted backup cannot plant values that crash a screen', () => {
    const wrong = { version: 2, placement: { day: 1, areas: {}, overall: { toString: 1 } }, conversations: [{ id: 'c', at: 1, turns: [null, { from: 'tutor', text: 'hi', vi: {} }, { from: 'tutor', text: 'ok' }] }],
      cards: { toString: full().cards['zh-wo'] } };
    const state = parseState(JSON.stringify(wrong));
    expect(state.placement).toBeNull();
    expect(state.conversations[0]!.turns).toEqual([{ from: 'tutor', text: 'ok' }]);
    expect(() => mergeStates(emptyState(), state)).not.toThrow();
    const good = { version: 2, placement: { day: 1, areas: { grammar: 'B1', reading: 'Z9' }, overall: 'B1', writing: 'text', speaking: '80%' } };
    expect(parseState(JSON.stringify(good)).placement).toEqual({ day: 1, areas: { grammar: 'B1' }, overall: 'B1', writing: 'text', speaking: '80%' });
  });
  test('a word just missed waits for its exact time, a known word for its day', () => {
    const missed = reviewCard(full().cards['zh-ni']!, 'again', 'meaning', NOW);
    expect(isDue(missed, NOW)).toBe(false);
    expect(isDue(missed, new Date(NOW.getTime() + 3_600_000))).toBe(true);
  });
  test('a deleted conversation does not come back from another device', () => {
    const deleted = act.deleteConversations(full(), ['c1']);
    expect(mergeStates(deleted, full()).conversations).toEqual([]);
  });
  test('conversations are not kept when the learner switches that off', () => {
    const state = act.changeSettings(emptyState(), { keepConversations: false }, 1);
    expect(act.saveConversation(state, { id: 'x', at: 1, mode: 'zh', turns: [] }).conversations).toEqual([]);
  });
  test('a measured score replaces a self-rated one, a worse score replaces nothing', () => {
    const rated = act.recordStep(emptyState(), 'sound', 'tones-say', { score: 100, day: 1, selfRated: true });
    const measured = act.recordStep(rated, 'sound', 'tones-say', { score: 60, day: 2 });
    expect(measured.steps.sound!['tones-say']!.score).toBe(60);
    expect(act.recordStep(measured, 'sound', 'tones-say', { score: 50, day: 3 })).toBe(measured);
  });
  test('reviewing an unknown word changes nothing', () => { const state = emptyState(); expect(act.recordReview(state, 'none', 'good', 'meaning', NOW)).toBe(state); });
});

describe('statistics', () => {
  test('never invents a score that was not measured', () => {
    expect(stats.skillScore(emptyState(), 'zh', 'speaking')).toBeNull();
    expect(stats.weakestSkill(emptyState(), 'zh')).toBeNull();
    expect(stats.toneAccuracy(emptyState())[1].share).toBeNull();
  });
  test('keeps Chinese and English apart', () => {
    let state = act.recordScore(emptyState(), { day: 1, at: 1, lang: 'zh', skill: 'reading', score: 40, source: 'a' });
    state = act.recordScore(state, { day: 1, at: 2, lang: 'en', skill: 'reading', score: 90, source: 'b' });
    expect([stats.skillScore(state, 'zh', 'reading'), stats.skillScore(state, 'en', 'reading')]).toEqual([40, 90]);
    expect([stats.weakestSkill(state, 'zh'), stats.weakestSkill(state, 'en')]).toEqual(['reading', null]);
  });
  test('time, streak, trends, cards and usage', () => {
    let state = study(study(study(emptyState(), TODAY - 1, 1800), TODAY, 600), TODAY, 300);
    expect(blockMinutes(state, buildPlan({ dailyMinutes: 60, chineseShare: 70, skills: ['listening'], isFoundation: false, weak: { zh: null, en: null } })[0]!, TODAY)).toBe(15);
    expect(stats.totalMinutes(state, 'zh')).toBe(45);
    expect([stats.streak(state, TODAY), stats.streak(state, TODAY + 1), stats.streak(state, TODAY + 2)]).toEqual([2, 2, 0]);
    expect(stats.weeklyTrend(state, TODAY).map((week) => week.zh).slice(-2)).toEqual([30, 15]);
    expect(stats.weekMinutes(state, TODAY)[0]!.zh).toBe(15);
    expect(stats.monthDays(TODAY)).toHaveLength(31);
    state = act.addCards(state, ['a'], 'zh', NOW);
    expect(stats.cardCounts(state, 'zh', NOW)).toEqual({ total: 1, due: 1, mastered: 0 });
    state = act.recordUsage(state, { day: TODAY, kind: 'tutor', inputTokens: 100, outputTokens: 50, seconds: 0, usd: 0.01 });
    expect(stats.monthUsage(state, TODAY)).toEqual({ messagesToday: 1, tokens: 150, seconds: 0, usd: 0.01 });
  });
});
