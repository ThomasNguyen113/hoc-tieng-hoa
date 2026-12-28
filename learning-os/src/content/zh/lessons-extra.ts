import { line, phrase } from '../../core/notation';
import type { ChineseLesson, Word } from '../../core/types';

const w = (id: string, term: string, vi: string, en: string, note = ''): Word => {
  const [text, reading] = term.split('/');
  return { id: `zh-${id}`, text: text!, reading: reading!.replace(/_/g, ' '), vi, en, ...(note ? { note } : {}) };
};
const o = (vi: string, en: string) => ({ vi, en });

/** Lessons 9–12, continuing the vocabulary of lessons 1–8. */
export const EXTRA_LESSONS: ChineseLesson[] = [
  {
    id: 'zh-09', title: 'Mấy giờ, ngày nào', titleEn: 'Time and dates',
    vocab: [
      w('xianzai', '现在/xiànzài', 'bây giờ', 'now', 'Hán Việt: hiện tại.'), w('dian', '点/diǎn', 'giờ (trên đồng hồ)', 'o’clock', 'Hán Việt: điểm.'),
      w('ban', '半/bàn', 'rưỡi, một nửa', 'half', 'Hán Việt: bán.'), w('jintian', '今天/jīntiān', 'hôm nay', 'today', 'Hán Việt: kim thiên.'),
      w('mingtian', '明天/míngtiān', 'ngày mai', 'tomorrow', 'Hán Việt: minh thiên.'), w('zuotian', '昨天/zuótiān', 'hôm qua', 'yesterday', 'Hán Việt: tạc thiên.'),
      w('xingqi', '星期/xīngqī', 'tuần; thứ', 'week; day of the week', 'Hán Việt: tinh kỳ. 星期一 là thứ Hai, vì đếm từ 1.'), w('yue', '月/yuè', 'tháng', 'month', 'Hán Việt: nguyệt.'),
      w('hao4', '号/hào', 'ngày (trong tháng); số', 'day of the month; number', 'Hán Việt: hiệu.'), w('shangwu', '上午/shàngwǔ', 'buổi sáng', 'morning', 'Hán Việt: thượng ngọ.'),
      w('xiawu', '下午/xiàwǔ', 'buổi chiều', 'afternoon', 'Hán Việt: hạ ngọ.')],
    grammar: [
      { title: 'Thời gian đứng trước động từ', explain: 'Từ chỉ thời gian đứng trước động từ, ngay sau hoặc ngay trước chủ ngữ: 我明天工作. Không đặt ở cuối câu như tiếng Anh.', explainEn: 'Time comes before the verb, not at the end as in English.', compareEn: 'English: I work tomorrow. Chinese: I tomorrow work.', examples: [
        phrase('我/wǒ 明天/míngtiān 工作/gōngzuò 。', 'Ngày mai tôi làm việc.', 'I work tomorrow.'), phrase('今天/jīntiān 我/wǒ 很/hěn 忙/máng 。', 'Hôm nay tôi rất bận.', 'I am busy today.')] },
      { title: 'Nói từ lớn đến nhỏ', explain: 'Tháng trước, ngày sau; buổi trước, giờ sau: 五月二号上午九点. Ngược với tiếng Việt.', explainEn: 'Go from large to small: month, day, part of day, hour.', examples: [
        phrase('五/wǔ 月/yuè 二/èr 号/hào', 'ngày 2 tháng 5', '2 May'), phrase('上午/shàngwǔ 九/jiǔ 点/diǎn 半/bàn', '9 giờ rưỡi sáng', '9:30 a.m.')] }],
    sentences: [
      phrase('现在/xiànzài 几/jǐ 点/diǎn ？', 'Bây giờ mấy giờ?', 'What time is it now?'), phrase('现在/xiànzài 八/bā 点/diǎn 半/bàn 。', 'Bây giờ 8 giờ rưỡi.', 'It is half past eight.'),
      phrase('今天/jīntiān 星期/xīngqī 几/jǐ ？', 'Hôm nay thứ mấy?', 'What day is it today?'), phrase('明天/míngtiān 是/shì 五/wǔ 月/yuè 三/sān 号/hào 。', 'Ngày mai là ngày 3 tháng 5.', 'Tomorrow is 3 May.'),
      phrase('我/wǒ 上午/shàngwǔ 工作/gōngzuò ， 下午/xiàwǔ 学/xué 中文/Zhōngwén 。', 'Buổi sáng tôi làm việc, buổi chiều học tiếng Hoa.', 'I work in the morning and study Chinese in the afternoon.')],
    dialogue: [
      line('小明/Xiǎomíng', '你/nǐ 明天/míngtiān 忙/máng 吗/ma ？', 'Ngày mai bạn bận không?', 'Are you busy tomorrow?'), line('安娜/Ānnà', '上午/shàngwǔ 很/hěn 忙/máng ， 下午/xiàwǔ 不/bù 忙/máng 。', 'Buổi sáng rất bận, buổi chiều không bận.', 'Busy in the morning, free in the afternoon.'),
      line('小明/Xiǎomíng', '下午/xiàwǔ 三/sān 点/diǎn 好/hǎo 吗/ma ？', '3 giờ chiều được không?', 'Is 3 p.m. good?'), line('安娜/Ānnà', '好/hǎo ， 明天/míngtiān 见/jiàn ！', 'Được, mai gặp!', 'Good, see you tomorrow!')],
    reading: { title: 'Lịch của Tiểu Minh', titleEn: 'Xiaoming’s day', lines: [
      phrase('今天/jīntiān 是/shì 星期/xīngqī 一/yī 。', 'Hôm nay là thứ Hai.', 'Today is Monday.'), phrase('小明/Xiǎomíng 上午/shàngwǔ 八/bā 点/diǎn 工作/gōngzuò 。', 'Tiểu Minh làm việc lúc 8 giờ sáng.', 'Xiaoming works at 8 a.m.'),
      phrase('下午/xiàwǔ 五/wǔ 点/diǎn 半/bàn 他/tā 学/xué 英文/Yīngwén 。', '5 giờ rưỡi chiều anh ấy học tiếng Anh.', 'At 5:30 p.m. he studies English.')],
      questions: [{ question: 'Hôm nay là thứ mấy?', questionEn: 'What day is it?', options: [o('Thứ Hai', 'Monday'), o('Thứ Ba', 'Tuesday'), o('Chủ nhật', 'Sunday')], answer: 0 }, { question: 'Anh ấy học tiếng Anh lúc mấy giờ?', questionEn: 'When does he study English?', options: [o('5 giờ', '5:00'), o('5 giờ rưỡi', '5:30'), o('8 giờ', '8:00')], answer: 1 }] },
    task: o('Nói lịch làm việc ngày mai của bạn: sáng làm gì, chiều làm gì.', 'Say what you do tomorrow morning and afternoon.'),
  },
  {
    id: 'zh-10', title: 'Gọi món và mời nhau ăn uống', titleEn: 'Eating and drinking',
    vocab: [
      w('xiang', '想/xiǎng', 'muốn; nghĩ', 'to want; to think', 'Hán Việt: tưởng.'), w('yao', '要/yào', 'muốn, cần; lấy', 'to want; to need', 'Hán Việt: yếu.'),
      w('mifan', '米饭/mǐfàn', 'cơm', 'cooked rice', 'Hán Việt: mễ phạn.'), w('miantiao', '面条/miàntiáo', 'mì sợi', 'noodles', 'Hán Việt: miến điều.'),
      w('niurou', '牛肉/niúròu', 'thịt bò', 'beef', 'Hán Việt: ngưu nhục.'), w('kafei', '咖啡/kāfēi', 'cà phê', 'coffee', 'Từ mượn âm.'),
      w('bei', '杯/bēi', 'cốc, ly (lượng từ)', 'cup (measure word)', 'Hán Việt: bôi.'), w('haochi', '好吃/hǎochī', 'ngon (món ăn)', 'tasty', '好 + 吃: dễ ăn, ngon.'),
      w('la', '辣/là', 'cay', 'spicy', 'Hán Việt: lạt.'), w('fuwuyuan', '服务员/fúwùyuán', 'nhân viên phục vụ', 'waiter', 'Hán Việt: phục vụ viên.')],
    grammar: [
      { title: 'Số + lượng từ + danh từ', explain: 'Giống tiếng Việt: 一杯咖啡 là “một ly cà phê”. Số 2 đi với lượng từ thì dùng 两: 两杯茶.', explainEn: 'Number + measure word + noun. Use 两, not 二, for two of something.', examples: [
        phrase('一/yì 杯/bēi 咖啡/kāfēi', 'một ly cà phê', 'a cup of coffee'), phrase('两/liǎng 杯/bēi 茶/chá', 'hai ly trà', 'two cups of tea')] },
      { title: '想 và 要', explain: '想 + động từ là muốn làm gì, nghe nhẹ nhàng. 要 + danh từ dùng khi gọi món, chốt mua.', explainEn: '想 + verb is a soft “would like to”; 要 + noun is used for ordering.', examples: [
        phrase('我/wǒ 想/xiǎng 喝/hē 茶/chá 。', 'Tôi muốn uống trà.', 'I would like to drink tea.'), phrase('我/wǒ 要/yào 米饭/mǐfàn 。', 'Tôi lấy cơm.', 'I will have rice.')] }],
    sentences: [
      phrase('你/nǐ 想/xiǎng 吃/chī 什么/shénme ？', 'Bạn muốn ăn gì?', 'What would you like to eat?'), phrase('我/wǒ 要/yào 牛肉/niúròu 面条/miàntiáo 。', 'Tôi lấy mì bò.', 'I will have beef noodles.'),
      phrase('这里/zhèlǐ 的/de 菜/cài 很/hěn 好吃/hǎochī 。', 'Món ăn ở đây rất ngon.', 'The food here is tasty.'), phrase('我/wǒ 不/bù 吃/chī 辣/là 的/de 。', 'Tôi không ăn cay.', 'I do not eat spicy food.'),
      phrase('服务员/fúwùyuán ， 我/wǒ 要/yào 两/liǎng 杯/bēi 咖啡/kāfēi 。', 'Em ơi, cho tôi hai ly cà phê.', 'Waiter, two coffees please.')],
    dialogue: [
      line('服务员/fúwùyuán', '您好/nín_hǎo ！ 您/nín 想/xiǎng 吃/chī 什么/shénme ？', 'Xin chào! Quý khách muốn ăn gì?', 'Hello! What would you like to eat?'), line('安娜/Ānnà', '我/wǒ 要/yào 牛肉/niúròu 和/hé 米饭/mǐfàn 。', 'Tôi lấy thịt bò và cơm.', 'I will have beef and rice.'),
      line('服务员/fúwùyuán', '要/yào 辣/là 的/de 吗/ma ？', 'Có ăn cay không ạ?', 'Would you like it spicy?'), line('安娜/Ānnà', '不/bú 要/yào 辣/là 的/de ， 谢谢/xièxie 。', 'Không cay, cảm ơn.', 'Not spicy, thank you.')],
    reading: { title: 'Bữa trưa', titleEn: 'Lunch', lines: [
      phrase('安娜/Ānnà 和/hé 小明/Xiǎomíng 在/zài 公司/gōngsī 吃/chī 饭/fàn 。', 'Anna và Tiểu Minh ăn cơm ở công ty.', 'Anna and Xiaoming eat at the company.'), phrase('安娜/Ānnà 吃/chī 面条/miàntiáo ， 小明/Xiǎomíng 吃/chī 米饭/mǐfàn 。', 'Anna ăn mì, Tiểu Minh ăn cơm.', 'Anna has noodles, Xiaoming has rice.'),
      phrase('他们/tāmen 都/dōu 喝/hē 茶/chá 。', 'Cả hai đều uống trà.', 'They both drink tea.')],
      questions: [{ question: 'Anna ăn gì?', questionEn: 'What does Anna eat?', options: [o('Cơm', 'Rice'), o('Mì', 'Noodles'), o('Thịt bò', 'Beef')], answer: 1 }, { question: 'Họ uống gì?', questionEn: 'What do they drink?', options: [o('Cà phê', 'Coffee'), o('Trà', 'Tea'), o('Nước', 'Water')], answer: 1 }] },
    task: o('Gọi một món ăn và một thức uống, nói thêm là không ăn cay.', 'Order a dish and a drink, and say you do not want it spicy.'),
  },
  {
    id: 'zh-11', title: 'Mua bán và hỏi giá', titleEn: 'Shopping and prices',
    vocab: [
      w('mai3', '买/mǎi', 'mua', 'to buy', 'Hán Việt: mãi. Thanh 3.'), w('mai4', '卖/mài', 'bán', 'to sell', 'Hán Việt: mại. Thanh 4: chỉ khác 买 ở thanh.'),
      w('qian', '钱/qián', 'tiền', 'money', 'Hán Việt: tiền.'), w('kuai', '块/kuài', 'tệ (khẩu ngữ)', 'yuan (spoken)', 'Hán Việt: khối.'),
      w('gui', '贵/guì', 'đắt', 'expensive', 'Hán Việt: quý.'), w('pianyi', '便宜/piányi', 'rẻ', 'cheap', 'Hán Việt: tiện nghi. Đọc pián, không đọc biàn.'),
      w('zhe', '这/zhè', 'này, đây', 'this', 'Hán Việt: giá.'), w('na4', '那/nà', 'kia, đó', 'that', 'Hán Việt: na.'),
      w('tai', '太/tài', 'quá', 'too', 'Hán Việt: thái. Hay đi với 了: 太贵了.'), w('bai', '百/bǎi', 'trăm', 'hundred', 'Hán Việt: bách.')],
    grammar: [
      { title: '太…了', explain: 'Kẹp tính từ vào giữa 太 và 了 để nói “… quá”: 太贵了 đắt quá, 太好了 tuyệt quá.', explainEn: '太 + adjective + 了 means “too …” or “so …!”.', examples: [
        phrase('太/tài 贵/guì 了/le ！', 'Đắt quá!', 'Too expensive!'), phrase('太/tài 好/hǎo 了/le ！', 'Tuyệt quá!', 'Great!')] },
      { title: '这个, 那个', explain: '这/那 + lượng từ + danh từ: 这个杯子. Trong tiếng Việt “này” đứng sau, tiếng Hoa đứng trước.', explainEn: '这/那 + measure word + noun.', examples: [
        phrase('这/zhè 个/ge 多少/duōshao 钱/qián ？', 'Cái này bao nhiêu tiền?', 'How much is this one?'), phrase('那/nà 个/ge 很/hěn 便宜/piányi 。', 'Cái kia rất rẻ.', 'That one is cheap.')] }],
    sentences: [
      phrase('这/zhè 个/ge 多少/duōshao 钱/qián ？', 'Cái này bao nhiêu tiền?', 'How much is this?'), phrase('一百/yìbǎi 二十/èrshí 块/kuài 。', '120 tệ.', '120 yuan.'),
      phrase('太/tài 贵/guì 了/le ， 便宜/piányi 一点儿/yìdiǎnr 好/hǎo 吗/ma ？', 'Đắt quá, rẻ hơn một chút được không?', 'Too expensive. A little cheaper?'), phrase('我/wǒ 想/xiǎng 买/mǎi 那/nà 个/ge 。', 'Tôi muốn mua cái kia.', 'I want to buy that one.'),
      phrase('我们/wǒmen 公司/gōngsī 卖/mài 茶/chá 。', 'Công ty chúng tôi bán trà.', 'Our company sells tea.')],
    dialogue: [
      line('安娜/Ānnà', '请问/qǐngwèn ， 这/zhè 个/ge 多少/duōshao 钱/qián ？', 'Xin hỏi, cái này bao nhiêu tiền?', 'Excuse me, how much is this?'), line('小红/Xiǎohóng', '九十/jiǔshí 块/kuài 。', '90 tệ.', '90 yuan.'),
      line('安娜/Ānnà', '太/tài 贵/guì 了/le ！ 那/nà 个/ge 呢/ne ？', 'Đắt quá! Còn cái kia?', 'Too expensive! And that one?'), line('小红/Xiǎohóng', '那/nà 个/ge 便宜/piányi ， 五十/wǔshí 块/kuài 。', 'Cái kia rẻ, 50 tệ.', 'That one is cheap, 50 yuan.'),
      line('安娜/Ānnà', '好/hǎo ， 我/wǒ 买/mǎi 那/nà 个/ge 。', 'Được, tôi mua cái kia.', 'Good, I will take that one.')],
    reading: { title: 'Ở cửa hàng', titleEn: 'At the shop', lines: [
      phrase('小明/Xiǎomíng 想/xiǎng 买/mǎi 茶/chá 。', 'Tiểu Minh muốn mua trà.', 'Xiaoming wants to buy tea.'), phrase('中国/Zhōngguó 茶/chá 一百/yìbǎi 块/kuài ， 越南/Yuènán 茶/chá 六十/liùshí 块/kuài 。', 'Trà Trung Quốc 100 tệ, trà Việt Nam 60 tệ.', 'Chinese tea is 100 yuan, Vietnamese tea 60.'),
      phrase('他/tā 买/mǎi 越南/Yuènán 茶/chá 。', 'Anh ấy mua trà Việt Nam.', 'He buys Vietnamese tea.')],
      questions: [{ question: 'Trà nào rẻ hơn?', questionEn: 'Which tea is cheaper?', options: [o('Trà Trung Quốc', 'Chinese tea'), o('Trà Việt Nam', 'Vietnamese tea')], answer: 1 }, { question: 'Anh ấy trả bao nhiêu?', questionEn: 'How much does he pay?', options: [o('60 tệ', '60 yuan'), o('100 tệ', '100 yuan'), o('160 tệ', '160 yuan')], answer: 0 }] },
    task: o('Hỏi giá một món đồ, nói đắt quá và xin bớt.', 'Ask a price, say it is too expensive and ask for a discount.'),
  },
  {
    id: 'zh-12', title: 'Ở đâu và đi thế nào', titleEn: 'Where it is and how to get there',
    vocab: [
      w('nar', '哪儿/nǎr', 'đâu, ở đâu', 'where', 'Miền Bắc nói 哪儿, sách vở cũng dùng 哪里.'), w('zher', '这儿/zhèr', 'ở đây', 'here'),
      w('nar4', '那儿/nàr', 'ở kia', 'there', 'Khác 哪儿 ở thanh: nàr thanh 4, nǎr thanh 3.'), w('qu', '去/qù', 'đi (đến)', 'to go', 'Hán Việt: khứ.'),
      w('lai', '来/lái', 'đến', 'to come', 'Hán Việt: lai.'), w('zuo4', '坐/zuò', 'ngồi; đi (xe, máy bay)', 'to sit; to take (transport)', 'Hán Việt: tọa.'),
      w('chuzuche', '出租车/chūzūchē', 'tắc-xi', 'taxi', 'Hán Việt: xuất tô xa.'), w('feiji', '飞机/fēijī', 'máy bay', 'plane', 'Hán Việt: phi cơ.'),
      w('jiudian', '酒店/jiǔdiàn', 'khách sạn', 'hotel', 'Hán Việt: tửu điếm.'), w('qianmian', '前面/qiánmiàn', 'phía trước', 'in front, ahead', 'Hán Việt: tiền diện.')],
    grammar: [
      { title: '在 + nơi chốn', explain: 'Chủ ngữ + 在 + nơi: 酒店在前面. 在 ở đây chính là động từ “ở”, không cần thêm 是.', explainEn: 'Subject + 在 + place. 在 is the verb; do not add 是.', examples: [
        phrase('酒店/jiǔdiàn 在/zài 哪儿/nǎr ？', 'Khách sạn ở đâu?', 'Where is the hotel?'), phrase('酒店/jiǔdiàn 在/zài 前面/qiánmiàn 。', 'Khách sạn ở phía trước.', 'The hotel is ahead.')] },
      { title: '坐 + phương tiện + 去 + nơi', explain: 'Nói phương tiện trước, đích đến sau: 坐出租车去公司.', explainEn: 'Transport first, then the destination.', examples: [
        phrase('我/wǒ 坐/zuò 出租车/chūzūchē 去/qù 公司/gōngsī 。', 'Tôi đi tắc-xi đến công ty.', 'I take a taxi to the company.'), phrase('他/tā 坐/zuò 飞机/fēijī 来/lái 越南/Yuènán 。', 'Anh ấy đi máy bay đến Việt Nam.', 'He comes to Vietnam by plane.')] }],
    sentences: [
      phrase('请问/qǐngwèn ， 酒店/jiǔdiàn 在/zài 哪儿/nǎr ？', 'Xin hỏi, khách sạn ở đâu?', 'Excuse me, where is the hotel?'), phrase('酒店/jiǔdiàn 在/zài 前面/qiánmiàn 。', 'Khách sạn ở phía trước.', 'The hotel is ahead.'),
      phrase('我/wǒ 明天/míngtiān 去/qù 中国/Zhōngguó 。', 'Ngày mai tôi đi Trung Quốc.', 'I am going to China tomorrow.'), phrase('我们/wǒmen 坐/zuò 出租车/chūzūchē 去/qù 工厂/gōngchǎng 。', 'Chúng ta đi tắc-xi đến nhà máy.', 'We take a taxi to the factory.'),
      phrase('你/nǐ 什么/shénme 时候/shíhou 来/lái 越南/Yuènán ？', 'Khi nào bạn đến Việt Nam?', 'When are you coming to Vietnam?')],
    dialogue: [
      line('安娜/Ānnà', '请问/qǐngwèn ， 工厂/gōngchǎng 在/zài 哪儿/nǎr ？', 'Xin hỏi, nhà máy ở đâu?', 'Excuse me, where is the factory?'), line('小明/Xiǎomíng', '在/zài 那儿/nàr ， 酒店/jiǔdiàn 前面/qiánmiàn 。', 'Ở kia, phía trước khách sạn.', 'Over there, in front of the hotel.'),
      line('安娜/Ānnà', '我/wǒ 坐/zuò 出租车/chūzūchē 去/qù 好/hǎo 吗/ma ？', 'Tôi đi tắc-xi được không?', 'Should I take a taxi?'), line('小明/Xiǎomíng', '好/hǎo ， 十/shí 块/kuài 钱/qián 。', 'Được, 10 tệ thôi.', 'Yes, it is 10 yuan.')],
    reading: { title: 'Chuyến công tác', titleEn: 'A business trip', lines: [
      phrase('王/Wáng 经理/jīnglǐ 明天/míngtiān 坐/zuò 飞机/fēijī 来/lái 越南/Yuènán 。', 'Ngày mai quản lý Vương đi máy bay đến Việt Nam.', 'Manager Wang flies to Vietnam tomorrow.'), phrase('他/tā 下午/xiàwǔ 去/qù 酒店/jiǔdiàn 。', 'Buổi chiều ông ấy đến khách sạn.', 'He goes to the hotel in the afternoon.'),
      phrase('星期/xīngqī 三/sān 我们/wǒmen 去/qù 工厂/gōngchǎng 。', 'Thứ Tư chúng tôi đến nhà máy.', 'On Wednesday we go to the factory.')],
      questions: [{ question: 'Ông Vương đến bằng gì?', questionEn: 'How does Mr Wang travel?', options: [o('Tắc-xi', 'Taxi'), o('Máy bay', 'Plane')], answer: 1 }, { question: 'Khi nào đến nhà máy?', questionEn: 'When do they go to the factory?', options: [o('Thứ Ba', 'Tuesday'), o('Thứ Tư', 'Wednesday'), o('Ngày mai', 'Tomorrow')], answer: 1 }] },
    task: o('Hỏi đường đến khách sạn và nói bạn đi bằng gì.', 'Ask the way to the hotel and say how you will get there.'),
  },
];
