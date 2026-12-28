import { phrase } from '../../core/notation';
import type { Bi } from '../../core/types';
import type { FoundationModule, Sound } from './foundation-types';

const s = (hanzi: string, pinyin: string, vi: string, en: string): Sound => ({ hanzi, pinyin, vi, en });
const bi = (vi: string, en: string): Bi => ({ vi, en });
const c = (hanzi: string, pinyin: string, vi: string, en: string, hintVi: string, hintEn: string) => ({
  hanzi, pinyin, vi, en, hint: bi(hintVi, hintEn),
});

export const RULE_MODULES: FoundationModule[] = [
  {
    id: 'f07', minutes: 12,
    title: bi('Biến điệu', 'Tone changes'),
    goal: bi('Dùng đúng ba quy tắc: hai thanh 3, 不 và 一.', 'Use three rules: two third tones, 不 and 一.'),
    sections: [
      { kind: 'text', heading: bi('Hai thanh 3 đi liền', 'Two third tones in a row'), body: bi(
        'Khi hai thanh 3 đứng cạnh nhau, âm đầu đọc thành thanh 2. Viết vẫn là nǐ hǎo nhưng nói là ní hǎo.',
        'When two third tones meet, the first is spoken as a second tone. Written nǐ hǎo, spoken ní hǎo.') },
      { kind: 'sounds', heading: bi('Nghe quy tắc thứ nhất', 'Hear the first rule'), sounds: [
        s('你好', 'nǐ hǎo', 'xin chào (nói: ní hǎo)', 'hello (say: ní hǎo)'), s('可以', 'kěyǐ', 'có thể (nói: kéyǐ)', 'may (say: kéyǐ)'), s('很好', 'hěn hǎo', 'rất tốt (nói: hén hǎo)', 'very good (say: hén hǎo)')] },
      { kind: 'text', heading: bi('Thanh 3 trước thanh khác', 'Third tone before other tones'), body: bi(
        'Trước thanh 1, 2, 4, thanh 3 chỉ xuống thấp mà không nhấc lên: lǎoshī, Měiguó, kěndìng. Đây là dạng gặp nhiều nhất khi nói.',
        'Before tones 1, 2 and 4 the third tone just stays low, without the final rise. This is its most common form in speech.') },
      { kind: 'text', heading: bi('不 bù', '不 bù'), body: bi(
        '不 đọc thanh 4. Đứng trước một thanh 4 khác thì đọc thanh 2: bú shì, bú kèqi. Trước thanh 1, 2, 3 giữ nguyên: bù máng, bù hǎo.',
        '不 is fourth tone, but second tone before another fourth tone: bú shì. It stays bù elsewhere: bù máng.') },
      { kind: 'sounds', heading: bi('Nghe 不', 'Hear 不'), sounds: [
        s('不是', 'bú shì', 'không phải', 'is not'), s('不客气', 'bú kèqi', 'không có gì', 'you are welcome'), s('不忙', 'bù máng', 'không bận', 'not busy'), s('不好', 'bù hǎo', 'không tốt', 'not good')] },
      { kind: 'text', heading: bi('一 yī', '一 yī'), body: bi(
        'Đọc một mình hoặc đọc số thứ tự là yī. Trước thanh 4 đọc yí: yí ge, yíxià. Trước thanh 1, 2, 3 đọc yì: yìdiǎnr, yì tiān.',
        'Alone or in counting it is yī; before a fourth tone yí; before tones 1, 2 and 3 yì.') },
      { kind: 'sounds', heading: bi('Nghe 一', 'Hear 一'), sounds: [
        s('一个', 'yí ge', 'một cái', 'one (item)'), s('一下', 'yíxià', 'một chút, một lát', 'a moment'), s('一天', 'yì tiān', 'một ngày', 'one day'), s('一起', 'yìqǐ', 'cùng nhau', 'together')] },
    ],
    check: [
      { prompt: bi('Viết là nǐ hǎo. Khi nói đọc thế nào?', 'Written nǐ hǎo. How is it spoken?'), options: ['nǐ hǎo, giữ nguyên hai thanh 3', 'ní hǎo', 'nì hǎo'], answer: 1, why: bi('Thanh 3 trước thanh 3 đọc thành thanh 2.', 'A third tone before a third tone becomes a second tone.'), audio: '你好' },
      { prompt: bi('不 + 是 đọc thế nào?', 'How is 不是 read?'), options: ['bù shì', 'bú shì'], answer: 1, why: bi('是 là thanh 4 nên 不 đổi thành thanh 2.', '是 is tone 4, so 不 becomes tone 2.'), audio: '不是' },
      { prompt: bi('一 + 天 (tiān) đọc thế nào?', 'How is 一天 read?'), options: ['yì tiān', 'yí tiān'], answer: 0, why: bi('Trước thanh 1, 2, 3 thì đọc yì.', 'Before tones 1, 2 and 3 it is yì.'), audio: '一天' },
    ],
  },
  {
    id: 'f08', minutes: 8,
    title: bi('Quy tắc viết và đọc pinyin', 'Pronunciation and spelling rules'),
    goal: bi('Không bị chữ viết của pinyin đánh lừa.', 'Do not be misled by pinyin spelling.'),
    sections: [
      { kind: 'text', heading: bi('ju qu xu yu đều là ü', 'ju qu xu yu all contain ü'), body: bi(
        'Sau j, q, x, y, chữ u luôn đọc là ü nhưng bỏ hai chấm: jù, qù, xū, yú. Chỉ sau n và l mới viết đủ hai chấm: nǚ, lǜ.',
        'After j, q, x and y the letter u is always ü without its dots. The dots are kept only after n and l.') },
      { kind: 'sounds', heading: bi('Nghe ü không có hai chấm', 'Hear ü without dots'), sounds: [
        s('去', 'qù', 'đi', 'to go'), s('句', 'jù', 'câu', 'sentence'), s('需', 'xū', 'cần', 'to need'), s('鱼', 'yú', 'cá', 'fish'), s('学', 'xué', 'học', 'to study'), s('远', 'yuǎn', 'xa', 'far')] },
      { kind: 'text', heading: bi('Vần viết gọn', 'Shortened finals'), body: bi(
        'iu thật ra là iou, ui là uei, un là uen. Vì vậy liù có âm “ô” rất nhẹ ở giữa, guì gần “quây”, chūn gần “chuân”.',
        'iu is really iou, ui is uei and un is uen, so a light vowel is heard in the middle.') },
      { kind: 'text', heading: bi('ian và yan không đọc là “an”', 'ian and yan do not rhyme with “an”'), body: bi(
        'ian đọc gần “iên”: tiān gần “thiên”, qián gần “chiến” có bật hơi. Còn iang thì đọc đúng là “iang”.',
        'ian sounds like “yen”; iang keeps the open a.') },
      { kind: 'sounds', heading: bi('Nghe vần viết gọn và ian', 'Hear these finals'), sounds: [
        s('六', 'liù', 'số sáu', 'six'), s('对', 'duì', 'đúng', 'correct'), s('春', 'chūn', 'mùa xuân', 'spring'), s('天', 'tiān', 'trời; ngày', 'sky; day'), s('钱', 'qián', 'tiền', 'money'), s('想', 'xiǎng', 'muốn; nghĩ', 'to want; to think')] },
      { kind: 'text', heading: bi('Dấu cách âm', 'The apostrophe'), body: bi(
        'Dấu ’ tách hai âm tiết dễ dính nhau: 西安 Xī’ān là hai âm tiết, khác với 先 xiān là một.',
        'The apostrophe separates syllables: Xī’ān is two syllables, xiān is one.') },
    ],
    check: [
      { prompt: bi('Chữ u trong qù đọc là gì?', 'What is the u in qù?'), options: ['u', 'ü'], answer: 1, why: bi('Sau j q x y luôn là ü.', 'After j q x y it is always ü.'), audio: '去' },
      { prompt: bi('tiān đọc gần âm nào?', 'What does tiān sound like?'), options: ['“thi-an”', '“thiên”'], answer: 1, why: bi('ian đọc gần “iên”.', 'ian sounds like “yen”.'), audio: '天' },
      { prompt: bi('Xī’ān có mấy âm tiết?', 'How many syllables in Xī’ān?'), options: ['1', '2'], answer: 1, why: bi('Dấu ’ cho biết có hai âm tiết.', 'The apostrophe shows two.') },
    ],
  },
  {
    id: 'f09', minutes: 15, drill: 'pairs',
    title: bi('Lỗi phát âm người Việt hay mắc', 'Common mistakes of Vietnamese speakers'),
    goal: bi('Tự nghe ra và sửa sáu lỗi quen thuộc.', 'Hear and fix six familiar mistakes.'),
    sections: [
      { kind: 'text', heading: bi('1. Thiếu hơi ở p, k, q, c, ch', '1. Weak aspiration'), body: bi(
        'Tiếng Việt chỉ có “th” là bật hơi rõ. Người Việt hay đọc p thành b, q thành j. Hãy thở mạnh ra ngay sau phụ âm.',
        'Vietnamese has little aspiration, so p becomes b and q becomes j. Push air out right after the consonant.') },
      { kind: 'pairs', heading: bi('Tập bật hơi', 'Practise aspiration'), pairs: [
        [s('包', 'bāo', 'túi; bao', 'bag'), s('抛', 'pāo', 'ném', 'to throw')],
        [s('干', 'gàn', 'làm', 'to do'), s('看', 'kàn', 'nhìn', 'to look')],
        [s('价', 'jià', 'giá', 'price'), s('恰', 'qià', 'vừa vặn', 'exactly')]] },
      { kind: 'text', heading: bi('2. Lẫn s với sh, x', '2. Mixing s, sh and x'), body: bi(
        'Nhiều vùng ở Việt Nam đọc s và x như nhau. Trong tiếng Hoa có ba âm khác nhau: s thẳng lưỡi, sh cong lưỡi, x môi cười.',
        'Many Vietnamese accents merge s and x. Mandarin has three separate sounds: flat s, curled sh and smiling x.') },
      { kind: 'pairs', heading: bi('Tập s, sh, x', 'Practise s, sh, x'), pairs: [
        [s('桑', 'sāng', 'cây dâu', 'mulberry'), s('商', 'shāng', 'thương mại', 'commerce')],
        [s('烧', 'shāo', 'đốt', 'to burn'), s('消', 'xiāo', 'tiêu tan', 'to vanish')]] },
      { kind: 'text', heading: bi('3. Đọc r thành “gi” hoặc “d”', '3. Saying r as Vietnamese gi or d'), body: bi(
        'r tiếng Hoa: đặt lưỡi như sh rồi rung dây thanh. Không rung đầu lưỡi, không đọc thành “dờ”.',
        'Place the tongue as for sh and add voice. Do not roll it.') },
      { kind: 'text', heading: bi('4. Đọc e thành “e” hoặc “ê”', '4. Saying e as Vietnamese e or ê'), body: bi(
        'e đứng một mình gần “ưa” đọc gọn: hē (uống), gē (anh). Chỉ trong ie, üe, ei nó mới gần “ê”.',
        'e alone is a back vowel, like “duh”. It is like “ê” only in ie, üe and ei.') },
      { kind: 'sounds', heading: bi('Nghe r và e', 'Hear r and e'), sounds: [
        s('人', 'rén', 'người', 'person'), s('日', 'rì', 'ngày', 'day'), s('热', 'rè', 'nóng', 'hot'), s('喝', 'hē', 'uống', 'to drink'), s('车', 'chē', 'xe', 'vehicle'), s('月', 'yuè', 'tháng', 'month')] },
      { kind: 'text', heading: bi('5. Đọc theo âm Hán Việt', '5. Using the Sino-Vietnamese reading'), body: bi(
        'Âm Hán Việt giúp nhớ nghĩa nhưng không giúp đọc. 学 là “học”, đọc xué; 国 là “quốc”, đọc guó. Tiếng Hoa phổ thông không có âm cuối -p, -t, -c, -m.',
        'Sino-Vietnamese helps with meaning, not sound. Mandarin has no final -p, -t, -k or -m.') },
      { kind: 'text', heading: bi('6. Thanh 4 yếu, thanh 1 thấp', '6. Weak fourth tone, low first tone'), body: bi(
        'Đây là lỗi làm người nghe hiểu nhầm nhiều nhất. Hãy vào phần “Đo thanh điệu” để xem đường giọng của mình.',
        'This causes most misunderstandings. Use the tone lab to see your own pitch line.') },
    ],
    check: [
      { prompt: bi('Âm nào KHÔNG có ở cuối âm tiết tiếng Hoa phổ thông?', 'Which ending does NOT exist in Mandarin?'), options: ['-n', '-ng', '-t'], answer: 2, why: bi('Chỉ có -n, -ng và r cong lưỡi.', 'Only -n, -ng and a curled r exist.') },
      { prompt: bi('hē (uống) đọc gần âm nào?', 'What is hē close to?'), options: ['“hê”', '“hưa” đọc gọn, cao và ngang'], answer: 1, why: bi('e đứng một mình không đọc là “ê”.', 'A lone e is not “ê”.'), audio: '喝' },
    ],
    say: [s('八', 'bā', 'số tám', 'eight'), s('人', 'rén', 'người', 'person'), s('五', 'wǔ', 'số năm', 'five'), s('四', 'sì', 'số bốn', 'four'), s('喝', 'hē', 'uống', 'to drink'), s('钱', 'qián', 'tiền', 'money'), s('买', 'mǎi', 'mua', 'to buy'), s('卖', 'mài', 'bán', 'to sell')],
  },
  {
    id: 'f10', minutes: 10,
    title: bi('Cấu tạo chữ Hán', 'How characters are built'),
    goal: bi('Nhìn một chữ và tách được các phần của nó.', 'Look at a character and see its parts.'),
    sections: [
      { kind: 'text', heading: bi('Bốn kiểu chữ', 'Four kinds of characters'), body: bi(
        'Chữ tượng hình vẽ lại sự vật: 山 núi, 口 miệng. Chữ chỉ sự chỉ ý trừu tượng: 上 trên, 下 dưới. Chữ hội ý ghép nghĩa: 休 người tựa cây là nghỉ. Chữ hình thanh ghép một phần nghĩa và một phần âm: 妈 gồm 女 (nữ) và 马 (mǎ). Khoảng tám phần mười số chữ thuộc kiểu cuối.',
        'Pictures (山, 口), pointers (上, 下), combined meanings (休) and meaning-plus-sound characters (妈 = 女 + 马). Most characters are of the last kind.') },
      { kind: 'characters', heading: bi('Tám chữ đầu tiên', 'Your first eight characters'), characters: [
        c('人', 'rén', 'người', 'person', 'Hai chân một người đang bước.', 'A person walking.'),
        c('口', 'kǒu', 'miệng', 'mouth', 'Cái miệng mở.', 'An open mouth.'),
        c('山', 'shān', 'núi', 'mountain', 'Ba đỉnh núi.', 'Three peaks.'),
        c('水', 'shuǐ', 'nước', 'water', 'Dòng nước chảy ở giữa.', 'A stream in the middle.'),
        c('日', 'rì', 'mặt trời; ngày', 'sun; day', 'Mặt trời có vệt ở giữa.', 'The sun.'),
        c('月', 'yuè', 'mặt trăng; tháng', 'moon; month', 'Trăng khuyết.', 'A crescent moon.'),
        c('木', 'mù', 'cây; gỗ', 'tree; wood', 'Thân cây, cành và rễ.', 'Trunk, branches and roots.'),
        c('工', 'gōng', 'việc; công', 'work', 'Cái thước của người thợ. Có trong 工作, 工厂.', 'A craftsman’s square. Seen in 工作 and 工厂.')] },
      { kind: 'text', heading: bi('Cách xếp các phần', 'Layouts'), body: bi(
        'Trái và phải: 好, 你. Trên và dưới: 是, 爸. Bao ngoài: 国, 问. Biết cách xếp giúp viết cân và tra chữ nhanh.',
        'Left-right (好, 你), top-bottom (是, 爸) and enclosing (国, 问).') },
    ],
    check: [
      { prompt: bi('Trong 妈 (mā), phần nào gợi âm đọc?', 'In 妈 (mā), which part gives the sound?'), options: ['女', '马'], answer: 1, why: bi('马 đọc mǎ, gợi âm ma. 女 cho biết nghĩa liên quan đến nữ.', '马 is mǎ; 女 gives the meaning.') },
      { prompt: bi('Chữ nào nghĩa là núi?', 'Which character means mountain?'), options: ['水', '山', '木'], answer: 1, why: bi('山 vẽ ba đỉnh núi.', '山 draws three peaks.') },
    ],
  },
  {
    id: 'f11', minutes: 10,
    title: bi('Làm quen bộ thủ', 'Radicals'),
    goal: bi('Nhận ra 12 bộ hay gặp trong từ công việc.', 'Recognise 12 radicals common in work vocabulary.'),
    sections: [
      { kind: 'text', heading: bi('Bộ thủ là manh mối về nghĩa', 'Radicals are clues to meaning'), body: bi(
        'Thấy 讠 thì nghĩ đến lời nói: 说 nói, 谢 cảm ơn, 认识 quen biết. Thấy 钅 thì nghĩ đến kim loại: 钱 tiền, 铁 sắt, 钢 thép.',
        'See 讠 and think of speech; see 钅 and think of metal.') },
      { kind: 'characters', heading: bi('Mười hai bộ nên nhớ', 'Twelve to remember'), characters: [
        c('你', 'nǐ', 'bạn — bộ 亻 (người)', 'you — 亻 person', '亻 là 人 đứng bên trái.', '亻 is 人 on the left side.'),
        c('说', 'shuō', 'nói — bộ 讠 (lời nói)', 'to speak — 讠 speech', 'Có trong 请, 谢, 认.', 'Also in 请, 谢, 认.'),
        c('河', 'hé', 'sông — bộ 氵 (nước)', 'river — 氵 water', 'Ba giọt nước.', 'Three drops of water.'),
        c('打', 'dǎ', 'đánh; gọi (điện) — bộ 扌 (tay)', 'to hit; to call — 扌 hand', 'Hành động dùng tay.', 'Actions done by hand.'),
        c('妈', 'mā', 'mẹ — bộ 女 (nữ)', 'mother — 女 woman', 'Có trong 她, 姐, 妹.', 'Also in 她, 姐, 妹.'),
        c('吃', 'chī', 'ăn — bộ 口 (miệng)', 'to eat — 口 mouth', 'Có trong 喝, 叫, 吗.', 'Also in 喝, 叫, 吗.'),
        c('铁', 'tiě', 'sắt — bộ 钅 (kim loại)', 'iron — 钅 metal', 'Rất hay gặp trong ngành sản xuất.', 'Very common in manufacturing.'),
        c('机', 'jī', 'máy — bộ 木 (gỗ)', 'machine — 木 wood', 'Máy móc ngày xưa làm bằng gỗ.', 'Early machines were wooden.'),
        c('烤', 'kǎo', 'nướng; sấy — bộ 火 (lửa)', 'to bake — 火 fire', 'Có trong 烤炉 lò sấy.', 'Seen in 烤炉, oven.'),
        c('忙', 'máng', 'bận — bộ 忄 (tim)', 'busy — 忄 heart', 'Cảm xúc và tâm trạng.', 'Feelings and states of mind.'),
        c('这', 'zhè', 'này — bộ 辶 (đi)', 'this — 辶 walk', 'Có trong 进, 送, 运.', 'Also in 进, 送, 运.'),
        c('厂', 'chǎng', 'xưởng', 'factory', 'Mái che nhà xưởng.', 'The roof of a workshop.')] },
    ],
    check: [
      { prompt: bi('Chữ có 钅 thường liên quan đến gì?', 'What does 钅 usually point to?'), options: ['Nước', 'Kim loại', 'Lời nói'], answer: 1, why: bi('铁 sắt, 钢 thép, 钱 tiền.', '铁 iron, 钢 steel, 钱 money.') },
      { prompt: bi('Chữ nào liên quan đến lời nói?', 'Which one is about speech?'), options: ['说', '河', '铁'], answer: 0, why: bi('说 có bộ 讠.', '说 has 讠.') },
    ],
  },
  {
    id: 'f12', minutes: 12,
    title: bi('Thứ tự nét', 'Stroke order'),
    goal: bi('Biết tám nét cơ bản, sáu quy tắc và tập viết bằng ngón tay.', 'Know the basic strokes and rules, and write with a finger.'),
    sections: [
      { kind: 'text', heading: bi('Các nét cơ bản', 'Basic strokes'), body: bi(
        'Ngang 一, sổ 丨, phẩy 丿, mác ㇏, chấm 丶, hất ㇀, gập ㇕, móc 亅. Mỗi nét viết một lần, không nhấc tay giữa chừng.',
        'Horizontal, vertical, left-falling, right-falling, dot, rising, turning and hook. Each is written without lifting.') },
      { kind: 'text', heading: bi('Sáu quy tắc', 'Six rules'), body: bi(
        '1. Trên trước, dưới sau: 三. 2. Trái trước, phải sau: 你. 3. Ngang trước, sổ sau: 十. 4. Phẩy trước, mác sau: 人. 5. Giữa trước, hai bên sau: 水. 6. Viết khung, viết ruột, đóng đáy cuối cùng: 国.',
        '1. Top before bottom. 2. Left before right. 3. Horizontal before vertical. 4. Left-falling before right-falling. 5. Middle before sides. 6. Frame, contents, then close the bottom.') },
      { kind: 'characters', heading: bi('Bấm vào chữ để xem nét và tập viết', 'Tap a character to watch and write it'), characters: [
        c('一', 'yī', 'một', 'one', '1 nét.', '1 stroke.'),
        c('十', 'shí', 'mười', 'ten', 'Ngang trước, sổ sau.', 'Horizontal first.'),
        c('人', 'rén', 'người', 'person', 'Phẩy trước, mác sau.', 'Left-falling first.'),
        c('三', 'sān', 'ba', 'three', 'Từ trên xuống.', 'Top to bottom.'),
        c('口', 'kǒu', 'miệng', 'mouth', 'Đóng đáy sau cùng.', 'Close the bottom last.'),
        c('中', 'zhōng', 'giữa; Trung', 'middle', 'Nét sổ viết cuối.', 'The long vertical comes last.'),
        c('水', 'shuǐ', 'nước', 'water', 'Nét giữa viết trước.', 'Middle stroke first.'),
        c('国', 'guó', 'nước, quốc gia', 'country', 'Khung, ruột, đóng đáy.', 'Frame, contents, close.')] },
    ],
    check: [
      { prompt: bi('Viết 十, nét nào trước?', 'Which stroke of 十 comes first?'), options: ['Nét ngang', 'Nét sổ'], answer: 0, why: bi('Ngang trước, sổ sau.', 'Horizontal before vertical.') },
      { prompt: bi('Viết 国, nét đáy của khung viết khi nào?', 'When is the bottom of the frame in 国 written?'), options: ['Đầu tiên', 'Sau cùng'], answer: 1, why: bi('Vào nhà rồi mới đóng cửa.', 'Go in first, then close the door.') },
    ],
  },
  {
    id: 'f13', minutes: 10,
    title: bi('Từ vựng cơ bản', 'Basic vocabulary'),
    goal: bi('Nói được lời chào, xin lỗi, nhờ nói lại.', 'Greet, apologise and ask someone to repeat.'),
    sections: [
      { kind: 'phrases', heading: bi('Câu cứu nguy khi nói chuyện với người Trung Quốc', 'Survival phrases'), note: bi('Học thuộc ba câu cuối trước. Chúng giúp bạn giữ được cuộc nói chuyện.', 'Learn the last three first. They keep a conversation alive.'), phrases: [
        phrase('你好/nǐ_hǎo ！', 'Xin chào!', 'Hello!'),
        phrase('谢谢/xièxie 。', 'Cảm ơn.', 'Thank you.'),
        phrase('对不起/duìbuqǐ 。', 'Xin lỗi.', 'Sorry.'),
        phrase('没关系/méi_guānxi 。', 'Không sao.', 'It is all right.'),
        phrase('再见/zàijiàn 。', 'Tạm biệt.', 'Goodbye.'),
        phrase('我/wǒ 听/tīng 不/bu 懂/dǒng 。', 'Tôi nghe không hiểu.', 'I do not understand.'),
        phrase('请/qǐng 再/zài 说/shuō 一/yí 遍/biàn 。', 'Xin nói lại một lần nữa.', 'Please say it again.'),
        phrase('请/qǐng 说/shuō 慢/màn 一点儿/yìdiǎnr 。', 'Xin nói chậm một chút.', 'Please speak a little more slowly.')] },
    ],
    check: [
      { prompt: bi('Bạn không nghe kịp và muốn họ nói lại. Bạn nói gì?', 'You missed it and want it repeated. What do you say?'), options: ['请再说一遍。', '再见。', '没关系。'], answer: 0, why: bi('再说一遍 là nói lại một lần nữa.', '再说一遍 means say it once more.') },
      { prompt: bi('听不懂 nghĩa là gì?', 'What does 听不懂 mean?'), options: ['Nghe không hiểu', 'Không muốn nghe', 'Nói chậm lại'], answer: 0, why: bi('听 nghe, 不懂 không hiểu.', '听 listen, 不懂 not understand.'), audio: '我听不懂' },
    ],
  },
  {
    id: 'f14', minutes: 10,
    title: bi('Ghép câu cơ bản', 'Basic sentences'),
    goal: bi('Đặt được câu khẳng định, phủ định và câu hỏi.', 'Make a statement, a negative and a question.'),
    sections: [
      { kind: 'text', heading: bi('Trật tự giống tiếng Việt', 'Word order'), body: bi(
        'Chủ ngữ, động từ, tân ngữ: 我学中文. Phủ định thêm 不 trước động từ: 我不学中文. Hỏi thêm 吗 ở cuối: 你学中文吗？ Không đảo từ như tiếng Anh.',
        'Subject, verb, object. Put 不 before the verb for “not”, and 吗 at the end for a yes/no question. Unlike English, nothing is inverted.') },
      { kind: 'text', heading: bi('Khác tiếng Việt ở hai chỗ', 'Two differences from Vietnamese'), body: bi(
        'Phần bổ nghĩa đứng trước danh từ: “công ty của tôi” là 我的公司. Nơi chốn đứng trước động từ: “tôi làm việc ở nhà máy” là 我在工厂工作.',
        'Modifiers come before the noun (我的公司), and the place comes before the verb (我在工厂工作).') },
      { kind: 'phrases', heading: bi('Câu mẫu', 'Model sentences'), phrases: [
        phrase('我/wǒ 是/shì 越南人/Yuènánrén 。', 'Tôi là người Việt Nam.', 'I am Vietnamese.'),
        phrase('我/wǒ 不/bú 是/shì 中国人/Zhōngguórén 。', 'Tôi không phải người Trung Quốc.', 'I am not Chinese.'),
        phrase('你/nǐ 是/shì 经理/jīnglǐ 吗/ma ？', 'Anh/chị là quản lý phải không?', 'Are you the manager?'),
        phrase('这/zhè 是/shì 我/wǒ 的/de 公司/gōngsī 。', 'Đây là công ty của tôi.', 'This is my company.'),
        phrase('我/wǒ 在/zài 工厂/gōngchǎng 工作/gōngzuò 。', 'Tôi làm việc ở nhà máy.', 'I work at a factory.')] },
    ],
    check: [
      { prompt: bi('“Tôi làm việc ở nhà máy” là câu nào?', 'Which is “I work at a factory”?'), options: ['我工作在工厂。', '我在工厂工作。'], answer: 1, why: bi('Nơi chốn đứng trước động từ.', 'The place comes before the verb.') },
      { prompt: bi('Biến 你是经理 thành câu hỏi thế nào?', 'How do you turn 你是经理 into a question?'), options: ['是你经理？', '你是经理吗？'], answer: 1, why: bi('Chỉ cần thêm 吗 ở cuối câu.', 'Just add 吗 at the end.') },
      { prompt: bi('“Công ty của tôi” là gì?', 'How do you say “my company”?'), options: ['我的公司', '公司的我'], answer: 0, why: bi('Người sở hữu đứng trước 的.', 'The owner comes before 的.') },
    ],
  },
];
