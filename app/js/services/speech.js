const synth = window.speechSynthesis;
const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;

export const SPEED = { normal: 0.9, slow: 0.55 };
export const canRecognize = Boolean(Recognition);
export const canRecord = Boolean(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);

const RECOGNITION_ERRORS = {
  'not-allowed': [
    'Trình duyệt chưa được phép dùng micro. Hãy bấm biểu tượng micro trên thanh địa chỉ và chọn Cho phép.',
    'The browser may not use the microphone yet. Tap the microphone icon in the address bar and choose Allow.'],
  'no-speech': [
    'Chưa nghe thấy tiếng. Hãy nói gần micro hơn rồi thử lại.',
    'No speech heard. Move closer to the microphone and try again.'],
  'audio-capture': ['Không tìm thấy micro trên máy.', 'No microphone found.'],
  network: [
    'Nhận dạng giọng nói cần có mạng. Bạn vẫn có thể ghi âm và tự nghe lại.',
    'Speech recognition needs a connection. You can still record and listen back.'],
  'language-not-supported': [
    'Trình duyệt này chưa nhận dạng được tiếng Hoa. Hãy ghi âm và tự nghe lại.',
    'This browser cannot recognise Chinese. Record and listen back instead.'],
  aborted: ['Đã dừng nghe.', 'Stopped listening.'],
};
const UNKNOWN_ERROR = ['Chưa nghe được. Hãy thử lại.', 'That did not work. Please try again.'];

/** Lỗi có lời nhắn cho người học bằng cả hai thứ tiếng. */
const speechError = (code) => {
  const [vi, en] = RECOGNITION_ERRORS[code] ?? UNKNOWN_ERROR;
  return Object.assign(new Error(vi), { en });
};

const langOf = (voice) => voice.lang.replace('_', '-').toLowerCase();

function pickVoice(lang) {
  const voices = (synth?.getVoices() ?? []).filter((v) => langOf(v) === lang.toLowerCase());
  return voices.find((v) => /natural|online|google/i.test(v.name)) ?? voices[0] ?? null;
}

/** Chờ trình duyệt nạp giọng đọc rồi cho biết có giọng của ngôn ngữ này không. */
export async function hasVoice(lang) {
  if (!synth) return false;
  if (synth.getVoices().length === 0) {
    await new Promise((resolve) => {
      synth.addEventListener('voiceschanged', resolve, { once: true });
      setTimeout(resolve, 1500);
    });
  }
  return pickVoice(lang) !== null;
}

export const SPEECH_FAILED = 'speech-failed';
const STOPPED_ON_PURPOSE = ['interrupted', 'canceled'];

function say(text, lang, rate, retries) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.voice = pickVoice(lang);
  utterance.rate = rate;
  // Giọng đọc trực tuyến đôi khi lỗi thoáng qua: thử lại một lần rồi mới báo.
  utterance.onerror = ({ error }) => {
    if (STOPPED_ON_PURPOSE.includes(error)) return;
    if (retries > 0) say(text, lang, rate, retries - 1);
    else window.dispatchEvent(new Event(SPEECH_FAILED));
  };
  synth.speak(utterance);
}

export function speak(text, lang, rate = SPEED.normal) {
  if (!synth) return;
  synth.cancel();
  say(text, lang, rate, 1);
}

let releaseMic = () => {};
let audioSession = 0; // Tăng mỗi lần dừng, để bỏ micro được cấp quyền quá muộn.

/** Dừng giọng đọc và tắt micro, dùng khi rời khỏi câu hoặc rời trang. */
export function stopAudio() {
  audioSession += 1;
  synth?.cancel();
  releaseMic();
  releaseMic = () => {};
}

/** Nghe người học nói một câu. Trả về { result, stop }. */
export function recognize(lang) {
  stopAudio();
  const recognition = new Recognition();
  recognition.lang = lang;
  recognition.interimResults = false;
  const result = new Promise((resolve, reject) => {
    recognition.onresult = (event) => resolve(event.results[0][0].transcript);
    recognition.onerror = (event) => reject(speechError(event.error));
    recognition.onend = () => reject(speechError('no-speech'));
  });
  recognition.start();
  releaseMic = () => recognition.abort();
  return { result, stop: () => recognition.stop() };
}

/** Ghi âm tại máy, không gửi đi đâu. Trả về { result, stop }; result là địa chỉ để nghe lại. */
export async function startRecording() {
  stopAudio();
  const session = audioSession;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    throw speechError(error.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed');
  }
  const closeStream = () => stream.getTracks().forEach((track) => track.stop());
  if (session !== audioSession) {
    closeStream(); // Người học đã chuyển sang câu khác trong lúc chờ cấp quyền micro.
    throw speechError('aborted');
  }
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  const result = new Promise((resolve) => {
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      closeStream();
      resolve(URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })));
    };
  });
  const stop = () => { if (recorder.state !== 'inactive') recorder.stop(); };
  releaseMic = stop;
  recorder.start();
  return { result, stop };
}
