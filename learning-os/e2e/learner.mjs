/** Plays the exported web app like a learner would. Start `npm run serve` first, then `npm run e2e`. Uses the installed Microsoft Edge. */
import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:4871/hoc-tieng-hoa';
const FOUNDATION = Array.from({ length: 14 }, (_, i) => `f${String(i + 1).padStart(2, '0')}`);
const today = () => { const now = new Date(); return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000); };
const pass = () => ({ score: 90, day: today() });
const LEVEL0 = { ...Object.fromEntries(FOUNDATION.map((id) => [id, { check: pass() }])), sound: { 'tones-hear': pass(), 'pairs-hear': pass(), 'tones-say': pass() } };
/** Exercises are drawn at random, so the player may need a few rounds to have seen every question. */
const TRIES = 10;
const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge' });
const problems = [];

/** Stand-ins for the voice, the recogniser and the microphone: a test machine has none of them. */
function fakeDevices() {
  window.__said = '';
  window.__times = 0;
  speechSynthesis.speak = (utterance) => { window.__said = utterance.text; window.__times += 1; setTimeout(() => utterance.onend?.(), 10); };
  speechSynthesis.cancel = () => undefined;
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { setTimeout(() => this.onresult({ results: [[{ transcript: window.__hear ?? '', confidence: 0.9 }]] }), 20); }
    stop() {} abort() {}
  };
  navigator.mediaDevices.getUserMedia = async () => {
    const audio = new AudioContext();
    const tone = audio.createOscillator();
    const out = audio.createMediaStreamDestination();
    const [from, middle, to] = window.__voice;
    tone.frequency.setValueAtTime(from, audio.currentTime);
    tone.frequency.linearRampToValueAtTime(middle, audio.currentTime + 0.35);
    tone.frequency.linearRampToValueAtTime(to, audio.currentTime + 0.7);
    tone.connect(out);
    tone.start();
    // A real speaker stops too; a held last note would bend the tone whenever the machine is busy.
    tone.stop(audio.currentTime + 0.7);
    return out.stream;
  };
}

async function open(path, { state, legacy, width = 390 } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, acceptDownloads: true });
  await context.addInitScript(fakeDevices);
  await context.addInitScript(([saved, old]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    if (saved) localStorage.setItem('learning-os:state', saved);
    if (old) localStorage.setItem('hoc-ngoai-ngu:progress', old);
  }, [state ? JSON.stringify({ version: 2, ...state }) : null, legacy ? JSON.stringify(legacy) : null]);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => problems.push(`${path}: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error' && !message.text().includes('status of 404')) problems.push(`${path}: ${message.text()}`); });
  // Pages opened directly are answered by 404.html, as on GitHub Pages. Any other missing file is a fault.
  page.on('response', (response) => { if (response.status() >= 400 && response.request().resourceType() !== 'document') problems.push(`${path}: ${response.status()} ${response.url()}`); });
  await page.goto(BASE + path);
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  return page;
}
const saved = (page) => page.waitForTimeout(500).then(() => page.evaluate(() => JSON.parse(localStorage.getItem('learning-os:state'))));
const button = (page, name) => page.getByRole('button', { name, exact: true });
const check = (isTrue, message) => { if (!isTrue) throw new Error(message); };

/** What the learner sees of a question, without the answers to pick from. */
const questionText = () => {
  const main = document.querySelector('[role=main]');
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('[role=button]')) texts.push(walker.currentNode.textContent);
  return `${texts.join('|').replace(/Còn \d+ câu/, '')}#${window.__said}`;
};
/** The right answer as the feedback card shows it. */
const shownAnswer = () => {
  const main = document.querySelector('[role=main]');
  const phrase = [...main.querySelectorAll('[aria-label^="Nghe: "]')].at(-1);
  return phrase ? phrase.getAttribute('aria-label').slice(6) : [...main.querySelectorAll('[lang="zh-CN"]')].at(-1)?.textContent;
};
const GREEN = 'rgb(27, 110, 70)';

/** Tiles in the order in which they build the sentence. */
function arrange(tiles, sentence) {
  let rest = sentence;
  const left = [...tiles];
  const order = [];
  while (left.length > 0) {
    const at = left.map((tile, i) => ({ i, tile, place: rest.indexOf(tile) })).filter(({ place }) => place >= 0).sort((a, b) => a.place - b.place || b.tile.length - a.tile.length)[0] ?? { i: 0, place: 0, tile: '' };
    order.push(left.splice(at.i, 1)[0]);
    rest = rest.slice(at.place + at.tile.length);
  }
  return order;
}

/** Answers a quiz from memory: a guess at first, right once the feedback has shown the answer. */
async function quiz(page, memory) {
  const main = page.getByRole('main');
  for (let i = 0; i < 120; i += 1) {
    if (await page.getByText(/^\d+%$/).count()) return;
    // The question is only complete once its sound has been played.
    if (await button(page, 'Nghe lại').count()) await page.waitForFunction(() => window.__said !== '');
    const key = await page.evaluate(questionText);
    const known = memory.get(key);
    if (await page.getByLabel('Câu của bạn').count()) {
      const tiles = page.locator('[role=button]:has([lang="zh-CN"])');
      const texts = await tiles.evaluateAll((nodes) => nodes.map((node) => node.querySelector('[lang]').textContent));
      for (const text of arrange(texts, known ?? '')) await tiles.filter({ has: page.getByText(text, { exact: true }) }).last().click();
      await button(page, 'Kiểm tra').click();
    } else if (await page.getByRole('textbox').count()) {
      await page.getByRole('textbox').fill(known ?? 'x');
      await button(page, 'Kiểm tra').click();
    } else {
      const options = page.locator('xpath=//*[starts-with(text(), "Còn ")]/following::*[@role="button"]').filter({ hasNotText: /^(Nghe chậm|Tốc độ tự nhiên)$/ }).filter({ hasText: /./ });
      const texts = await options.evaluateAll((nodes) => nodes.map((node) => node.textContent));
      await options.nth(Math.max(0, texts.indexOf(known))).click();
    }
    await button(page, 'Tiếp tục').waitFor();
    const right = await main.evaluate((node, green) => [...node.querySelectorAll('[role=button]')].find((item) => getComputedStyle(item).borderTopColor === green)?.textContent, GREEN);
    memory.set(key, right ?? await page.evaluate(shownAnswer));
    await page.evaluate(() => { window.__said = ''; });
    await button(page, 'Tiếp tục').click();
  }
  throw new Error('the exercise never ended');
}

const flows = {
  async 'a beginner passes module 1 and unlocks module 2'() {
    const page = await open('/');
    await button(page, 'Học ngay').click();
    await button(page, 'Kiểm tra phần này').click();
    const memory = new Map();
    await quiz(page, memory);
    for (let i = 0; i < TRIES && !(await page.getByText('Đạt. Phần này đã được ghi nhận.').count()); i += 1) { await button(page, 'Làm lại').click(); await quiz(page, memory); }
    await page.getByText('Đạt. Phần này đã được ghi nhận.').waitFor();
    check((await saved(page)).steps.f01.check.score >= 80, 'score not saved');
    await button(page, 'Phần tiếp theo').click();
    await page.getByRole('heading', { name: 'Bốn thanh', exact: true }).waitFor();
    await page.goto(`${BASE}/chinese/foundation/f05`);
    await page.getByRole('heading', { level: 1, name: 'Tiếng Hoa', exact: true }).waitFor();
    check((await saved(page)).steps.f01, 'progress lost after reload');
  },
  async 'the tone lab measures a voice and passes the gate'() {
    const page = await open('/chinese/sound/tones-say', { state: { steps: { ...LEVEL0, sound: { 'tones-hear': pass(), 'pairs-hear': pass() } } } });
    const voices = { 1: [220, 220, 220], 2: [150, 165, 215], 3: [140, 105, 100], 4: [240, 170, 110] };
    for (let i = 0; i < 8; i += 1) {
      const label = await page.getByRole('img', { name: /Đường thanh/ }).getAttribute('aria-label');
      await page.evaluate((voice) => { window.__voice = voice; }, voices[label.match(/\d/)[0]]);
      await button(page, 'Ghi âm').click();
      await button(page, 'Dừng').waitFor();
      await page.waitForTimeout(750);
      await button(page, 'Dừng').click();
      await page.getByText(/^(Đúng thanh|Nghe giống thanh)/).waitFor();
      await button(page, 'Âm tiếp theo').click();
    }
    const state = await saved(page);
    check(state.steps.sound['tones-say'].score >= 80, `tone score ${state.steps.sound["tones-say"].score}: ${JSON.stringify(state.tones.map(({ expected, detected, match }) => [expected, detected, match]))}`);
    check(!state.steps.sound['tones-say'].selfRated, 'marked as self-rated');
    check(state.tones.length === 8, 'attempts not recorded');
  },
  async 'a Chinese lesson is finished in all six steps and feeds the review'() {
    const page = await open('/chinese/lesson/zh-01', { state: { steps: LEVEL0 } });
    for (const step of ['vocab', 'grammar', 'listen', 'speak', 'read', 'write']) {
      await button(page, 'Làm bài tập').click();
      if (step === 'speak') await speak(page);
      else {
        const memory = new Map();
        await quiz(page, memory);
        for (let i = 0; i < TRIES && !(await page.getByText('Đạt. Phần này đã được ghi nhận.').count()); i += 1) { await button(page, 'Làm lại').click(); await quiz(page, memory); }
      }
      check((await saved(page)).steps['zh-01'][step].score >= 80, `step ${step} not passed`);
      if (step !== 'write') await button(page, 'Bước tiếp theo').click();
    }
    await page.goto(`${BASE}/review`);
    await button(page, 'Xem đáp án').click();
    await button(page, 'Nhớ').click();
    const state = await saved(page);
    check(Object.values(state.cards).some((card) => card.reps > 0), 'review not recorded');
    check(state.sessions.length > 0, 'study time not recorded');
  },
  async 'English placement and an English lesson'() {
    const page = await open('/english/placement');
    for (let i = 0; i < 20; i += 1) { await page.getByText(`câu ${i + 1} trên 20`).waitFor(); await button(page, 'Tôi không biết').click(); }
    await button(page, 'Bỏ qua phần nói').click();
    await page.getByRole('textbox').fill('We shipped the order on Monday.');
    await button(page, 'Lưu và xem kết quả').click();
    await button(page, 'Xem lộ trình').click();
    const { placement } = await saved(page);
    check(placement.overall === 'A1' && placement.writing.startsWith('We shipped'), 'placement not saved');
    await page.goto(`${BASE}/english/lesson/en-01a`);
    await button(page, 'Làm bài tập').click();
    await quiz(page, new Map());
    check((await saved(page)).steps['en-01a'].learn, 'English step not saved');
  },
  async 'a role-play gives a report and is kept in the history'() {
    const page = await open('/business/scenario/price-negotiation', { state: { settings: { unlockAll: true } } });
    await button(page, 'Bắt đầu').click();
    for (let i = 0; i < 12 && !(await page.getByText('Nhận xét').count()); i += 1) {
      await page.getByRole('textbox').fill(i === 0 ? '好' : '可以便宜一点吗？我们要一千个。');
      await button(page, 'Trả lời').click();
      await button(page, 'Tiếp tục').click();
    }
    await page.getByText('Cách nói tốt hơn').waitFor();
    await page.goto(`${BASE}/tutor`);
    await page.getByText('Gia sư AI chưa được bật').waitFor();
    await button(page, 'Xóa').click();
    check((await saved(page)).conversations.length === 0, 'conversation not deleted');
  },
  async 'settings, backup and planner'() {
    const page = await open('/settings', { state: { steps: { f01: { check: pass() } } } });
    const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Tải bản sao lưu').click()]);
    const backup = await readFile(await download.path());
    check(JSON.parse(backup).steps.f01, 'backup is empty');
    const choose = async (name, body) => { const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button(page, 'Nhập bản sao lưu').click()]); await chooser.setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(body) }); };
    await choose('bad.json', '{"version":1}');
    await page.getByText(/không phải bản sao lưu hợp lệ/).waitFor();
    await choose('good.json', JSON.stringify({ version: 2, steps: { f02: { check: pass() } } }));
    await page.getByText(/Đã gộp bản sao lưu/).waitFor();
    const joined = await saved(page);
    check(joined.steps.f01 && joined.steps.f02, 'import did not join');
    await button(page, 'English').click();
    await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor();
    await page.goto(`${BASE}/planner`);
    await button(page, 'More: Total per day').click();
    await button(page, 'Month').click();
    const [calendar] = await Promise.all([page.waitForEvent('download'), button(page, 'Get a calendar file').click()]);
    check((await readFile(await calendar.path(), 'utf8')).includes('RRULE:FREQ=DAILY'), 'calendar file is wrong');
    check((await saved(page)).settings.dailyMinutes === 65, 'daily minutes not saved');
  },
  async 'signing in joins this device with the cloud copy'() {
    const page = await open('/settings', { state: { steps: { f01: { check: pass() } } } });
    if (await page.getByText(/^Chưa bật\. Tiến độ/).count()) { process.stdout.write('      (built without a server: skipped)\n'); return; }
    // The server is played by the test: no account and no data of a real person are used.
    const token = ['{"alg":"HS256"}', JSON.stringify({ sub: 'u1', exp: 4_000_000_000 }), 'x'].map((part) => Buffer.from(part).toString('base64url')).join('.');
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    let sent = null;
    await page.context().route('https://*.supabase.co/**', (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 200, headers });
      if (path.endsWith('/token')) return route.fulfill({ headers, json: { access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: 4_000_000_000, user: { id: 'u1', email: 'learner@example.test', aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '' } } });
      if (path.endsWith('/learner_states')) return route.fulfill({ headers, json: [{ state: { version: 2, steps: { f02: { check: pass() } } }, revision: 3 }] });
      if (path.endsWith('/save_learner_state')) { sent = request.postDataJSON(); return route.fulfill({ headers, json: true }); }
      return route.fulfill({ status: 200, headers, json: {} });
    });
    await page.getByLabel('Email').fill('learner@example.test');
    await page.getByLabel('Mật khẩu').fill('made-up');
    await button(page, 'Đăng nhập').click();
    await button(page, 'Đồng bộ ngay').click();
    await page.getByText('Đã đồng bộ.').waitFor();
    check(sent.expected_revision === 3 && sent.new_state.steps.f01 && sent.new_state.steps.f02, 'the cloud did not receive both');
    check((await saved(page)).steps.f02, 'this device did not receive the cloud copy');
    await page.goto(`${BASE}/tutor`);
    await page.getByText('Gia sư AI chưa được bật').waitFor();
  },
  async 'progress of the first version is carried over and kept'() {
    const legacy = { version: 1, courses: { zh: { lessons: { 'zh-01': { vocab: 100, grammar: 90 } }, cards: {}, days: [] } } };
    const page = await open('/chinese', { legacy });
    const state = await page.evaluate(() => localStorage.getItem('hoc-ngoai-ngu:progress'));
    check(JSON.parse(state).courses.zh.lessons['zh-01'].vocab === 100, 'old data was changed');
    await page.goto(`${BASE}/chinese/lesson/zh-01`);
    await page.getByRole('button', { name: /Từ vựng/ }).waitFor();
    check((await saved(page)).steps['zh-01'].vocab.score === 100, 'old score missing');
  },
  async 'a question is read aloud once, even while study time is being saved'() {
    const page = await open('/chinese/sound/tones-hear', { state: { steps: LEVEL0 } });
    await button(page, 'Nghe lại').waitFor();
    await page.waitForTimeout(11_000);
    check((await saved(page)).sessions.length > 0, 'study time was not saved');
    const times = await page.evaluate(() => window.__times);
    check(times === 1, `read ${times} times`);
  },
  async 'strokes are drawn by hand and checked'() {
    const page = await open('/chinese/write?text=%E5%8D%81');
    const box = await page.getByRole('img', { name: 'Ô tập viết chữ 十' }).boundingBox();
    const draw = async (from, to) => {
      const at = ([x, y]) => [box.x + box.width * x, box.y + box.height * y];
      await page.mouse.move(...at(from));
      await page.mouse.down();
      await page.mouse.move(...at(to), { steps: 12 });
      await page.mouse.up();
    };
    await page.getByText('Viết nét 1 trên 2').waitFor();
    await draw([0.9, 0.45], [0.1, 0.5]);
    await page.getByText('Đúng nét nhưng ngược chiều.').waitFor();
    await draw([0.1, 0.5], [0.9, 0.45]);
    await page.getByText('Viết nét 2 trên 2').waitFor();
    await draw([0.5, 0.1], [0.5, 0.9]);
    await page.getByText('Xong 2 nét, sai 1 lần.').waitFor();
  },
  async 'the app opens without a connection'() {
    const page = await open('/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.context().setOffline(true);
    await page.goto(`${BASE}/chinese/foundation/f01`);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    await page.goto(`${BASE}/chinese/write?text=${encodeURIComponent('好')}`);
    await page.getByText('Viết nét 1 trên 6').waitFor();
  },
  async 'every screen fits from 320 to 1440 pixels'() {
    const paths = ['/', '/learning', '/chinese', '/chinese/foundation/f02', '/chinese/lesson/zh-01', '/chinese/write', '/english', '/english/lesson/en-01a', '/business', '/business/quality', '/tutor', '/vocabulary', '/review', '/planner', '/analytics', '/settings', '/more'];
    await Promise.all([320, 768, 1024, 1440].map(async (width) => {
      const page = await open('/', { width, state: { settings: { unlockAll: true } } });
      for (const path of paths) {
        await page.goto(BASE + path);
        await page.getByRole('heading', { level: 1 }).first().waitFor();
        const wide = await page.evaluate(() => [...document.querySelectorAll('[role=main] *')].filter((node) => node.getBoundingClientRect().right > innerWidth + 1).map((node) => node.textContent.slice(0, 30))[0]);
        check(wide === undefined, `${path} at ${width}: “${wide}” is cut off`);
        const nameless = await page.evaluate(() => [...document.querySelectorAll('[role=button], [role=link], input, textarea')].filter((node) => !node.textContent.trim() && !node.getAttribute('aria-label')).length);
        check(nameless === 0, `${path}: ${nameless} controls without a name`);
      }
    }));
  },
};

async function speak(page) {
  for (let i = 0; i < 30 && !(await page.getByText(/^\d+%$/).count()); i += 1) {
    await button(page, 'Bấm để nói').waitFor();
    await page.evaluate(() => { window.__hear = document.querySelector('[role=main] [aria-label^="Nghe: "]')?.getAttribute('aria-label').slice(6) ?? ''; });
    await button(page, 'Bấm để nói').click();
    await button(page, 'Câu tiếp theo').click();
  }
}

const chosen = Object.entries(flows).filter(([name]) => only.length === 0 || only.some((word) => name.includes(word)));
const results = await Promise.all(chosen.map(async ([name, run]) => {
  try { await run(); return `ok    ${name}`; } catch (error) { process.exitCode = 1; return `FAIL  ${name}\n      ${String(error.message).split('\n').slice(0, 6).join('\n      ')}`; }
}));
await browser.close();
if (problems.length > 0) process.exitCode = 1;
process.stdout.write(`${[...results, ...new Set(problems)].join('\n')}\n`);
