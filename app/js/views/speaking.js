import { matchTokens, similarity } from '../core/text.js';
import { canRecognize, canRecord, recognize, startRecording, stopAudio } from '../services/speech.js';
import { button, el, foreign, listenButtons, phrase, show, t } from './dom.js';

const PASS = 0.7;

const setLabel = (control, vi, en) => control.replaceChildren(t(vi, en));
const notice = (error) => el('p', { class: 'notice' }, t(error.message, error.en ?? error.message));

function heardReport(sentence, heard) {
  const score = Math.round(similarity(sentence.text, heard) * 100);
  const words = matchTokens(sentence.tokens, heard);
  const isPass = score >= PASS * 100;
  return {
    score,
    node: el('div', { class: `feedback ${isPass ? 'is-right' : 'is-wrong'}` },
      el('p', { class: 'feedback-title' }, isPass
        ? t(`Nghe rõ, giống ${score}%`, `Clear, ${score}% match`)
        : t(`Giống ${score}%, hãy nghe mẫu và nói lại`, `${score}% match. Listen again and retry`)),
      el('p', { class: 'words' }, words.map(({ token, isHeard }) => el('span', {
        class: isHeard ? 'word-ok' : 'word-miss',
      }, foreign(token)))),
      el('p', {}, t('Máy nghe được: ', 'It heard: '), el('span', { lang: 'zh-CN' }, heard)),
      isPass ? null : el('p', {}, t('Từ gạch chân đỏ là từ máy chưa nghe ra.', 'Words underlined in red were not heard.'))),
  };
}

function recognizeButton({ sentence, course, output, onScore }) {
  let active = null;
  const control = button(t('Bấm để nói', 'Tap and speak'), async () => {
    if (active) {
      active.stop();
      return;
    }
    setLabel(control, 'Đang nghe, bấm để dừng', 'Listening, tap to stop');
    control.classList.add('is-live');
    try {
      active = recognize(course.speechLang);
      const report = heardReport(sentence, await active.result);
      output.replaceChildren(report.node);
      onScore(report.score);
    } catch (error) {
      output.replaceChildren(notice(error));
    }
    active = null;
    setLabel(control, 'Nói lại', 'Say it again');
    control.classList.remove('is-live');
  }, 'btn btn-main');
  return control;
}

function recordButton({ output, onScore }) {
  let active = null;
  const control = button(t('Ghi âm rồi nghe lại', 'Record and listen back'), async () => {
    if (active) {
      active.stop();
      return;
    }
    control.disabled = true;
    try {
      active = await startRecording();
      control.disabled = false;
      setLabel(control, 'Dừng ghi âm', 'Stop recording');
      control.classList.add('is-live');
      const url = await active.result;
      output.replaceChildren(
        el('p', {}, t('Nghe lại và so với giọng mẫu:', 'Compare with the model voice:')),
        el('audio', { controls: true, src: url }),
      );
      onScore(PASS * 100);
    } catch (error) {
      output.replaceChildren(notice(error));
    }
    active = null;
    control.disabled = false;
    setLabel(control, 'Ghi âm lại', 'Record again');
    control.classList.remove('is-live');
  }, 'btn');
  return control;
}

/** Nói từng câu; điểm của bước là trung bình điểm tốt nhất mỗi câu. */
export function speakingStep(root, { lesson, course, finish }) {
  const ask = (index, scores) => {
    const sentence = lesson.sentences[index];
    if (!sentence) {
      finish(Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length));
      return;
    }
    let best = 0;
    const output = el('div', { class: 'output', 'aria-live': 'polite' });
    const next = button(t('Bỏ qua câu này', 'Skip this one'), () => {
      stopAudio();
      ask(index + 1, [...scores, best]);
    }, 'btn');
    const onScore = (score) => {
      best = Math.max(best, score);
      setLabel(next, 'Câu tiếp theo', 'Next sentence');
    };
    show(root,
      el('p', { class: 'counter' }, t(`Câu ${index + 1} trên ${lesson.sentences.length}`, `Sentence ${index + 1} of ${lesson.sentences.length}`)),
      el('h2', {}, t('Nghe mẫu rồi nói theo', 'Listen, then repeat')),
      phrase(sentence),
      listenButtons(sentence.text, course.speechLang),
      el('div', { class: 'actions' },
        canRecognize ? recognizeButton({ sentence, course, output, onScore }) : null,
        canRecord ? recordButton({ output, onScore }) : null),
      output,
      canRecognize || canRecord ? null : el('p', { class: 'notice' }, t('Trình duyệt này không dùng được micro. Hãy đọc to theo mẫu rồi sang câu tiếp.', 'This browser cannot use the microphone. Read aloud, then go on.')),
      next);
  };
  ask(0, []);
}
