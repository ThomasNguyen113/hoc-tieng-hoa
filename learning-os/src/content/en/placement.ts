import type { PlacementItem } from './types';

const item = (
  id: string, area: PlacementItem['area'], level: PlacementItem['level'], question: string, options: string[], answer: number,
  extra: Pick<PlacementItem, 'passage' | 'audio'> = {},
): PlacementItem => ({ id, area, level, question, options, answer, ...extra });

/** Written for this app. It estimates a level; it is not an official CEFR test. */
export const PLACEMENT_ITEMS: PlacementItem[] = [
  item('g-a2-1', 'grammar', 'A2', 'We ___ the factory last Monday.', ['visit', 'visited', 'have visited', 'are visiting'], 1),
  item('g-a2-2', 'grammar', 'A2', 'This sample is ___ than the first one.', ['good', 'more good', 'better', 'best'], 2),
  item('g-b1-1', 'grammar', 'B1', 'If the supplier ships today, we ___ the goods on Friday.', ['receive', 'will receive', 'received', 'would receive'], 1),
  item('g-b1-2', 'grammar', 'B1', 'I ___ on this project since March.', ['work', 'am working', 'have been working', 'was working'], 2),
  item('g-b2-1', 'grammar', 'B2', 'The report ___ by the time the client arrived.', ['had been finished', 'has been finished', 'was finishing', 'finishes'], 0),
  item('g-b2-2', 'grammar', 'B2', 'If we had tested the coating earlier, we ___ the problem.', ['would avoid', 'would have avoided', 'will have avoided', 'had avoided'], 1),
  item('g-c1-1', 'grammar', 'C1', 'Not until the audit was over ___ how serious the issue was.', ['we realised', 'did we realise', 'we did realise', 'had we realise'], 1),
  item('g-c1-2', 'grammar', 'C1', 'The client insisted that the shipment ___ inspected again.', ['is', 'was being', 'be', 'would'], 2),

  item('v-a2-1', 'vocabulary', 'A2', 'A person who buys your product is your ___.', ['customer', 'worker', 'teacher', 'driver'], 0),
  item('v-a2-2', 'vocabulary', 'A2', 'The opposite of “cheap” is ___.', ['heavy', 'expensive', 'busy', 'empty'], 1),
  item('v-b1-1', 'vocabulary', 'B1', 'We need to ___ the meeting until next week.', ['cancel out', 'put off', 'take off', 'give up'], 1),
  item('v-b1-2', 'vocabulary', 'B1', 'A “deadline” is ___.', ['a broken line', 'the latest time to finish', 'a phone problem', 'a long meeting'], 1),
  item('v-b2-1', 'vocabulary', 'B2', 'The delay was ___ by a shortage of steel.', ['led', 'resulted', 'caused', 'happened'], 2),
  item('v-b2-2', 'vocabulary', 'B2', 'To “mitigate” a risk means to ___.', ['ignore it', 'make it less serious', 'measure it', 'announce it'], 1),
  item('v-c1-1', 'vocabulary', 'C1', 'The two reports are not ___; the figures contradict each other.', ['consistent', 'persistent', 'considerate', 'insistent'], 0),
  item('v-c1-2', 'vocabulary', 'C1', 'A “contingency” budget is money ___.', ['for salaries', 'already spent', 'kept for unexpected events', 'borrowed from a bank'], 2),

  item('l-a2-1', 'listening', 'A2', 'When is the meeting?', ['At two o’clock', 'At ten o’clock', 'Tomorrow evening'], 0, { audio: 'Hi, this is Anna. The meeting is at two o’clock today, not at ten. See you there.' }),
  item('l-a2-2', 'listening', 'A2', 'What does the speaker need?', ['A new phone', 'The price list', 'A taxi'], 1, { audio: 'Hello. Could you send me the price list, please? I need it this afternoon.' }),
  item('l-b1-1', 'listening', 'B1', 'Why will the order be late?', ['The truck broke down', 'A machine is being repaired', 'The customer changed the colour'], 1, { audio: 'I’m calling about your order. One of our machines is being repaired, so we’ll need three more days. Everything else is on schedule.' }),
  item('l-b1-2', 'listening', 'B1', 'What does the speaker suggest?', ['Meeting online', 'Cancelling the visit', 'Flying on Sunday'], 0, { audio: 'I know you wanted to visit us on Thursday, but the airport is closed. Why don’t we talk online instead and plan the visit for next month?' }),
  item('l-b2-1', 'listening', 'B2', 'What is the speaker’s main concern?', ['The price has gone up', 'Quality may drop if they rush', 'There are too many workers'], 1, { audio: 'We could finish a week earlier by adding a night shift. That said, the last time we did that, the number of defects almost doubled, so I’d rather keep the current schedule.' }),
  item('l-b2-2', 'listening', 'B2', 'What has been agreed?', ['Nothing yet', 'A five per cent discount on larger orders', 'Free shipping'], 1, { audio: 'They wouldn’t move on shipping, I’m afraid. What they did accept, though, was five per cent off as long as we order at least two containers.' }),
  item('l-c1-1', 'listening', 'C1', 'What does the speaker imply about the supplier?', ['It is reliable despite one mistake', 'It should be replaced immediately', 'It has hidden the problem'], 0, { audio: 'Granted, the last batch was a disappointment. But let’s not lose sight of the fact that in six years this is the first time they have let us down, and they owned up to it straight away.' }),
  item('l-c1-2', 'listening', 'C1', 'What is the speaker’s attitude to the proposal?', ['Fully supportive', 'Politely doubtful', 'Completely uninterested'], 1, { audio: 'It’s an ambitious plan, and I can see the appeal. I just wonder whether we’ve been slightly generous with ourselves on the timeline.' }),

  item('r-a2-1', 'reading', 'A2', 'What should visitors do first?', ['Go to the workshop', 'Sign in at reception', 'Call the manager'], 1, { passage: 'Welcome to our factory. All visitors must sign in at reception before they enter the workshop. Please wear safety shoes.' }),
  item('r-a2-2', 'reading', 'A2', 'When can you collect the samples?', ['On Tuesday morning', 'On Wednesday after 1 p.m.', 'Any day'], 1, { passage: 'Your samples will be ready on Wednesday. You can collect them from the office after 1 p.m.' }),
  item('r-b1-1', 'reading', 'B1', 'What does the writer want Mr Lee to do?', ['Pay the invoice', 'Confirm new dates', 'Send more staff'], 1, { passage: 'Dear Mr Lee, Because of the holiday, our factory will close for five days. We would like to ship your order one week later than planned. Could you please confirm that the new dates are acceptable?' }),
  item('r-b1-2', 'reading', 'B1', 'What was the main cause of the defects?', ['Low oven temperature', 'Poor packaging', 'Wrong colour'], 0, { passage: 'Twelve chairs failed the test this week. The coating came off easily because the oven temperature was too low. The packaging was fine.' }),
  item('r-b2-1', 'reading', 'B2', 'What does the writer recommend?', ['Changing supplier now', 'Keeping both suppliers for a time', 'Buying only on price'], 1, { passage: 'Although the new supplier is eight per cent cheaper, it has no record of handling orders of this size. Rather than moving everything at once, we should give it a small share and compare results over two quarters.' }),
  item('r-b2-2', 'reading', 'B2', 'Why was the project profitable in the end?', ['Costs were never a problem', 'Savings on freight balanced higher material costs', 'The client paid more'], 1, { passage: 'Material costs rose sharply in the second quarter. Had we not renegotiated freight in May, the project would have made a loss; as it is, the two effects more or less cancelled out and we closed with a small profit.' }),
  item('r-c1-1', 'reading', 'C1', 'What is the author’s point about inspection?', ['More inspection always means better quality', 'Inspection finds problems but does not remove their causes', 'Inspection is a waste of money'], 1, { passage: 'Adding inspectors is a comforting response to a quality crisis, and it does catch defects. Yet it leaves untouched the process that produced them. Quality that has been inspected in, rather than built in, tends to vanish the moment attention moves elsewhere.' }),
  item('r-c1-2', 'reading', 'C1', 'The author suggests that short lead times are ___.', ['always an advantage', 'sometimes achieved at a hidden cost', 'impossible in practice'], 1, { passage: 'Buyers are rightly impressed by short lead times. Less often do they ask what makes them possible: stock held at someone’s expense, overtime that cannot be sustained, or steps quietly skipped.' }),

  item('b-a2-1', 'business', 'A2', 'You answer the phone at work. What do you say?', ['Who are you?', 'Good morning, this is Lan speaking.', 'What do you want?'], 1),
  item('b-a2-2', 'business', 'A2', 'You want an email reply. You write:', ['Please reply by Friday.', 'You must answer!', 'Answer me now.'], 0),
  item('b-b1-1', 'business', 'B1', 'You did not understand a client on the phone. The best reply is:', ['What?', 'Sorry, could you say that again, please?', 'You speak badly.'], 1),
  item('b-b1-2', 'business', 'B1', 'Which is the best opening for an email to a new client?', ['Hey!', 'I am writing to ask about your products.', 'Send me your prices.'], 1),
  item('b-b2-1', 'business', 'B2', 'You disagree with a partner’s price. Which is firm but polite?', ['That is ridiculous.', 'I’m afraid that is above our budget. Is there any room to move?', 'OK, whatever you say.'], 1),
  item('b-b2-2', 'business', 'B2', 'You must report a delay to a client. What should come first?', ['A long story about the cause', 'The new date and what you are doing about it', 'A list of who is to blame'], 1),
  item('b-c1-1', 'business', 'C1', 'Which sentence softens bad news most professionally?', ['We can’t do it.', 'While we are unable to meet the original date, we can offer a split shipment.', 'It is not our fault.'], 1),
  item('b-c1-2', 'business', 'C1', 'In a negotiation, “We’d be prepared to extend the contract, provided that you hold the price” is ___.', ['a conditional concession', 'a refusal', 'an apology'], 0),
];

/** Open tasks: the answers are kept for the tutor or a teacher; the app does not pretend to grade them by itself. */
export const OPEN_TASKS = {
  speaking: { en: 'Introduce yourself and your job in about one minute. Mention one project you are working on.', vi: 'Giới thiệu bản thân và công việc trong khoảng một phút. Nhắc đến một dự án bạn đang làm.' },
  writing: { en: 'Write an email of 60–100 words to a customer. Explain that the shipment will be one week late and suggest a solution.', vi: 'Viết một thư 60–100 từ cho khách hàng. Giải thích lô hàng sẽ trễ một tuần và đề xuất cách giải quyết.' },
  pronunciation: ['We shipped three thousand chairs on Thursday.', 'The sheet of steel is thicker than this one.', 'Could you check the price list, please?'],
};
