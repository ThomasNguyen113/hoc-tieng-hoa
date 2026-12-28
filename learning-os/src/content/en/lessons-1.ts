import type { EnglishLesson } from './types';

/** Modules 1–6, two levels each. */
export const LESSONS_1: EnglishLesson[] = [
  { id: 'en-01a', module: 1, level: 'B1', focus: 'grammar', title: { vi: 'Đã xong hay đang làm: past simple và present perfect', en: 'Past simple and present perfect' },
    explain: { vi: 'Dùng past simple khi nói rõ thời điểm đã qua: We shipped it yesterday. Dùng present perfect khi việc liên quan tới hiện tại và không nói thời điểm: We have shipped it. Đừng dùng have shipped với yesterday.', en: 'Use the past simple with a finished time (yesterday, last week). Use the present perfect when the result matters now and no time is given.' },
    expressions: [
      { id: 'en-ship', en: 'We shipped it on Monday.', vi: 'Chúng tôi đã gửi hàng hôm thứ Hai.', example: 'We shipped the first container on Monday.', exampleVi: 'Chúng tôi đã gửi công-ten-nơ đầu tiên hôm thứ Hai.', zh: { text: '我们星期一发货了。', reading: 'Wǒmen xīngqīyī fāhuò le.' } },
      { id: 'en-have-finished', en: 'We have finished phase one.', vi: 'Chúng tôi đã xong giai đoạn một.', example: 'Good news: we have finished phase one.', exampleVi: 'Tin vui: chúng tôi đã xong giai đoạn một.' },
      { id: 'en-so-far', en: 'so far', vi: 'cho đến giờ', example: 'So far, we have had no problems.', exampleVi: 'Cho đến giờ chúng tôi chưa gặp vấn đề gì.' }],
    listening: { script: 'We started production two weeks ago. So far we have made six hundred chairs, and we have not had any quality problems.', question: 'How many chairs have they made?', options: ['Two hundred', 'Six hundred', 'Sixteen hundred'], answer: 1 },
    practice: [
      { question: 'I ___ the drawings yesterday.', options: ['sent', 'have sent'], answer: 0, why: { vi: 'Có yesterday nên dùng past simple.', en: 'Yesterday needs the past simple.' } },
      { question: 'We ___ the contract yet.', options: ['did not sign', 'have not signed'], answer: 1, why: { vi: 'Yet đi với present perfect.', en: 'Yet goes with the present perfect.' } },
      { question: '___ you ever visited China?', options: ['Did', 'Have'], answer: 1, why: { vi: 'Ever hỏi về trải nghiệm, dùng Have you ever…', en: 'Ever asks about experience.' } }],
    speak: ['We started production two weeks ago.', 'So far, we have had no problems.'],
    write: { task: { vi: 'Viết ba câu báo tiến độ: một việc đã xong tuần trước, một việc vừa xong, một việc chưa xong.', en: 'Write three progress sentences: done last week, just done, not done yet.' }, model: 'We finished the drawings last week. We have just received the samples. We have not tested them yet.', checklist: ['last week + past simple', 'have + past participle', 'yet'] } },
  { id: 'en-01b', module: 1, level: 'B2', focus: 'grammar', title: { vi: 'Câu điều kiện khi bàn phương án', en: 'Conditionals for discussing options' },
    explain: { vi: 'If we order now, we will save 5% là khả năng thật. If we ordered more, we would get a discount là giả định. If we had checked, we would have found it là tiếc việc đã qua.', en: 'Real option: will. Imagined option: past + would. Regret about the past: had + would have.' },
    expressions: [
      { id: 'en-would-need', en: 'We would need…', vi: 'Chúng tôi sẽ cần…', example: 'We would need a written guarantee.', exampleVi: 'Chúng tôi sẽ cần cam kết bằng văn bản.' },
      { id: 'en-unless', en: 'unless', vi: 'trừ khi', example: 'We cannot start unless you confirm today.', exampleVi: 'Chúng tôi không thể bắt đầu trừ khi quý vị xác nhận hôm nay.' },
      { id: 'en-provided', en: 'provided that', vi: 'với điều kiện là', example: 'We can deliver in May, provided that you pay the deposit.', exampleVi: 'Chúng tôi giao được trong tháng Năm với điều kiện quý vị trả tiền cọc.' }],
    listening: { script: 'If we had booked the ship in June, we would have paid half the price. Unless we book today, it will go up again.', question: 'What should they do now?', options: ['Wait until June', 'Book today', 'Cancel the ship'], answer: 1 },
    practice: [
      { question: 'If you ___ two containers, we would reduce the price.', options: ['order', 'ordered'], answer: 1, why: { vi: 'Vế kia có would nên dùng quá khứ.', en: 'Would pairs with the past form.' } },
      { question: 'If I had seen the email, I ___ you.', options: ['would call', 'would have called'], answer: 1, why: { vi: 'Nói về việc đã qua.', en: 'It is about the past.' } },
      { question: 'We will miss the ship ___ we finish today.', options: ['unless', 'if'], answer: 0, why: { vi: 'Unless nghĩa là nếu không.', en: 'Unless means if not.' } }],
    speak: ['If you ordered more, we would reduce the price.', 'We cannot start unless you confirm today.'],
    write: { task: { vi: 'Đề xuất hai phương án cho khách, mỗi phương án dùng một câu if.', en: 'Offer a client two options, each with an if-sentence.' }, model: 'If you confirm today, we will ship on Friday. If you ordered two containers, we would reduce the price by five per cent.', checklist: ['if + present, will', 'if + past, would'] } },

  { id: 'en-02a', module: 2, level: 'B1', focus: 'vocabulary', title: { vi: 'Từ vựng nhà máy và chất lượng', en: 'Factory and quality words' },
    explain: { vi: 'Học từ theo cụm: meet a deadline, place an order, run a test. Dịch từng từ dễ sai: không nói “do an order” mà nói place an order.', en: 'Learn words in groups: place an order, meet a deadline, run a test.' },
    expressions: [
      { id: 'en-place-order', en: 'place an order', vi: 'đặt hàng', example: 'We would like to place an order for 500 tables.', exampleVi: 'Chúng tôi muốn đặt 500 cái bàn.', zh: { text: '下订单', reading: 'xià dìngdān' } },
      { id: 'en-meet-deadline', en: 'meet a deadline', vi: 'kịp thời hạn', example: 'We always meet our deadlines.', exampleVi: 'Chúng tôi luôn kịp thời hạn.' },
      { id: 'en-raw-material', en: 'raw materials', vi: 'nguyên vật liệu', example: 'The raw materials arrived late.', exampleVi: 'Nguyên vật liệu đến muộn.', zh: { text: '原材料', reading: 'yuáncáiliào' } },
      { id: 'en-defect', en: 'defect', vi: 'lỗi sản phẩm', example: 'We found a defect on the surface.', exampleVi: 'Chúng tôi phát hiện lỗi trên bề mặt.', zh: { text: '缺陷', reading: 'quēxiàn' } }],
    listening: { script: 'The inspector found three defects in the first batch. The supplier will replace the parts by Friday.', question: 'What will the supplier do?', options: ['Give a refund', 'Replace the parts', 'Stop production'], answer: 1 },
    practice: [
      { question: 'We need to ___ an order today.', options: ['place', 'do', 'put'], answer: 0, why: { vi: 'Cụm đúng là place an order.', en: 'The phrase is place an order.' } },
      { question: 'Can you ___ the deadline?', options: ['meet', 'touch', 'arrive'], answer: 0, why: { vi: 'Meet a deadline là kịp hạn.', en: 'Meet a deadline.' } },
      { question: 'Steel and wood are ___.', options: ['raw materials', 'defects', 'deadlines'], answer: 0, why: { vi: 'Thép và gỗ là nguyên vật liệu.', en: 'They are used to make things.' } }],
    speak: ['We would like to place an order.', 'We found three defects in the first batch.'],
    write: { task: { vi: 'Viết hai câu báo lỗi sản phẩm cho nhà cung cấp.', en: 'Write two sentences reporting a defect to a supplier.' }, model: 'We found defects on 12 of the 200 chairs. Please replace them by Friday.', checklist: ['found defects', 'please + verb', 'by + day'] } },
  { id: 'en-02b', module: 2, level: 'B2', focus: 'vocabulary', title: { vi: 'Rủi ro, chi phí và khắc phục', en: 'Risk, cost and corrective action' },
    explain: { vi: 'Phân biệt cost (chi phí để làm ra), price (giá bán) và expense (khoản chi). Root cause là nguyên nhân gốc, không phải triệu chứng.', en: 'Cost is what you spend to make it, price is what you charge. A root cause is not a symptom.' },
    expressions: [
      { id: 'en-root-cause', en: 'root cause', vi: 'nguyên nhân gốc', example: 'We are still looking for the root cause.', exampleVi: 'Chúng tôi vẫn đang tìm nguyên nhân gốc.', zh: { text: '根本原因', reading: 'gēnběn yuányīn' } },
      { id: 'en-corrective', en: 'corrective action', vi: 'biện pháp khắc phục', example: 'Please send us your corrective action plan.', exampleVi: 'Xin gửi kế hoạch khắc phục.', zh: { text: '纠正措施', reading: 'jiūzhèng cuòshī' } },
      { id: 'en-lead-time', en: 'lead time', vi: 'thời gian từ đặt hàng đến giao', example: 'The lead time is 45 days.', exampleVi: 'Thời gian giao là 45 ngày.', zh: { text: '交货期', reading: 'jiāohuòqī' } },
      { id: 'en-over-budget', en: 'over budget', vi: 'vượt ngân sách', example: 'The project is slightly over budget.', exampleVi: 'Dự án hơi vượt ngân sách.' }],
    listening: { script: 'The coating peeled because the parts were not cleaned properly. That is the root cause. As a corrective action, we have added a second cleaning step.', question: 'What was the root cause?', options: ['Poor cleaning', 'Cheap powder', 'A hot oven'], answer: 0 },
    practice: [
      { question: 'The ___ is the price you pay to make the product.', options: ['cost', 'lead time'], answer: 0, why: { vi: 'Cost là chi phí.', en: 'Cost.' } },
      { question: 'A quick repair hides the problem. We need the ___.', options: ['root cause', 'deposit'], answer: 0, why: { vi: 'Phải tìm nguyên nhân gốc.', en: 'Find the root cause.' } },
      { question: 'We spent more than planned. We are ___.', options: ['on schedule', 'over budget'], answer: 1, why: { vi: 'Chi quá kế hoạch là over budget.', en: 'More than planned = over budget.' } }],
    speak: ['We are still looking for the root cause.', 'As a corrective action, we have added a second check.'],
    write: { task: { vi: 'Viết ba câu: lỗi, nguyên nhân gốc, biện pháp khắc phục.', en: 'Three sentences: the defect, the root cause, the corrective action.' }, model: 'The coating peeled on 30 parts. The root cause was poor cleaning. We have added a second cleaning step.', checklist: ['root cause', 'have added / have changed'] } },

  { id: 'en-03a', module: 3, level: 'B1', focus: 'vocabulary', title: { vi: 'Nói tự nhiên hơn', en: 'Sounding more natural' },
    explain: { vi: 'Người bản ngữ hay làm mềm yêu cầu: Could you…? nghe tự nhiên hơn I want you to… Tránh dịch thẳng “I have a question want to ask”.', en: 'Soften requests: “Could you…?” sounds better than “I want you to…”.' },
    expressions: [
      { id: 'en-quick-question', en: 'I have a quick question.', vi: 'Tôi có một câu hỏi nhanh.', example: 'I have a quick question about the drawing.', exampleVi: 'Tôi có câu hỏi nhanh về bản vẽ.' },
      { id: 'en-no-worries', en: 'No problem at all.', vi: 'Không vấn đề gì.', example: 'No problem at all. Take your time.', exampleVi: 'Không vấn đề gì. Cứ từ từ.' },
      { id: 'en-let-me-check', en: 'Let me check and get back to you.', vi: 'Để tôi kiểm tra rồi báo lại.', example: 'Let me check and get back to you this afternoon.', exampleVi: 'Để tôi kiểm tra rồi báo lại chiều nay.' }],
    listening: { script: 'I’m not sure about the price. Let me check and get back to you by five.', question: 'What will the speaker do?', options: ['Give the price now', 'Answer later today', 'Ask for a discount'], answer: 1 },
    practice: [
      { question: 'Which sounds more natural?', options: ['I want ask you one question.', 'I have a quick question.'], answer: 1, why: { vi: 'Want phải có to, và câu thứ hai tự nhiên hơn.', en: 'Want needs to; the second is natural.' } },
      { question: 'You do not know the answer yet. Say:', options: ['I don’t know.', 'Let me check and get back to you.'], answer: 1, why: { vi: 'Lịch sự và cho biết bước tiếp theo.', en: 'Polite and gives a next step.' } }],
    speak: ['I have a quick question about the drawing.', 'Let me check and get back to you.'],
    write: { task: { vi: 'Viết lại cho tự nhiên: “I want you send me file.”', en: 'Rewrite naturally: “I want you send me file.”' }, model: 'Could you send me the file, please?', checklist: ['Could you', 'the file', 'please'] } },
  { id: 'en-03b', module: 3, level: 'B2', focus: 'vocabulary', title: { vi: 'Thành ngữ công việc hay gặp', en: 'Common workplace idioms' },
    explain: { vi: 'Bạn cần hiểu thành ngữ khi nghe, nhưng với đối tác không phải người bản ngữ thì nên nói câu đơn giản.', en: 'Understand idioms, but use plain English with other non-native speakers.' },
    expressions: [
      { id: 'en-same-page', en: 'on the same page', vi: 'hiểu giống nhau, thống nhất', example: 'Let’s make sure we are on the same page.', exampleVi: 'Hãy chắc là chúng ta hiểu giống nhau.' },
      { id: 'en-ballpark', en: 'a ballpark figure', vi: 'con số ước chừng', example: 'Can you give me a ballpark figure?', exampleVi: 'Anh/chị cho tôi con số ước chừng được không?' },
      { id: 'en-touch-base', en: 'touch base', vi: 'trao đổi nhanh', example: 'Let’s touch base on Monday.', exampleVi: 'Thứ Hai trao đổi nhanh nhé.' }],
    listening: { script: 'I don’t need the exact cost today. Just give me a ballpark figure, and we can touch base again on Thursday.', question: 'What does the speaker want today?', options: ['An exact quotation', 'A rough number', 'A new meeting room'], answer: 1 },
    practice: [
      { question: '“We’re on the same page” means ___.', options: ['we agree', 'we are reading a book'], answer: 0, why: { vi: 'Nghĩa là cùng hiểu một ý.', en: 'We understand each other.' } },
      { question: 'A “ballpark figure” is ___.', options: ['exact', 'approximate'], answer: 1, why: { vi: 'Là số ước chừng.', en: 'Approximate.' } }],
    speak: ['Let’s make sure we are on the same page.', 'Can you give me a ballpark figure?'],
    write: { task: { vi: 'Viết lại bằng tiếng Anh đơn giản: “Let’s touch base once we have a ballpark figure.”', en: 'Rewrite in plain English: “Let’s touch base once we have a ballpark figure.”' }, model: 'Let’s talk again when we have an approximate price.', checklist: ['talk again', 'approximate / rough'] } },

  { id: 'en-04a', module: 4, level: 'B1', focus: 'listening', title: { vi: 'Nghe số, ngày và giá', en: 'Hearing numbers, dates and prices' },
    explain: { vi: 'Thirteen nhấn cuối và có -n; thirty nhấn đầu. Luôn đọc lại số để xác nhận: That’s one five, fifteen, right?', en: 'Stress the end of thirTEEN and the start of THIRty. Repeat numbers back.' },
    expressions: [
      { id: 'en-did-you-say', en: 'Did you say fifteen or fifty?', vi: 'Anh/chị nói 15 hay 50?', example: 'Sorry, did you say fifteen or fifty?', exampleVi: 'Xin lỗi, anh/chị nói 15 hay 50?' },
      { id: 'en-read-back', en: 'Let me read that back.', vi: 'Để tôi đọc lại.', example: 'Let me read that back: 4,150 pieces.', exampleVi: 'Để tôi đọc lại: 4.150 chiếc.' }],
    listening: { script: 'We need fifteen boxes by the thirtieth of March. The price is four dollars fifty each.', question: 'How many boxes, and when?', options: ['50 boxes, 13 March', '15 boxes, 30 March', '15 boxes, 13 March'], answer: 1 },
    practice: [
      { question: 'You are not sure about a number. Say:', options: ['Did you say thirteen or thirty?', 'Yes, OK.'], answer: 0, why: { vi: 'Hỏi lại rẻ hơn sửa đơn hàng sai.', en: 'Checking is cheaper than a wrong order.' } },
      { question: 'Which is said “four fifty”?', options: ['$4.50', '$415'], answer: 0, why: { vi: 'Giá 4,50 đô đọc gọn là four fifty.', en: '$4.50 is “four fifty”.' } }],
    speak: ['Sorry, did you say fifteen or fifty?', 'Let me read that back.'],
    write: { task: { vi: 'Viết câu xác nhận lại số lượng, ngày và giá.', en: 'Write a sentence confirming quantity, date and price.' }, model: 'Just to confirm: 15 boxes by 30 March at $4.50 each.', checklist: ['to confirm', 'by + date', 'each'] } },
  { id: 'en-04b', module: 4, level: 'B2', focus: 'listening', title: { vi: 'Nghe ý ngầm trong cuộc họp', en: 'Hearing what is implied' },
    explain: { vi: 'That could be tricky thường nghĩa là “khó, gần như không”. I’ll see what I can do không phải lời hứa.', en: '“That could be tricky” often means no. “I’ll see what I can do” is not a promise.' },
    expressions: [
      { id: 'en-tricky', en: 'That could be tricky.', vi: 'Việc đó e là khó.', example: 'Delivering in two weeks could be tricky.', exampleVi: 'Giao trong hai tuần e là khó.' },
      { id: 'en-see-what', en: 'I’ll see what I can do.', vi: 'Tôi sẽ xem có làm được gì không.', example: 'I can’t promise, but I’ll see what I can do.', exampleVi: 'Tôi không hứa được, nhưng để tôi xem.' }],
    listening: { script: 'A ten per cent discount could be tricky at this volume. I’ll see what I can do, but please don’t plan around it.', question: 'What should the buyer expect?', options: ['A sure ten per cent discount', 'Probably no ten per cent discount', 'A higher price'], answer: 1 },
    practice: [
      { question: '“With all due respect, …” usually introduces ___.', options: ['disagreement', 'thanks'], answer: 0, why: { vi: 'Sau câu này thường là ý phản đối.', en: 'A disagreement follows.' } },
      { question: 'A clear promise is:', options: ['We’ll do our best.', 'We will deliver on 5 May.'], answer: 1, why: { vi: 'Có ngày cụ thể mới là cam kết.', en: 'A date makes it a commitment.' } }],
    speak: ['That could be tricky at this volume.', 'Can you confirm that in writing?'],
    write: { task: { vi: 'Đối tác nói “We’ll do our best”. Viết câu xin cam kết rõ hơn.', en: 'They say “We’ll do our best”. Ask for a clear commitment.' }, model: 'Thank you. Could you please confirm the exact delivery date in writing?', checklist: ['could you', 'confirm', 'exact date'] } },

  { id: 'en-05a', module: 5, level: 'B1', focus: 'speaking', title: { vi: 'Nói liền mạch trong một phút', en: 'Speaking for one minute' },
    explain: { vi: 'Dùng khung ba bước: việc gì, vì sao, tiếp theo làm gì. Khi bí từ, dùng câu câu giờ thay vì im lặng.', en: 'Use three steps: what, why, what next. Fill pauses with a phrase, not silence.' },
    expressions: [
      { id: 'en-let-me-think', en: 'Let me think for a second.', vi: 'Để tôi nghĩ một chút.', example: 'That’s a good question. Let me think for a second.', exampleVi: 'Câu hỏi hay. Để tôi nghĩ một chút.' },
      { id: 'en-what-i-mean', en: 'What I mean is…', vi: 'Ý tôi là…', example: 'What I mean is we need more time.', exampleVi: 'Ý tôi là chúng tôi cần thêm thời gian.' }],
    listening: { script: 'We changed the packaging last month. The old boxes were too weak. Next, we will test the new ones on a real shipment.', question: 'Why did they change the packaging?', options: ['It was expensive', 'The boxes were weak', 'The client asked'], answer: 1 },
    practice: [{ question: 'You forgot a word. The best choice is:', options: ['stay silent', '“What I mean is…” and explain it'], answer: 1, why: { vi: 'Diễn đạt vòng giúp cuộc nói chuyện không đứt.', en: 'Explaining keeps the talk going.' } }],
    speak: ['We changed the packaging because the old boxes were too weak.', 'Next, we will test the new ones on a real shipment.'],
    write: { task: { vi: 'Viết ba câu theo khung: việc gì, vì sao, tiếp theo.', en: 'Three sentences: what, why, what next.' }, model: 'We moved the test to Friday. The oven was not ready. Next, we will send you the results.', checklist: ['what', 'why', 'next'] } },
  { id: 'en-05b', module: 5, level: 'B2', focus: 'speaking', title: { vi: 'Trình bày quan điểm và lý do', en: 'Giving an opinion with reasons' },
    explain: { vi: 'Nêu ý chính trước, rồi hai lý do, rồi nhắc lại ý chính. Đừng giải thích dài trước khi nói kết luận.', en: 'Point first, two reasons, then the point again.' },
    expressions: [
      { id: 'en-main-reason', en: 'The main reason is…', vi: 'Lý do chính là…', example: 'The main reason is quality.', exampleVi: 'Lý do chính là chất lượng.' },
      { id: 'en-on-balance', en: 'On balance, …', vi: 'Cân nhắc mọi mặt thì…', example: 'On balance, I prefer the second supplier.', exampleVi: 'Cân nhắc mọi mặt, tôi chọn nhà cung cấp thứ hai.' }],
    listening: { script: 'I would choose the second supplier. They are more expensive, but they deliver on time and answer quickly. On balance, that saves us money.', question: 'Why the second supplier?', options: ['Lower price', 'Reliability', 'Bigger factory'], answer: 1 },
    practice: [{ question: 'Where should your main point come?', options: ['First', 'At the very end only'], answer: 0, why: { vi: 'Người nghe bận rộn cần kết luận trước.', en: 'Busy listeners need the conclusion first.' } }],
    speak: ['I would choose the second supplier.', 'The main reason is that they deliver on time.'],
    write: { task: { vi: 'Viết bốn câu nêu lựa chọn của bạn và hai lý do.', en: 'Four sentences: your choice and two reasons.' }, model: 'I recommend option B. The main reason is speed. It is also easier to inspect. On balance, it is worth the extra cost.', checklist: ['recommend', 'main reason', 'on balance'] } },

  { id: 'en-06a', module: 6, level: 'B1', focus: 'pronunciation', title: { vi: 'Âm cuối: lỗi lớn nhất của người Việt', en: 'Final consonants' },
    explain: { vi: 'Tiếng Việt không bật âm cuối nên shipped, ships, ship dễ nghe như nhau. Hãy đọc rõ -s, -t, -d, -k. Âm cuối mang nghĩa: price khác prize, sheet khác ship.', en: 'Vietnamese speakers drop final sounds. Say -s, -t, -d and -k clearly: they carry meaning.' },
    expressions: [
      { id: 'en-p-shipped', en: 'shipped /ʃɪpt/', vi: 'đã gửi hàng', example: 'We shipped six boxes.', exampleVi: 'Chúng tôi đã gửi sáu thùng.' },
      { id: 'en-p-costs', en: 'costs /kɒsts/', vi: 'chi phí (số nhiều)', example: 'The costs increased.', exampleVi: 'Chi phí đã tăng.' }],
    listening: { script: 'The prices of the parts increased last month.', question: 'Which word did you hear?', options: ['price', 'prices', 'prize'], answer: 1 },
    practice: [{ question: 'How is -ed said in “shipped”?', options: ['/t/', '/ɪd/', '/d/'], answer: 0, why: { vi: 'Sau âm vô thanh p, k, s thì đọc /t/.', en: 'After voiceless p, k, s it is /t/.' } }, { question: 'How is -ed said in “tested”?', options: ['/t/', '/ɪd/'], answer: 1, why: { vi: 'Sau t và d đọc thêm âm tiết /ɪd/.', en: 'After t and d add a syllable.' } }],
    speak: ['We shipped six boxes last week.', 'The costs of the parts increased.'],
    write: { task: { vi: 'Viết hai câu có ít nhất bốn từ kết thúc bằng -s hoặc -ed rồi đọc to.', en: 'Write two sentences with four -s or -ed words and read them aloud.' }, model: 'We tested ten samples. The results looked good.', checklist: ['-ed', '-s'] } },
  { id: 'en-06b', module: 6, level: 'B2', focus: 'pronunciation', title: { vi: 'Trọng âm từ và nhịp câu', en: 'Word stress and rhythm' },
    explain: { vi: 'Danh từ và động từ cùng mặt chữ có thể khác trọng âm: a REcord, to reCORD. Trong câu, nhấn từ mang thông tin, lướt từ chức năng.', en: 'REcord is a noun, reCORD a verb. Stress information words and glide over the rest.' },
    expressions: [
      { id: 'en-p-increase', en: 'an INcrease / to inCREASE', vi: 'sự tăng / tăng', example: 'There was an increase in cost.', exampleVi: 'Chi phí có tăng.' },
      { id: 'en-p-develop', en: 'deVELop', vi: 'phát triển', example: 'We develop new products.', exampleVi: 'Chúng tôi phát triển sản phẩm mới.' }],
    listening: { script: 'We need the red samples on Monday, not the blue ones.', question: 'What does the speaker stress?', options: ['The colour', 'The number', 'The place'], answer: 0 },
    practice: [{ question: 'Where is the stress in “development”?', options: ['DEvelopment', 'deVELopment', 'developMENT'], answer: 1, why: { vi: 'Trọng âm giữ ở VEL.', en: 'It stays on VEL.' } }],
    speak: ['We need the red samples, not the blue ones.', 'We develop new products every year.'],
    write: { task: { vi: 'Viết một câu và viết hoa những từ cần nhấn.', en: 'Write a sentence with the stressed words in capitals.' }, model: 'We can SHIP on FRIDAY, not THURSDAY.', checklist: ['capitals on information words'] } },
];
