import type { FoundationModule, Sound } from './foundation-types';
import type { Bi } from '../../core/types';

const s = (hanzi: string, pinyin: string, vi: string, en: string, tipVi?: string, tipEn?: string): Sound => ({
  hanzi, pinyin, vi, en, ...(tipVi ? { tip: { vi: tipVi, en: tipEn ?? '' } } : {}),
});
const bi = (vi: string, en: string): Bi => ({ vi, en });

export const SOUND_MODULES: FoundationModule[] = [
  {
    id: 'f01', minutes: 10,
    title: bi('Làm quen với tiếng Hoa phổ thông', 'Introduction to Mandarin'),
    goal: bi('Hiểu một âm tiết tiếng Hoa gồm những gì và học theo thứ tự nào.', 'Know what a Mandarin syllable is made of and in what order to learn.'),
    sections: [
      { kind: 'text', heading: bi('Bạn đã có sẵn ba lợi thế', 'You start with three advantages'), body: bi(
        'Tiếng Việt cũng là ngôn ngữ có thanh điệu, nên bạn đã quen nghe cao độ. Động từ tiếng Hoa không chia theo thì hay ngôi, trật tự câu cơ bản cũng là chủ ngữ, động từ, tân ngữ. Rất nhiều từ công việc là từ Hán Việt: 管理 quản lý, 质量 chất lượng, 工厂 công xưởng.',
        'Vietnamese also uses tones, so your ear already follows pitch. Mandarin verbs do not change for tense or person, and basic word order is subject, verb, object. Many work words are shared through Sino-Vietnamese.') },
      { kind: 'text', heading: bi('Một chữ, một âm tiết', 'One character, one syllable'), body: bi(
        'Mỗi chữ Hán đọc thành một âm tiết. Một âm tiết gồm phụ âm đầu, vần và thanh. Ví dụ 好 hǎo gồm h, ao và thanh 3. Pinyin là cách ghi âm bằng chữ La-tinh; chữ Hán mới là chữ viết thật.',
        'Each character is one syllable: an initial, a final and a tone. 好 hǎo is h + ao + third tone. Pinyin spells the sound; characters are the real writing.') },
      { kind: 'text', heading: bi('Học phát âm trước, nói nhanh sau', 'Pronunciation first, speed later'), body: bi(
        'Trong Level 0, bạn nghe nhiều, đọc chậm và đúng. Chỉ khi nghe phân biệt được bốn thanh và đọc được các âm khó thì HSK 1 mới mở. Sửa một thói quen sai sau này khó hơn nhiều so với tập đúng từ đầu.',
        'In Level 0 you listen a lot and speak slowly and accurately. HSK 1 opens once you can tell the four tones apart and produce the difficult sounds.') },
      { kind: 'sounds', heading: bi('Nghe thử những âm đầu tiên', 'Hear your first syllables'), sounds: [
        s('你', 'nǐ', 'bạn', 'you'), s('我', 'wǒ', 'tôi', 'I'), s('他', 'tā', 'anh ấy', 'he'), s('是', 'shì', 'là', 'to be'), s('人', 'rén', 'người', 'person')] },
    ],
    check: [
      { prompt: bi('Một âm tiết tiếng Hoa gồm những phần nào?', 'What is a Mandarin syllable made of?'), options: ['Phụ âm đầu, vần, thanh', 'Chỉ có vần', 'Chữ cái và dấu phẩy'], answer: 0, why: bi('Ví dụ hǎo = h + ao + thanh 3.', 'hǎo = h + ao + tone 3.') },
      { prompt: bi('Pinyin dùng để làm gì?', 'What is pinyin for?'), options: ['Thay hẳn chữ Hán', 'Ghi cách đọc của chữ Hán', 'Dịch nghĩa'], answer: 1, why: bi('Pinyin chỉ ghi âm. Người Trung Quốc viết bằng chữ Hán.', 'Pinyin only records sound.') },
      { prompt: bi('Động từ tiếng Hoa có chia theo thì không?', 'Do Mandarin verbs change with tense?'), options: ['Có', 'Không'], answer: 1, why: bi('Giống tiếng Việt, tiếng Hoa dùng thêm từ chỉ thời gian hoặc trợ từ.', 'Like Vietnamese, Mandarin adds time words or particles.') },
    ],
  },
  {
    id: 'f02', minutes: 12, drill: 'tones',
    title: bi('Bốn thanh', 'The four tones'),
    goal: bi('Nghe phân biệt và đọc được bốn thanh với âm ma, yi, ba.', 'Hear and produce the four tones.'),
    sections: [
      { kind: 'text', heading: bi('Đo giọng bằng thang 5 bậc', 'A five-step pitch scale'), body: bi(
        'Tưởng tượng giọng bạn có 5 bậc, 1 là thấp nhất và 5 là cao nhất. Thanh 1 giữ ở 5-5. Thanh 2 đi từ 3 lên 5. Thanh 3 xuống 2-1 rồi mới nhích lên 4. Thanh 4 rơi thẳng từ 5 xuống 1.',
        'Imagine five steps in your voice. Tone 1 stays at 5-5, tone 2 climbs 3-5, tone 3 dips 2-1-4, tone 4 drops 5-1.') },
      { kind: 'sounds', heading: bi('Âm ma với bốn thanh', 'ma in four tones'), sounds: [
        s('妈', 'mā', 'mẹ', 'mother', 'Cao và ngang như ngân một nốt. Cao hơn thanh ngang tiếng Việt.', 'High and level, like holding a note.'),
        s('麻', 'má', 'cây gai; tê', 'hemp; numb', 'Gần dấu sắc, bắt đầu ở giữa giọng rồi đi lên.', 'Rises from the middle, like “huh?”.'),
        s('马', 'mǎ', 'ngựa', 'horse', 'Xuống thật thấp. Gần dấu hỏi, đừng vội nhấc lên.', 'Go really low first.'),
        s('骂', 'mà', 'mắng', 'to scold', 'Rơi nhanh từ rất cao. Đây KHÔNG phải dấu huyền.', 'A sharp drop from the top.')] },
      { kind: 'sounds', heading: bi('Âm yi với bốn thanh', 'yi in four tones'), sounds: [
        s('衣', 'yī', 'áo', 'clothing'), s('移', 'yí', 'di chuyển', 'to move'), s('椅', 'yǐ', 'ghế', 'chair'), s('意', 'yì', 'ý', 'meaning')] },
      { kind: 'sounds', heading: bi('Âm ba với bốn thanh', 'ba in four tones'), sounds: [
        s('八', 'bā', 'số tám', 'eight'), s('拔', 'bá', 'nhổ', 'to pull out'), s('把', 'bǎ', 'cầm; lượng từ của ghế', 'to hold; measure word'), s('爸', 'bà', 'bố', 'father')] },
      { kind: 'text', heading: bi('Hai lỗi người Việt hay mắc', 'Two mistakes Vietnamese speakers make'), body: bi(
        'Lỗi 1: đọc thanh 4 như dấu huyền, nghe yếu và thấp. Hãy bắt đầu ở nốt cao như khi ra lệnh “Dừng!”. Lỗi 2: đọc thanh 1 ở giữa giọng như thanh ngang. Hãy đặt giọng cao hơn bình thường và giữ đều.',
        'Mistake 1: saying tone 4 like the soft Vietnamese huyền. Start high, like a command. Mistake 2: saying tone 1 at mid pitch. Place it higher and hold it.') },
    ],
    check: [
      { prompt: bi('Thanh 4 đi như thế nào?', 'How does tone 4 move?'), options: ['Từ cao rơi xuống thấp', 'Giữ ngang ở giữa', 'Đi lên'], answer: 0, why: bi('Thanh 4 là 5-1: bắt đầu ở nốt cao nhất.', 'Tone 4 is 5-1.') },
      { prompt: bi('Dấu nào là thanh 3?', 'Which mark is tone 3?'), options: ['ā', 'á', 'ǎ', 'à'], answer: 2, why: bi('Dấu ˇ vẽ đúng đường giọng: xuống rồi lên.', 'The mark draws the movement: down, then up.') },
    ],
    say: [s('妈', 'mā', 'mẹ', 'mother'), s('麻', 'má', 'cây gai', 'hemp'), s('马', 'mǎ', 'ngựa', 'horse'), s('骂', 'mà', 'mắng', 'to scold'), s('衣', 'yī', 'áo', 'clothing'), s('移', 'yí', 'di chuyển', 'to move'), s('椅', 'yǐ', 'ghế', 'chair'), s('意', 'yì', 'ý', 'meaning')],
  },
  {
    id: 'f03', minutes: 10, drill: 'sounds',
    title: bi('Hệ thống pinyin', 'The pinyin system'),
    goal: bi('Đọc được một âm tiết pinyin và biết đặt dấu thanh.', 'Read a pinyin syllable and place its tone mark.'),
    sections: [
      { kind: 'text', heading: bi('Đừng đọc pinyin như chữ quốc ngữ', 'Do not read pinyin as Vietnamese'), body: bi(
        'Pinyin dùng chữ La-tinh nhưng quy ước khác. b trong pinyin nghe như p không bật hơi của tiếng Việt; d nghe như t trong “ta”; x nghe gần “xi” với môi cười; q là ch bật hơi có môi cười.',
        'Pinyin letters follow their own rules: b is an unaspirated p, d an unaspirated t, x a smiling “sh”, q a smiling “ch” with a puff of air.') },
      { kind: 'text', heading: bi('Đặt dấu thanh ở đâu', 'Where the tone mark goes'), body: bi(
        'Có a hoặc e thì đặt trên a, e: hǎo, xiè. Có ou thì đặt trên o: dōu. Còn lại đặt trên nguyên âm cuối: guì, liú.',
        'On a or e if there is one (hǎo, xiè); on o in ou (dōu); otherwise on the last vowel (guì, liú).') },
      { kind: 'text', heading: bi('Khi âm tiết không có phụ âm đầu', 'Syllables without an initial'), body: bi(
        'i viết thành y hoặc yi, u viết thành w hoặc wu, ü viết thành yu. Vì vậy yi vẫn đọc là “i”, wu vẫn đọc là “u”.',
        'i is written y/yi, u is written w/wu, ü is written yu. So yi is still “ee” and wu is still “oo”.') },
      { kind: 'sounds', heading: bi('Đọc trọn âm tiết', 'Read whole syllables'), sounds: [
        s('好', 'hǎo', 'tốt', 'good'), s('谢', 'xiè', 'cảm ơn', 'to thank'), s('都', 'dōu', 'đều', 'all'), s('贵', 'guì', 'đắt; quý', 'expensive'), s('六', 'liù', 'số sáu', 'six'), s('五', 'wǔ', 'số năm', 'five'), s('鱼', 'yú', 'cá', 'fish'), s('一', 'yī', 'số một', 'one')] },
    ],
    check: [
      { prompt: bi('Cách viết nào đặt dấu đúng?', 'Which mark is placed correctly?'), options: ['haǒ', 'hǎo', 'ȟao'], answer: 1, why: bi('Có a thì dấu đặt trên a.', 'If there is an a, it takes the mark.') },
      { prompt: bi('Cách viết nào đặt dấu đúng?', 'Which mark is placed correctly?'), options: ['guì', 'gùi'], answer: 0, why: bi('ui đặt dấu trên nguyên âm cuối là i.', 'In ui the last vowel takes the mark.') },
      { prompt: bi('wu đọc như thế nào?', 'How is wu read?'), options: ['như “vu” tiếng Việt', 'như “u” tiếng Việt'], answer: 1, why: bi('w chỉ báo hiệu bắt đầu âm tiết, không đọc thành v.', 'The w only marks the start of the syllable.') },
    ],
  },
  {
    id: 'f04', minutes: 15, drill: 'pairs',
    title: bi('Phụ âm đầu', 'Initials'),
    goal: bi('Phân biệt âm bật hơi và không bật hơi; ba nhóm z c s, zh ch sh r, j q x.', 'Tell aspirated from unaspirated initials, and the three sibilant groups.'),
    sections: [
      { kind: 'text', heading: bi('Thử bằng tờ giấy', 'The paper test'), body: bi(
        'Đặt một tờ giấy mỏng trước miệng. Khi nói p, t, k, c, ch, q, tờ giấy phải rung mạnh. Khi nói b, d, g, z, zh, j, tờ giấy gần như đứng yên.',
        'Hold a thin sheet of paper before your mouth. It must jump for p, t, k, c, ch, q and stay almost still for b, d, g, z, zh, j.') },
      { kind: 'pairs', heading: bi('Không bật hơi và bật hơi', 'Unaspirated and aspirated'), pairs: [
        [s('爸', 'bà', 'bố', 'father'), s('怕', 'pà', 'sợ', 'to fear')],
        [s('大', 'dà', 'to', 'big'), s('踏', 'tà', 'giẫm', 'to step on')],
        [s('古', 'gǔ', 'cổ', 'ancient'), s('苦', 'kǔ', 'đắng', 'bitter')],
        [s('鸡', 'jī', 'gà', 'chicken'), s('七', 'qī', 'số bảy', 'seven')],
        [s('字', 'zì', 'chữ', 'character'), s('次', 'cì', 'lần', 'time, occurrence')],
        [s('住', 'zhù', 'ở', 'to live'), s('处', 'chù', 'nơi', 'place')]] },
      { kind: 'text', heading: bi('Ba vị trí của lưỡi', 'Three tongue positions'), body: bi(
        'z c s: đầu lưỡi chạm sau răng, hơi thẳng ra. zh ch sh r: cong đầu lưỡi lên vòm miệng, môi hơi tròn. j q x: đầu lưỡi hạ xuống sau răng dưới, mặt lưỡi nâng lên, môi cười.',
        'z c s: tongue tip behind the teeth. zh ch sh r: tip curled up to the palate. j q x: tip down behind the lower teeth, smiling lips.') },
      { kind: 'pairs', heading: bi('z c s và zh ch sh', 'z c s and zh ch sh'), pairs: [
        [s('四', 'sì', 'số bốn', 'four'), s('是', 'shì', 'là', 'to be')],
        [s('三', 'sān', 'số ba', 'three'), s('山', 'shān', 'núi', 'mountain')],
        [s('草', 'cǎo', 'cỏ', 'grass'), s('炒', 'chǎo', 'xào', 'to stir-fry')],
        [s('早', 'zǎo', 'sớm', 'early'), s('找', 'zhǎo', 'tìm', 'to look for')]] },
      { kind: 'pairs', heading: bi('x và sh, j và zh, q và ch', 'x and sh, j and zh, q and ch'), pairs: [
        [s('西', 'xī', 'tây', 'west'), s('师', 'shī', 'thầy', 'teacher, master')],
        [s('鸡', 'jī', 'gà', 'chicken'), s('知', 'zhī', 'biết', 'to know')],
        [s('七', 'qī', 'số bảy', 'seven'), s('吃', 'chī', 'ăn', 'to eat')]] },
      { kind: 'pairs', heading: bi('r và l', 'r and l'), pairs: [
        [s('热', 'rè', 'nóng', 'hot'), s('乐', 'lè', 'vui', 'happy')],
        [s('肉', 'ròu', 'thịt', 'meat'), s('漏', 'lòu', 'rò rỉ', 'to leak')]] },
    ],
    check: [
      { prompt: bi('Âm nào phải bật hơi mạnh?', 'Which one needs a strong puff of air?'), options: ['b', 'p', 'd', 'zh'], answer: 1, why: bi('p trong pinyin luôn bật hơi.', 'Pinyin p is always aspirated.') },
      { prompt: bi('Khi nói sh, đầu lưỡi ở đâu?', 'Where is the tongue tip for sh?'), options: ['Sau răng dưới', 'Cong lên vòm miệng', 'Giữa hai hàm răng'], answer: 1, why: bi('zh ch sh r đều cong lưỡi.', 'zh ch sh r all curl the tongue.') },
    ],
  },
  {
    id: 'f05', minutes: 15, drill: 'pairs',
    title: bi('Vần', 'Finals'),
    goal: bi('Phân biệt -n và -ng, u và ü, e và o.', 'Tell -n from -ng, u from ü, e from o.'),
    sections: [
      { kind: 'text', heading: bi('Sáu nguyên âm gốc', 'Six basic vowels'), body: bi(
        'a như “a”; o gần “ô” hơi mở; e gần “ưa” đọc gọn, miệng không tròn; i như “i”; u như “u”; ü là đặt lưỡi nói “i” nhưng môi tròn như “u”, gần “uy” đọc liền.',
        'a as in father; o as in “or”; e like the “u” in “duh”; i as “ee”; u as “oo”; ü is “ee” said with rounded lips.') },
      { kind: 'text', heading: bi('Chữ i có ba cách đọc', 'The letter i has three sounds'), body: bi(
        'Sau j q x và đa số phụ âm, i đọc là “i”. Sau z c s, i chỉ là âm kéo dài gần “ư”. Sau zh ch sh r, i cũng gần “ư” nhưng lưỡi vẫn cong. Vì vậy sì gần “sư”, không phải “si”.',
        'After most initials i is “ee”. After z c s it is a buzz, and after zh ch sh r a buzz with the tongue curled. So sì is not “see”.') },
      { kind: 'pairs', heading: bi('-n và -ng', '-n and -ng'), note: bi('Vần -ang trong pinyin gần “ang”; -an gần “an”. Vần -eng gần “âng”.', 'End -n with the tongue tip, -ng at the back.'), pairs: [
        [s('三', 'sān', 'số ba', 'three'), s('桑', 'sāng', 'cây dâu', 'mulberry')],
        [s('饭', 'fàn', 'cơm', 'meal'), s('放', 'fàng', 'đặt', 'to put')],
        [s('音', 'yīn', 'âm thanh', 'sound'), s('英', 'yīng', 'anh, Anh quốc', 'hero; Britain')],
        [s('盆', 'pén', 'chậu', 'basin'), s('朋', 'péng', 'bạn', 'friend')],
        [s('新', 'xīn', 'mới', 'new'), s('星', 'xīng', 'ngôi sao', 'star')]] },
      { kind: 'pairs', heading: bi('u và ü', 'u and ü'), pairs: [
        [s('路', 'lù', 'đường', 'road'), s('绿', 'lǜ', 'xanh lá', 'green')],
        [s('努', 'nǔ', 'cố gắng', 'to strive'), s('女', 'nǚ', 'nữ', 'female')],
        [s('五', 'wǔ', 'số năm', 'five'), s('雨', 'yǔ', 'mưa', 'rain')]] },
      { kind: 'pairs', heading: bi('Những cặp vần khác hay nhầm', 'Other finals often confused'), pairs: [
        [s('多', 'duō', 'nhiều', 'many'), s('都', 'dōu', 'đều', 'all')],
        [s('谢', 'xiè', 'cảm ơn', 'to thank'), s('下', 'xià', 'dưới', 'below')],
        [s('烟', 'yān', 'khói', 'smoke'), s('央', 'yāng', 'trung tâm', 'centre')]] },
    ],
    check: [
      { prompt: bi('sì đọc gần với âm nào?', 'What is sì close to?'), options: ['“si” tiếng Việt', '“sư” tiếng Việt, rơi từ cao'], answer: 1, why: bi('Sau z c s, chữ i không đọc là “i”.', 'After z c s, i is not “ee”.') },
      { prompt: bi('Muốn đọc ü, môi và lưỡi thế nào?', 'How do you make ü?'), options: ['Lưỡi như nói “i”, môi tròn', 'Lưỡi như nói “a”, môi cười', 'Như “u” bình thường'], answer: 0, why: bi('Nói “i” rồi từ từ tròn môi, giữ nguyên lưỡi.', 'Say “ee”, then round your lips without moving the tongue.') },
    ],
  },
  {
    id: 'f06', minutes: 8,
    title: bi('Thanh nhẹ', 'The neutral tone'),
    goal: bi('Đọc âm tiết sau ngắn và nhẹ.', 'Say the second syllable short and light.'),
    sections: [
      { kind: 'text', heading: bi('Ngắn, nhẹ, không có dấu', 'Short, light, no mark'), body: bi(
        'Thanh nhẹ không có đường giọng riêng. Độ cao của nó phụ thuộc âm tiết trước: sau thanh 3 thì hơi cao, sau thanh 4 thì thấp. Quan trọng nhất là đọc ngắn bằng nửa âm tiết thường.',
        'The neutral tone has no shape of its own: slightly high after tone 3, low after tone 4. Above all, keep it half as long.') },
      { kind: 'sounds', heading: bi('Nghe từ có thanh nhẹ', 'Words with a neutral tone'), sounds: [
        s('妈妈', 'māma', 'mẹ', 'mum'), s('爸爸', 'bàba', 'bố', 'dad'), s('谢谢', 'xièxie', 'cảm ơn', 'thank you'), s('我们', 'wǒmen', 'chúng tôi', 'we'), s('朋友', 'péngyou', 'bạn bè', 'friend'), s('认识', 'rènshi', 'quen biết', 'to know'), s('什么', 'shénme', 'cái gì', 'what'), s('东西', 'dōngxi', 'đồ vật', 'thing')] },
      { kind: 'pairs', heading: bi('Thanh nhẹ có thể đổi nghĩa', 'It can change the meaning'), pairs: [
        [s('东西', 'dōngxi', 'đồ vật', 'thing'), s('东西', 'dōngxī', 'đông và tây', 'east and west')]] },
    ],
    check: [
      { prompt: bi('Trong māma, âm tiết thứ hai đọc thế nào?', 'How is the second syllable of māma said?'), options: ['Dài và cao như âm đầu', 'Ngắn và nhẹ'], answer: 1, why: bi('Không có dấu nghĩa là thanh nhẹ.', 'No mark means neutral tone.') },
      { prompt: bi('Từ nào có thanh nhẹ?', 'Which word has a neutral tone?'), options: ['gōngchǎng', 'péngyou', 'zhìliàng'], answer: 1, why: bi('you trong péngyou không mang dấu.', 'you in péngyou carries no mark.') },
    ],
  },
];
