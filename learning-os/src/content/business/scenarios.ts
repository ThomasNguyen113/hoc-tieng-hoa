import type { Bi, BusinessCategory, DialogueLine, Phrase } from '../../core/types';
import { bi, line, phrase } from './types';

export interface ScenarioTurn {
  partner: DialogueLine;
  /** What the learner has to say. */
  goal: Bi;
  /** Each group is one idea; any word of the group shows that the idea was expressed. */
  ideas: { label: Bi; any: string[] }[];
  model: Phrase;
}

export interface Scenario {
  id: string;
  course: BusinessCategory;
  title: Bi;
  role: Bi;
  setting: Bi;
  turns: ScenarioTurn[];
}

const idea = (vi: string, en: string, ...any: string[]) => ({ label: bi(vi, en), any });
const turn = (partner: DialogueLine, goal: Bi, ideas: ScenarioTurn['ideas'], model: Phrase): ScenarioTurn => ({ partner, goal, ideas, model });

const PARTNER = '王先生/Wáng_xiānsheng';
const MANAGER = '厂长/chǎngzhǎng';
const QUALITY = '李经理/Lǐ_jīnglǐ';
const SALES = '张小姐/Zhāng_xiǎojiě';
const CUSTOMER = '客户/kèhù';

export const SCENARIOS: Scenario[] = [
  {
    id: 'intro-company', course: 'communication', role: bi('Đối tác kinh doanh', 'Business partner'),
    title: bi('Giới thiệu công ty với đối tác', 'Introduce your company'),
    setting: bi('Bạn gặp ông Vương lần đầu tại hội chợ.', 'You meet Mr Wang for the first time at a trade fair.'),
    turns: [
      turn(line(PARTNER, '您好/nín_hǎo ！ 请问/qǐngwèn 您/nín 贵姓/guìxìng ？', 'Xin chào! Xin hỏi ông/bà họ gì?', 'Hello! May I have your surname?'), bi('Chào và nói họ của bạn.', 'Greet him and give your surname.'), [idea('lời chào', 'a greeting', '你好', '您好'), idea('họ của bạn', 'your surname', '姓', '我叫', '我是')], phrase('您好/nín_hǎo ， 我/wǒ 姓/xìng 阮/Ruǎn 。', 'Xin chào, tôi họ Nguyễn.', 'Hello, my surname is Nguyen.')),
      turn(line(PARTNER, '您/nín 是/shì 哪/nǎ 国/guó 人/rén ？', 'Ông/bà là người nước nào?', 'Where are you from?'), bi('Nói bạn là người Việt Nam.', 'Say you are Vietnamese.'), [idea('Việt Nam', 'Vietnam', '越南')], phrase('我/wǒ 是/shì 越南人/Yuènánrén 。', 'Tôi là người Việt Nam.', 'I am Vietnamese.')),
      turn(line(PARTNER, '你们/nǐmen 公司/gōngsī 做/zuò 什么/shénme ？', 'Công ty các anh/chị làm gì?', 'What does your company do?'), bi('Nói công ty bạn sản xuất đồ nội thất.', 'Say your company makes furniture.'), [idea('công ty', 'company', '公司', '我们'), idea('sản xuất / làm', 'make', '生产', '做'), idea('sản phẩm', 'the product', '家具', '产品')], phrase('我们/wǒmen 公司/gōngsī 生产/shēngchǎn 家具/jiājù 。', 'Công ty chúng tôi sản xuất đồ nội thất.', 'Our company makes furniture.')),
      turn(line(PARTNER, '很/hěn 好/hǎo ！ 这/zhè 是/shì 我/wǒ 的/de 名片/míngpiàn 。', 'Rất tốt! Đây là danh thiếp của tôi.', 'Very good! Here is my card.'), bi('Cảm ơn và nói muốn hợp tác.', 'Thank him and say you would like to cooperate.'), [idea('cảm ơn', 'thanks', '谢谢'), idea('hợp tác', 'cooperation', '合作')], phrase('谢谢/xièxie ！ 我们/wǒmen 想/xiǎng 跟/gēn 您/nín 合作/hézuò 。', 'Cảm ơn! Chúng tôi muốn hợp tác với ông.', 'Thank you! We would like to work with you.')),
    ],
  },
  {
    id: 'supplier-meeting', course: 'supplier', role: bi('Nhà cung cấp', 'Supplier'),
    title: bi('Họp với nhà cung cấp', 'Conduct a supplier meeting'),
    setting: bi('Bạn gặp một nhà cung cấp mới để tìm hiểu năng lực.', 'You meet a new supplier to learn what they can do.'),
    turns: [
      turn(line(SALES, '欢迎/huānyíng ！ 您/nín 想/xiǎng 了解/liǎojiě 什么/shénme ？', 'Hoan nghênh! Ông/bà muốn tìm hiểu gì?', 'Welcome! What would you like to know?'), bi('Hỏi họ có mấy chuyền sản xuất.', 'Ask how many production lines they have.'), [idea('mấy / bao nhiêu', 'how many', '几', '多少'), idea('chuyền sản xuất', 'production line', '生产线')], phrase('你们/nǐmen 有/yǒu 几/jǐ 条/tiáo 生产线/shēngchǎnxiàn ？', 'Các anh/chị có mấy chuyền sản xuất?', 'How many production lines do you have?')),
      turn(line(SALES, '我们/wǒmen 有/yǒu 五/wǔ 条/tiáo 生产线/shēngchǎnxiàn 。', 'Chúng tôi có năm chuyền.', 'We have five lines.'), bi('Hỏi họ có chứng chỉ chất lượng không.', 'Ask whether they have a quality certificate.'), [idea('chất lượng', 'quality', '质量'), idea('chứng chỉ', 'certificate', '证书')], phrase('你们/nǐmen 有/yǒu 质量/zhìliàng 证书/zhèngshū 吗/ma ？', 'Các anh/chị có chứng chỉ chất lượng không?', 'Do you have a quality certificate?')),
      turn(line(SALES, '有/yǒu 。 您/nín 要/yào 看/kàn 样品/yàngpǐn 吗/ma ？', 'Có. Ông/bà muốn xem hàng mẫu không?', 'Yes. Would you like to see samples?'), bi('Nói có, nhờ họ gửi mẫu.', 'Say yes and ask them to send a sample.'), [idea('hàng mẫu', 'sample', '样品'), idea('gửi / xem', 'send or see', '发', '看', '寄')], phrase('要/yào ， 请/qǐng 发/fā 样品/yàngpǐn 。', 'Có, xin gửi hàng mẫu.', 'Yes, please send a sample.')),
      turn(line(SALES, '好/hǎo 的/de ， 星期三/xīngqīsān 发/fā 。', 'Vâng, thứ Tư gửi.', 'All right, on Wednesday.'), bi('Cảm ơn và nói tuần sau đến đánh giá nhà máy.', 'Thank them and say you will audit the factory next week.'), [idea('cảm ơn', 'thanks', '谢谢'), idea('tuần sau', 'next week', '下周', '下个星期', '下星期'), idea('đánh giá / nhà máy', 'audit or factory', '审核', '工厂')], phrase('谢谢/xièxie 。 下/xià 周/zhōu 我们/wǒmen 去/qù 工厂/gōngchǎng 审核/shěnhé 。', 'Cảm ơn. Tuần sau chúng tôi đến nhà máy đánh giá.', 'Thank you. We will audit the factory next week.')),
    ],
  },
  {
    id: 'production-delay', course: 'manufacturing', role: bi('Quản đốc sản xuất', 'Production manager'),
    title: bi('Trao đổi về chậm sản xuất', 'Discuss production delays'),
    setting: bi('Đơn hàng của bạn chậm. Bạn gọi cho giám đốc xưởng.', 'Your order is late. You call the factory head.'),
    turns: [
      turn(line(MANAGER, '喂/wéi ， 您好/nín_hǎo ！', 'A lô, xin chào!', 'Hello!'), bi('Chào và hỏi tiến độ sản xuất thế nào.', 'Greet and ask about production progress.'), [idea('tiến độ / sản xuất', 'progress or production', '进度', '生产'), idea('thế nào', 'how', '怎么样', '吗')], phrase('您好/nín_hǎo ！ 生产/shēngchǎn 进度/jìndù 怎么样/zěnmeyàng ？', 'Xin chào! Tiến độ sản xuất thế nào?', 'Hello! How is production going?')),
      turn(line(MANAGER, '不好意思/bù_hǎoyìsi ， 机器/jīqì 坏/huài 了/le 。', 'Xin lỗi, máy bị hỏng.', 'I am sorry, a machine broke down.'), bi('Hỏi sẽ chậm mấy ngày.', 'Ask how many days late it will be.'), [idea('mấy ngày', 'how many days', '几天', '多少天', '多久'), idea('chậm / trễ', 'late', '晚', '延期')], phrase('会/huì 晚/wǎn 几/jǐ 天/tiān ？', 'Sẽ chậm mấy ngày?', 'How many days late will it be?')),
      turn(line(MANAGER, '晚/wǎn 三/sān 天/tiān 。', 'Chậm ba ngày.', 'Three days.'), bi('Hỏi có thể tăng ca không.', 'Ask whether they can work overtime.'), [idea('có thể', 'can', '可以', '能'), idea('tăng ca', 'overtime', '加班')], phrase('可以/kěyǐ 加班/jiābān 吗/ma ？', 'Có thể tăng ca không?', 'Can you work overtime?')),
      turn(line(MANAGER, '可以/kěyǐ 。 我们/wǒmen 晚上/wǎnshang 加班/jiābān 。', 'Được. Buổi tối chúng tôi tăng ca.', 'Yes. We will work evenings.'), bi('Nhờ họ gửi kế hoạch mới hôm nay.', 'Ask them to send the new plan today.'), [idea('gửi', 'send', '发', '给'), idea('kế hoạch', 'plan', '计划'), idea('hôm nay', 'today', '今天')], phrase('请/qǐng 今天/jīntiān 发/fā 新/xīn 的/de 计划/jìhuà 。', 'Xin gửi kế hoạch mới trong hôm nay.', 'Please send the new plan today.')),
    ],
  },
  {
    id: 'quality-problem', course: 'quality', role: bi('Quản lý chất lượng', 'Quality manager'),
    title: bi('Xử lý vấn đề chất lượng', 'Review a quality problem'),
    setting: bi('Lô hàng vừa nhận bị lỗi bề mặt. Bạn gặp quản lý Lý.', 'The batch you received has surface defects. You meet Manager Li.'),
    turns: [
      turn(line(QUALITY, '您好/nín_hǎo ， 有/yǒu 什么/shénme 问题/wèntí 吗/ma ？', 'Xin chào, có vấn đề gì không?', 'Hello, is something wrong?'), bi('Nói lô sản phẩm này có vấn đề chất lượng.', 'Say this batch has a quality problem.'), [idea('sản phẩm / lô hàng', 'product or batch', '产品', '货'), idea('chất lượng', 'quality', '质量'), idea('vấn đề', 'problem', '问题')], phrase('这/zhè 批/pī 产品/chǎnpǐn 有/yǒu 质量/zhìliàng 问题/wèntí 。', 'Lô sản phẩm này có vấn đề chất lượng.', 'This batch has a quality problem.')),
      turn(line(QUALITY, '哪里/nǎlǐ 不/bù 好/hǎo ？', 'Chỗ nào không tốt?', 'What is wrong with it?'), bi('Nói bề mặt có lỗi.', 'Say there are surface defects.'), [idea('bề mặt', 'surface', '表面'), idea('lỗi', 'defect', '缺陷', '问题', '不好')], phrase('表面/biǎomiàn 有/yǒu 缺陷/quēxiàn 。', 'Bề mặt có lỗi.', 'There are surface defects.')),
      turn(line(QUALITY, '有/yǒu 多少/duōshao 件/jiàn ？', 'Có bao nhiêu chiếc?', 'How many pieces?'), bi('Nói có 20 chiếc.', 'Say 20 pieces.'), [idea('số lượng 20', 'the number 20', '二十', '20'), idea('lượng từ', 'the measure word', '件', '个')], phrase('有/yǒu 二十/èrshí 件/jiàn 。', 'Có 20 chiếc.', 'There are 20 pieces.')),
      turn(line(QUALITY, '对不起/duìbuqǐ ， 我们/wǒmen 马上/mǎshàng 检查/jiǎnchá 。', 'Xin lỗi, chúng tôi kiểm tra ngay.', 'Sorry, we will check at once.'), bi('Yêu cầu tìm nguyên nhân và gửi báo cáo.', 'Ask them to find the cause and send a report.'), [idea('nguyên nhân', 'cause', '原因'), idea('báo cáo', 'report', '报告')], phrase('请/qǐng 找到/zhǎodào 原因/yuányīn ， 发/fā 报告/bàogào 给/gěi 我/wǒ 。', 'Xin tìm ra nguyên nhân và gửi báo cáo cho tôi.', 'Please find the cause and send me a report.')),
    ],
  },
  {
    id: 'price-negotiation', course: 'trade', role: bi('Người đàm phán giá', 'Commercial negotiator'),
    title: bi('Đàm phán giá', 'Negotiate product pricing'),
    setting: bi('Bạn muốn mua 1.000 cái ghế với giá tốt hơn.', 'You want 1,000 chairs at a better price.'),
    turns: [
      turn(line(SALES, '这/zhè 把/bǎ 椅子/yǐzi 两百/liǎngbǎi 块/kuài 。', 'Cái ghế này 200 tệ.', 'This chair is 200 yuan.'), bi('Nói đắt quá và hỏi có thể rẻ hơn không.', 'Say it is too expensive and ask for a lower price.'), [idea('đắt', 'expensive', '贵', '高'), idea('rẻ hơn', 'cheaper', '便宜', '少')], phrase('太/tài 贵/guì 了/le ， 可以/kěyǐ 便宜/piányi 一点儿/yìdiǎnr 吗/ma ？', 'Đắt quá, có thể rẻ hơn một chút không?', 'Too expensive. Could it be a little cheaper?')),
      turn(line(SALES, '您/nín 要/yào 多少/duōshao 把/bǎ ？', 'Ông/bà cần bao nhiêu cái?', 'How many do you need?'), bi('Nói bạn cần 1.000 cái.', 'Say you need 1,000.'), [idea('1.000', '1,000', '一千', '1000')], phrase('我们/wǒmen 要/yào 一千/yìqiān 把/bǎ 。', 'Chúng tôi cần 1.000 cái.', 'We need 1,000.')),
      turn(line(SALES, '一千/yìqiān 把/bǎ ， 一百九/yìbǎi_jiǔ ， 可以/kěyǐ 吗/ma ？', '1.000 cái thì 190 tệ, được không?', 'For 1,000, 190 yuan. Is that all right?'), bi('Đề nghị giá 180.', 'Offer 180.'), [idea('180', '180', '一百八', '180')], phrase('一百八/yìbǎi_bā ， 可以/kěyǐ 吗/ma ？', '180 tệ, được không?', 'How about 180?')),
      turn(line(SALES, '好/hǎo ， 一百八/yìbǎi_bā 。', 'Được, 180.', 'All right, 180.'), bi('Đồng ý và hỏi giá có gồm phí vận chuyển không.', 'Agree and ask whether freight is included.'), [idea('phí vận chuyển', 'freight', '运费'), idea('bao gồm', 'include', '包括', '包')], phrase('好/hǎo 的/de 。 价格/jiàgé 包括/bāokuò 运费/yùnfèi 吗/ma ？', 'Được. Giá có gồm phí vận chuyển không?', 'Good. Does the price include freight?')),
    ],
  },
  {
    id: 'product-spec', course: 'coating', role: bi('Kỹ sư nhà máy', 'Factory engineer'),
    title: bi('Trao đổi yêu cầu kỹ thuật', 'Discuss product specifications'),
    setting: bi('Bạn chốt màu và cách sơn với kỹ sư.', 'You agree colour and coating with the engineer.'),
    turns: [
      turn(line('工程师/gōngchéngshī', '您/nín 要/yào 什么/shénme 颜色/yánsè ？', 'Ông/bà cần màu gì?', 'What colour do you need?'), bi('Nói bạn cần màu đen.', 'Say you need black.'), [idea('màu đen', 'black', '黑')], phrase('我们/wǒmen 要/yào 黑色/hēisè 。', 'Chúng tôi cần màu đen.', 'We need black.')),
      turn(line('工程师/gōngchéngshī', '用/yòng 喷漆/pēnqī 还是/háishi 粉末喷涂/fěnmò_pēntú ？', 'Dùng sơn phun hay sơn tĩnh điện?', 'Spray paint or powder coating?'), bi('Chọn sơn tĩnh điện.', 'Choose powder coating.'), [idea('sơn tĩnh điện', 'powder coating', '粉末')], phrase('请/qǐng 用/yòng 粉末喷涂/fěnmò_pēntú 。', 'Xin dùng sơn tĩnh điện.', 'Please use powder coating.')),
      turn(line('工程师/gōngchéngshī', '有/yǒu 别的/biéde 要求/yāoqiú 吗/ma ？', 'Có yêu cầu nào khác không?', 'Any other requirements?'), bi('Yêu cầu kiểm tra độ dày lớp phủ.', 'Ask them to check the coating thickness.'), [idea('kiểm tra / đo', 'check or measure', '检查', '测'), idea('độ dày', 'thickness', '厚度')], phrase('请/qǐng 检查/jiǎnchá 涂层/túcéng 厚度/hòudù 。', 'Xin kiểm tra độ dày lớp phủ.', 'Please check the coating thickness.')),
      turn(line('工程师/gōngchéngshī', '没/méi 问题/wèntí 。', 'Không vấn đề.', 'No problem.'), bi('Nhờ gửi hàng mẫu trước.', 'Ask for a sample first.'), [idea('hàng mẫu', 'sample', '样品'), idea('gửi / làm trước', 'send or make first', '先', '发')], phrase('请/qǐng 先/xiān 发/fā 样品/yàngpǐn 给/gěi 我们/wǒmen 。', 'Xin gửi hàng mẫu cho chúng tôi trước.', 'Please send us a sample first.')),
    ],
  },
  {
    id: 'delivery-follow-up', course: 'trade', role: bi('Nhà cung cấp', 'Supplier'),
    title: bi('Theo dõi lịch giao hàng', 'Follow up on delivery'),
    setting: bi('Sắp đến ngày giao, bạn gọi để chắc chắn.', 'Delivery is close and you call to make sure.'),
    turns: [
      turn(line(SALES, '喂/wéi ， 您好/nín_hǎo ！', 'A lô, xin chào!', 'Hello!'), bi('Hỏi hàng khi nào gửi đi.', 'Ask when the goods will ship.'), [idea('khi nào', 'when', '什么时候', '几号'), idea('gửi / giao hàng', 'ship or deliver', '发货', '交货')], phrase('您好/nín_hǎo ！ 什么/shénme 时候/shíhou 发货/fāhuò ？', 'Xin chào! Khi nào gửi hàng?', 'Hello! When will the goods ship?')),
      turn(line(SALES, '星期一/xīngqīyī 发货/fāhuò 。', 'Thứ Hai gửi hàng.', 'On Monday.'), bi('Hỏi số lượng bao nhiêu.', 'Ask the quantity.'), [idea('số lượng', 'quantity', '数量', '多少')], phrase('数量/shùliàng 是/shì 多少/duōshao ？', 'Số lượng là bao nhiêu?', 'What is the quantity?')),
      turn(line(SALES, '八百/bābǎi 件/jiàn 。', '800 chiếc.', '800 pieces.'), bi('Hỏi đã kiểm tra chất lượng chưa.', 'Ask whether quality has been checked.'), [idea('chất lượng', 'quality', '质量'), idea('kiểm tra', 'inspect', '检查')], phrase('质量/zhìliàng 检查/jiǎnchá 了/le 吗/ma ？', 'Đã kiểm tra chất lượng chưa?', 'Has the quality been checked?')),
      turn(line(SALES, '检查/jiǎnchá 了/le ， 都/dōu 合格/hégé 。', 'Kiểm rồi, đều đạt.', 'Yes, all passed.'), bi('Nhắc giao đúng hạn và cảm ơn.', 'Ask for on-time delivery and thank her.'), [idea('đúng hạn', 'on time', '准时'), idea('cảm ơn', 'thanks', '谢谢')], phrase('请/qǐng 准时/zhǔnshí 发货/fāhuò ， 谢谢/xièxie ！', 'Xin gửi hàng đúng hạn, cảm ơn!', 'Please ship on time. Thank you!')),
    ],
  },
  {
    id: 'factory-audit', course: 'supplier', role: bi('Giám đốc nhà máy', 'Factory manager'),
    title: bi('Đánh giá nhà máy', 'Conduct a factory audit'),
    setting: bi('Bạn đi một vòng nhà máy và đặt câu hỏi.', 'You walk around the factory and ask questions.'),
    turns: [
      turn(line(MANAGER, '欢迎/huānyíng 来/lái 我们/wǒmen 工厂/gōngchǎng ！', 'Hoan nghênh đến nhà máy chúng tôi!', 'Welcome to our factory!'), bi('Cảm ơn và nói muốn xem chuyền sản xuất.', 'Thank him and say you want to see the production line.'), [idea('cảm ơn', 'thanks', '谢谢'), idea('xem', 'see', '看'), idea('chuyền sản xuất', 'production line', '生产线')], phrase('谢谢/xièxie ！ 我/wǒ 想/xiǎng 看看/kànkan 生产线/shēngchǎnxiàn 。', 'Cảm ơn! Tôi muốn xem chuyền sản xuất.', 'Thank you! I would like to see the production line.')),
      turn(line(MANAGER, '这边/zhèbiān 请/qǐng 。', 'Mời đi lối này.', 'This way, please.'), bi('Hỏi có bao nhiêu công nhân.', 'Ask how many workers there are.'), [idea('bao nhiêu', 'how many', '多少', '几'), idea('công nhân', 'workers', '工人', '人')], phrase('你们/nǐmen 有/yǒu 多少/duōshao 工人/gōngrén ？', 'Các anh có bao nhiêu công nhân?', 'How many workers do you have?')),
      turn(line(MANAGER, '三百/sānbǎi 个/ge 。', '300 người.', '300.'), bi('Hỏi thiết bị này có mới không.', 'Ask whether this equipment is new.'), [idea('thiết bị / máy', 'equipment', '设备', '机器'), idea('mới', 'new', '新')], phrase('这/zhè 台/tái 设备/shèbèi 是/shì 新/xīn 的/de 吗/ma ？', 'Thiết bị này là mới à?', 'Is this equipment new?')),
      turn(line(MANAGER, '是/shì ， 去年/qùnián 买/mǎi 的/de 。', 'Vâng, mua năm ngoái.', 'Yes, bought last year.'), bi('Nói rất tốt, nhưng chỗ này cần cải tiến.', 'Say it is good, but this area needs improvement.'), [idea('tốt', 'good', '好'), idea('cần', 'need', '需要', '要'), idea('cải tiến', 'improve', '改进')], phrase('很/hěn 好/hǎo ， 但是/dànshì 这里/zhèlǐ 需要/xūyào 改进/gǎijìn 。', 'Rất tốt, nhưng chỗ này cần cải tiến.', 'Very good, but this area needs improvement.')),
    ],
  },
  {
    id: 'project-status', course: 'project', role: bi('Khách hàng', 'Customer'),
    title: bi('Báo cáo tình trạng dự án', 'Present a project status report'),
    setting: bi('Khách hàng muốn biết dự án đến đâu rồi.', 'The customer wants to know where the project stands.'),
    turns: [
      turn(line(CUSTOMER, '项目/xiàngmù 进度/jìndù 怎么样/zěnmeyàng ？', 'Tiến độ dự án thế nào?', 'How is the project going?'), bi('Báo đã hoàn thành 80%.', 'Report 80% complete.'), [idea('hoàn thành', 'complete', '完成'), idea('80%', '80%', '八十', '80')], phrase('我们/wǒmen 完成/wánchéng 了/le 百分之八十/bǎi_fēn_zhī_bāshí 。', 'Chúng tôi đã hoàn thành 80%.', 'We have completed 80%.')),
      turn(line(CUSTOMER, '有/yǒu 风险/fēngxiǎn 吗/ma ？', 'Có rủi ro không?', 'Are there risks?'), bi('Nói có một vấn đề: nguyên vật liệu đến muộn.', 'Say there is one problem: raw materials are late.'), [idea('nguyên vật liệu', 'raw materials', '原材料', '材料'), idea('muộn', 'late', '晚')], phrase('有/yǒu 一/yí 个/ge 问题/wèntí ， 原材料/yuáncáiliào 晚/wǎn 到/dào 。', 'Có một vấn đề, nguyên vật liệu đến muộn.', 'There is one problem: the raw materials are late.')),
      turn(line(CUSTOMER, '你们/nǐmen 怎么/zěnme 解决/jiějué ？', 'Các anh/chị giải quyết thế nào?', 'How will you solve it?'), bi('Nói cuối tuần sẽ tăng ca.', 'Say you will work overtime at the weekend.'), [idea('cuối tuần', 'weekend', '周末', '星期六', '星期天'), idea('tăng ca', 'overtime', '加班')], phrase('我们/wǒmen 周末/zhōumò 加班/jiābān 。', 'Cuối tuần chúng tôi tăng ca.', 'We will work overtime at the weekend.')),
      turn(line(CUSTOMER, '可以/kěyǐ 准时/zhǔnshí 完成/wánchéng 吗/ma ？', 'Có thể xong đúng hạn không?', 'Can you finish on time?'), bi('Trả lời có thể và hứa gửi báo cáo ngày mai.', 'Say yes and promise a report tomorrow.'), [idea('có thể', 'can', '可以', '能', '没问题'), idea('báo cáo', 'report', '报告'), idea('ngày mai', 'tomorrow', '明天')], phrase('可以/kěyǐ 。 我/wǒ 明天/míngtiān 发/fā 报告/bàogào 给/gěi 您/nín 。', 'Có thể. Ngày mai tôi gửi báo cáo cho ông/bà.', 'Yes. I will send you a report tomorrow.')),
    ],
  },
  {
    id: 'customer-complaint', course: 'quality', role: bi('Khách hàng', 'Customer'),
    title: bi('Giải quyết khiếu nại của khách', 'Resolve a customer complaint'),
    setting: bi('Khách không vui vì hàng sai màu. Lần này bạn là người xin lỗi.', 'The customer is unhappy about a wrong colour. This time you apologise.'),
    turns: [
      turn(line(CUSTOMER, '你们/nǐmen 的/de 产品/chǎnpǐn 颜色/yánsè 不/bú 对/duì ！', 'Màu sản phẩm của các anh/chị không đúng!', 'The colour of your product is wrong!'), bi('Xin lỗi và nhờ khách gửi ảnh.', 'Apologise and ask for photos.'), [idea('xin lỗi', 'apology', '对不起', '抱歉', '不好意思'), idea('ảnh', 'photo', '照片')], phrase('对不起/duìbuqǐ ！ 请/qǐng 发/fā 照片/zhàopiàn 给/gěi 我/wǒ 。', 'Xin lỗi! Xin gửi ảnh cho tôi.', 'I am sorry! Please send me photos.')),
      turn(line(CUSTOMER, '好/hǎo ， 我/wǒ 发/fā 了/le 。', 'Được, tôi gửi rồi.', 'All right, sent.'), bi('Nói bạn sẽ kiểm tra ngay.', 'Say you will check at once.'), [idea('kiểm tra / xem', 'check', '检查', '看'), idea('ngay', 'at once', '马上', '现在')], phrase('我/wǒ 马上/mǎshàng 检查/jiǎnchá 。', 'Tôi kiểm tra ngay.', 'I will check right away.')),
      turn(line(CUSTOMER, '你们/nǐmen 怎么/zěnme 解决/jiějué ？', 'Các anh/chị giải quyết thế nào?', 'How will you fix it?'), bi('Đề nghị làm lại sản phẩm mới.', 'Offer to make new products.'), [idea('làm / sản xuất', 'make', '做', '生产'), idea('mới', 'new', '新')], phrase('我们/wǒmen 给/gěi 您/nín 做/zuò 新/xīn 的/de 。', 'Chúng tôi làm cái mới cho ông/bà.', 'We will make new ones for you.')),
      turn(line(CUSTOMER, '什么/shénme 时候/shíhou 交货/jiāohuò ？', 'Khi nào giao hàng?', 'When will you deliver?'), bi('Hẹn thứ Sáu tuần sau và cảm ơn khách.', 'Promise next Friday and thank the customer.'), [idea('thứ Sáu', 'Friday', '星期五', '周五'), idea('cảm ơn', 'thanks', '谢谢')], phrase('下/xià 个/ge 星期五/xīngqīwǔ 交货/jiāohuò 。 谢谢/xièxie 您/nín ！', 'Thứ Sáu tuần sau giao hàng. Cảm ơn ông/bà!', 'We will deliver next Friday. Thank you!')),
    ],
  },
];
