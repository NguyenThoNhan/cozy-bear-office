import type { AgentId } from '../config/agents';
import type { OfficeTimeContext } from './prompts';

export type BubbleTone = 'thinking' | 'working' | 'done' | 'chat';

export interface ScenarioStep {
  agentId: AgentId;
  stepLabel: string;
  bubbleText: string;
  bubbleTone: BubbleTone;
  delayMs: number;
  logText: string;
}

export interface MockScenario {
  id: string;
  emoji: string;
  shortTitle: string;
  title: string;
  prompt: string;
  chatReply: string;
  steps: ScenarioStep[];
  outputMarkdown: string;
}

export const MOCK_SCENARIOS: MockScenario[] = [
  {
    id: 'seo-villa-danang',
    emoji: '🏖️',
    shortTitle: 'Từ khóa Villa Đà Nẵng',
    title: 'Bộ từ khóa SEO Villa Đà Nẵng (không trùng Intent)',
    prompt:
      'Nghiên cứu bộ 10 từ khóa SEO về villa Đà Nẵng không trùng intent và đề xuất dàn ý bài viết.',
    chatReply:
      'Đã hoàn tất 10 từ khóa Villa Đà Nẵng tách rõ 3 nhóm intent (đặt phòng, khách đoàn/gia đình, kinh nghiệm) kèm gợi ý URL sạch và Schema FAQPage. Boss xem chi tiết ở tab Báo cáo nhé.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Phân rã yêu cầu',
        bubbleText: 'Team nhận brief villa Đà Nẵng nhé!',
        bubbleTone: 'thinking',
        delayMs: 260,
        logText:
          'Giao SEO Bear lọc intent, Content Bear soạn tiêu đề & CTA, IT Bear chuẩn bị cấu trúc URL và JSON-LD Schema.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Nhóm Search Intent',
        bubbleText: 'Đang lọc 10 từ khóa sạch intent...',
        bubbleTone: 'working',
        delayMs: 1800,
        logText:
          'Đã tách 10 từ khóa thành 3 nhóm không trùng ý định: Thương mại, Gia đình/Nhóm lớn và Thông tin kinh nghiệm.',
      },
      {
        agentId: 'content',
        stepLabel: 'Soạn tiêu đề & CTA',
        bubbleText: 'Xong bộ tiêu đề & góc nội dung!',
        bubbleTone: 'working',
        delayMs: 1800,
        logText:
          'Đã lên khung bài pillar, meta title/description chuẩn CTR và 3 ý tưởng nội dung ngắn.',
      },
      {
        agentId: 'it',
        stepLabel: 'Cấu trúc kỹ thuật',
        bubbleText: 'Chốt Slug & Schema FAQPage!',
        bubbleTone: 'working',
        delayMs: 1700,
        logText:
          'Đã tạo URL canonical sạch và JSON-LD FAQPage sẵn sàng nhúng vào landing page.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Tổng hợp bàn giao',
        bubbleText: 'Báo cáo xong rồi ạ! ✨',
        bubbleTone: 'done',
        delayMs: 1400,
        logText:
          'Đã xuất bản Markdown đầy đủ. Boss có thể Sao chép hoặc Tải file .md ở đáy khung Báo cáo.',
      },
    ],
    outputMarkdown: `# Bộ 10 từ khóa SEO: Villa Đà Nẵng (Mẫu)

## 1. Nhóm đặt phòng & vị trí (Transactional)
- **thuê villa đà nẵng gần biển mỹ khê** — Trang danh sách phòng sát biển có giá.
- **villa đà nẵng có hồ bơi riêng giá tốt** — So sánh giá và tiện ích hồ bơi riêng.
- **thuê villa đà nẵng nguyên căn theo đêm** — Chính sách nhận/trả phòng linh hoạt.
- **villa sơn trà đà nẵng view biển** — Khu vực yên tĩnh gần bán đảo Sơn Trà.

## 2. Nhóm khách đoàn & gia đình (Commercial Investigation)
- **villa đà nẵng cho 10 người có bếp nướng bbq** — Nhóm đông tự tổ chức tiệc ngoài trời.
- **villa đà nẵng 4 phòng ngủ gần trung tâm** — Gia đình nhiều thế hệ di chuyển tiện.
- **villa hội an kết hợp đà nẵng nghỉ dưỡng** — Lịch trình liên tuyến 3N2Đ.

## 3. Nhóm thông tin & so sánh (Informational)
- **kinh nghiệm thuê villa đà nẵng tránh phát sinh chi phí** — Checklist kiểm tra cọc, phụ thu.
- **nên thuê khách sạn hay villa ở đà nẵng** — So sánh theo số người và ngân sách.
- **thời điểm đẹp nhất đi nghỉ dưỡng villa đà nẵng** — Tư vấn mùa khô, đặt sớm.

## 4. Gợi ý kỹ thuật (IT Bear)
- URL chính: \`/villa-da-nang/\`
- URL lọc nhóm người: \`/villa-da-nang/cho-nhom-10-nguoi/\`
- URL hướng dẫn: \`/cam-nang/kinh-nghiem-thue-villa-da-nang/\``,
  },
  {
    id: 'launch-bakery',
    emoji: '🧁',
    shortTitle: 'Ra mắt tiệm bánh pastel',
    title: 'Kế hoạch ra mắt tiệm bánh ngọt tông Pastel',
    prompt:
      'Lên kế hoạch truyền thông ra mắt tiệm bánh ngọt nhỏ mang phong cách ấm cúng pastel.',
    chatReply:
      'Team đã lên lộ trình 7 ngày đếm ngược khai trương tiệm bánh pastel, gồm định vị, Google Maps/Local SEO và trang menu đặt trước. Chi tiết đầy đủ nằm trong tab Báo cáo ạ.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Kickoff nhanh',
        bubbleText: 'Brainstorm tiệm bánh pastel nào!',
        bubbleTone: 'thinking',
        delayMs: 260,
        logText:
          'Mục tiêu: Thu hút 500 khách trải nghiệm trong 2 tuần khai trương với chi phí tối ưu.',
      },
      {
        agentId: 'content',
        stepLabel: 'Ý tưởng storytelling',
        bubbleText: 'Slogan: "Chạm nhẹ vị ngọt êm"',
        bubbleTone: 'working',
        delayMs: 1800,
        logText:
          'Đã chốt chuỗi 7 ngày đếm ngược: hậu trường buổi sáng, bảng màu pastel và câu chuyện dòng bánh chủ đạo.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Tối ưu Local SEO',
        bubbleText: 'Tối ưu Google Maps & review!',
        bubbleTone: 'working',
        delayMs: 1800,
        logText:
          'Đã chuẩn hóa danh mục Google Business Profile và bộ từ khóa địa phương.',
      },
      {
        agentId: 'it',
        stepLabel: 'Menu số đặt trước',
        bubbleText: 'Dựng menu số tải nhanh!',
        bubbleTone: 'working',
        delayMs: 1600,
        logText:
          'Đã lên khung menu 1 cuộn trên điện thoại kèm nút giữ bánh qua Zalo/Messenger.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Chốt kế hoạch',
        bubbleText: 'Lộ trình 2 tuần sẵn sàng 🧁',
        bubbleTone: 'done',
        delayMs: 1400,
        logText: 'Toàn bộ checklist đã được xuất sang tab Báo cáo.',
      },
    ],
    outputMarkdown: `# Kế hoạch ra mắt tiệm bánh ngọt Pastel (Mẫu)

## 1. Định vị & Thông điệp
- **Phong cách:** Ấm cúng, tối giản (kem, hồng phấn, bạc hà).
- **Slogan:** *"Chạm nhẹ vị ngọt êm — Tiệm bánh nhỏ cho ngày thật dịu."*

## 2. Lịch 7 ngày đếm ngược (Content Bear)
- **Ngày 1–2:** Ảnh hậu trường nguyên liệu & ánh nắng cửa sổ.
- **Ngày 3–4:** Video ngắn ASMR nướng bánh.
- **Ngày 5–6:** Giới thiệu 3 combo khai trương rõ giá.
- **Ngày 7:** Check-in tặng cookie hoặc sticker pastel.

## 3. Local SEO & Menu số
- Tối ưu **Google Business Profile** và đặt mã QR xin đánh giá tại quầy.
- Menu 1 cuộn trên di động hiển thị rõ kích thước, vị bánh và thời gian đặt trước.`,
  },
  {
    id: 'github-readme',
    emoji: '🚀',
    shortTitle: 'Chiến lược mở repo GitHub',
    title: 'Checklist ra mắt repo Open-Source thu hút Star',
    prompt:
      'Xây dựng checklist ra mắt dự án open-source dễ thương trên GitHub để thu hút lập trình viên.',
    chatReply:
      'Đã chuẩn bị xong checklist ra mắt repo GitHub: GIF demo 10 giây đầu, hướng dẫn chạy 3 lệnh, Topics và kênh chia sẻ. Xem đầy đủ ở tab Báo cáo nhé.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Lập kế hoạch',
        bubbleText: 'Chuẩn bị màn debut thật chỉn chu!',
        bubbleTone: 'thinking',
        delayMs: 260,
        logText: 'Ưu tiên trải nghiệm 10 giây đầu và khởi chạy nhanh không rào cản.',
      },
      {
        agentId: 'it',
        stepLabel: 'Kiểm tra DX & Demo',
        bubbleText: 'Đảm bảo npm run dev chạy mượt!',
        bubbleTone: 'working',
        delayMs: 1700,
        logText: 'Rà soát .env.example sạch, bản demo tĩnh và hướng dẫn cài đặt 3 bước.',
      },
      {
        agentId: 'content',
        stepLabel: 'Viết README',
        bubbleText: 'Đặt GIF demo ngay dưới tiêu đề!',
        bubbleTone: 'working',
        delayMs: 1700,
        logText: 'Thiết kế khung README: Logo → Tagline → GIF → Tính năng → Chạy thử.',
      },
      {
        agentId: 'seo',
        stepLabel: 'GitHub Topics',
        bubbleText: 'Gắn đủ tag Three.js & AI Agents!',
        bubbleTone: 'working',
        delayMs: 1600,
        logText: 'Đề xuất bộ Topics và kênh giới thiệu cộng đồng frontend/AI.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Hoàn tất',
        bubbleText: 'Sẵn sàng lên sóng GitHub 🚀',
        bubbleTone: 'done',
        delayMs: 1400,
        logText: 'Checklist đầy đủ đã sẵn sàng trong tab Báo cáo.',
      },
    ],
    outputMarkdown: `# Checklist ra mắt Repo Open-Source (Mẫu)

## 1. 10 giây đầu trên README
- **Tagline 1 dòng:** Nêu rõ điểm mạnh chạy trực tiếp trên trình duyệt.
- **GIF demo:** Quay cảnh các bé gấu hoạt động 8–12 giây (< 5 MB).

## 2. Trải nghiệm chạy thử
- Lệnh chuẩn: \`git clone\` → \`npm install\` → \`npm run dev\`.
- Có \`.env.example\` sạch và gắn nhãn \`good first issue\`.

## 3. Topics gợi ý
\`threejs\`, \`react-three-fiber\`, \`ai-agents\`, \`multi-agent\`, \`cozy-office\`, \`typescript\`, \`tailwindcss\`.`,
  },
];

function tryEvaluateSimpleMath(input: string): string | null {
  const cleaned = input
    .toLowerCase()
    .replace(/(bằng mấy|là bao nhiêu|tính giúp|tính|kết quả|=|\?)/g, '')
    .trim();

  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;

  const a = Number(match[1]);
  const op = match[2];
  const b = Number(match[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

  if ((op === '/' || op === '÷') && b === 0) {
    return 'Không thể chia cho 0 ạ!';
  }

  let res = 0;
  let sym = op;
  if (op === '+') res = a + b;
  else if (op === '-') res = a - b;
  else if (op === '*' || op === 'x' || op === '×') {
    res = a * b;
    sym = '×';
  } else if (op === '/' || op === '÷') {
    res = a / b;
    sym = '÷';
  }

  const formatted = Number.isInteger(res) ? String(res) : Number(res.toFixed(4)).toString();
  return `${a} ${sym} ${b} = **${formatted}**`;
}

function getWakeUpPrefix(timeContext?: OfficeTimeContext): string {
  if (!timeContext) return '';
  if (timeContext.isSleeping) {
    return 'Dạ tụi em dậy nghe lệnh Boss ngay đây ạ (mặc dù đang giờ ngủ). ';
  }
  if (timeContext.isOvertime) {
    return 'Dạ team đang tăng ca OT xử lý ngay cho Boss ạ. ';
  }
  return '';
}

/**
 * Phản hồi Demo Mode:
 * - TUYỆT ĐỐI giữ nguyên 100% câu hỏi gốc của Boss (không bao giờ đổi sang kịch bản mẫu).
 * - Trả lời trực tiếp ngay các câu hỏi về giờ giấc/ca làm/tăng ca/ngủ/chào hỏi/toán đơn giản.
 * - Với câu hỏi mở phức tạp khi chưa gắn API Key, báo trung thực là đang ở Demo Mode.
 */
export function buildDynamicDemoWorkflow(
  userPrompt: string,
  targetAgent?: AgentId | null,
  timeContext?: OfficeTimeContext
): MockScenario {
  const cleanPrompt = userPrompt.trim();
  const lower = cleanPrompt.toLowerCase();
  const wakePrefix = getWakeUpPrefix(timeContext);
  const leadAgent: AgentId = targetAgent ?? 'boss';

  // 1. Toán đơn giản
  const mathAnswer = tryEvaluateSimpleMath(cleanPrompt);
  if (mathAnswer) {
    const plain = mathAnswer.replace(/\*\*/g, '');
    return {
      id: `demo-math-${Date.now()}`,
      emoji: '🧮',
      shortTitle: cleanPrompt,
      title: cleanPrompt,
      prompt: cleanPrompt,
      chatReply: `${wakePrefix}Kết quả của câu hỏi "${cleanPrompt}" là: ${plain}`,
      steps: [
        {
          agentId: 'boss',
          stepLabel: 'Nhận câu hỏi',
          bubbleText: 'Để tính nhanh cho Boss nhé!',
          bubbleTone: 'thinking',
          delayMs: 200,
          logText: `Giữ nguyên câu hỏi của Boss: "${cleanPrompt}".`,
        },
        {
          agentId: 'it',
          stepLabel: 'Tính toán chính xác',
          bubbleText: plain,
          bubbleTone: 'done',
          delayMs: 850,
          logText: `Kết quả tính trực tiếp: ${plain}.`,
        },
      ],
      outputMarkdown: `**Kết quả:** ${mathAnswer}`,
    };
  }

  // 2. Hỏi thời gian thực, ca làm, tăng ca, giờ ngủ
  if (
    /(mấy giờ|thời gian|hôm nay ngày|thứ mấy|ca làm|tan làm|tan ca|tăng ca|\bot\b|ngủ chưa|đi ngủ|lịch làm)/.test(
      lower
    ) &&
    timeContext
  ) {
    const answerText = `${wakePrefix}Hiện tại là **${timeContext.timeText}**, **${timeContext.dateText}** (${timeContext.shiftLabel}). Lịch văn phòng chuẩn: **08:00–12:00** ca sáng, **12:00–13:30** ngủ trưa, **13:30–17:30** ca chiều, **18:00–21:30** tăng ca (OT) và **21:30–08:00** đi ngủ.`;
    return {
      id: `demo-time-${Date.now()}`,
      emoji: '⏰',
      shortTitle: cleanPrompt,
      title: cleanPrompt,
      prompt: cleanPrompt,
      chatReply: answerText.replace(/\*\*/g, ''),
      steps: [
        {
          agentId: 'boss',
          stepLabel: 'Kiểm tra lịch trực',
          bubbleText: `Bây giờ là ${timeContext.timeText}!`,
          bubbleTone: 'thinking',
          delayMs: 200,
          logText: `Đã đọc đồng hồ văn phòng: ${timeContext.dateText}, ${timeContext.timeText} — ${timeContext.shiftLabel}.`,
        },
        {
          agentId: leadAgent,
          stepLabel: 'Báo cáo lịch làm',
          bubbleText: timeContext.isSleeping
            ? 'Đang giờ ngủ đêm đó Boss!'
            : timeContext.isOvertime
              ? 'Team đang tăng ca OT ạ!'
              : 'Team đang làm đúng giờ ạ!',
          bubbleTone: 'done',
          delayMs: 900,
          logText: 'Đã phản hồi chính xác theo trạng thái lịch làm việc thời gian thực.',
        },
      ],
      outputMarkdown: `${answerText}\n\n- **Gợi ý:** Boss có thể bấm vào ô đồng hồ trên thanh trên cùng để xem toàn bộ lịch, bật/tắt **Tăng ca (OT)**, gọi team **Đi ngủ**, hoặc kéo thanh thời gian mô phỏng 24h.`,
    };
  }

  // 3. Chào hỏi đơn giản
  if (
    /^(chào|xin chào|hello|hi|hey|alo|good morning|good afternoon|good evening|chúc ngủ ngon)\b/.test(
      lower
    ) &&
    lower.length < 50
  ) {
    const isGoodNight = lower.includes('ngủ ngon');
    const reply = isGoodNight
      ? 'Chúc Boss ngủ thật ngon ạ! Cả team gấu tắt đèn đi ngủ đến 08:00 sáng mai nhé.'
      : `${wakePrefix}Chào Boss ạ! Hiện tại đang là ${timeContext ? `${timeContext.timeText} (${timeContext.shiftLabel})` : 'giờ làm việc'}. Boss cần team hỗ trợ việc gì cứ nhắn thẳng câu hỏi ở đây nhé!`;

    return {
      id: `demo-greet-${Date.now()}`,
      emoji: isGoodNight ? '🌙' : '👋',
      shortTitle: cleanPrompt,
      title: cleanPrompt,
      prompt: cleanPrompt,
      chatReply: reply,
      steps: [
        {
          agentId: leadAgent,
          stepLabel: 'Phản hồi lời chào',
          bubbleText: isGoodNight ? 'Chúc Boss ngủ ngon ạ!' : 'Chào Boss ạ! 🧸',
          bubbleTone: 'done',
          delayMs: 280,
          logText: `Đã nhận đúng lời nhắn của Boss: "${cleanPrompt}".`,
        },
      ],
      outputMarkdown: `${reply}\n\n> Để hỏi mọi chủ đề chuyên sâu và nhận câu trả lời thông minh thật, Boss mở **Cài đặt AI** dán Gemini API Key miễn phí nhé.`,
    };
  }

  // 4. Câu hỏi tự do khi chưa có Gemini API Key: TRUNG THỰC, giữ nguyên 100% câu hỏi gốc
  const sleepTag = timeContext?.isSleeping
    ? ' (vừa thức dậy nghe Boss gọi)'
    : timeContext?.isOvertime
      ? ' (trong ca tăng ca OT)'
      : '';

  const chatReply = `${wakePrefix}Em đã nhận nguyên vẹn câu hỏi của Boss: "${cleanPrompt}" — tuyệt đối không đổi câu hỏi. Hiện app đang ở **Demo Mode** (chưa kết nối Gemini API Key) nên chưa có mô hình AI chạy trực tiếp để sinh câu trả lời chi tiết cho câu hỏi này. Boss bấm **Cài đặt AI** ở góc trên bên phải để dán key miễn phí và gửi lại là team trả lời thật 100% ngay ạ.`;

  return {
    id: `demo-open-${Date.now()}`,
    emoji: '📝',
    shortTitle: cleanPrompt,
    title: cleanPrompt,
    prompt: cleanPrompt,
    chatReply: chatReply.replace(/\*\*/g, ''),
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Nhận đúng câu hỏi',
        bubbleText: timeContext?.isSleeping
          ? 'Dậy nghe Boss hỏi nè!'
          : 'Đã nhận nguyên câu hỏi!',
        bubbleTone: 'thinking',
        delayMs: 220,
        logText: `Ghi nhận nguyên vẹn câu hỏi gốc của Boss${sleepTag}: "${cleanPrompt}".`,
      },
      {
        agentId: leadAgent === 'boss' ? 'it' : leadAgent,
        stepLabel: 'Kiểm tra kết nối AI',
        bubbleText: 'Cần Gemini API Key để trả lời thật!',
        bubbleTone: 'working',
        delayMs: 950,
        logText:
          'Hiện chưa phát hiện Gemini API Key (đang ở Demo Mode), nên không tự bịa hoặc đổi câu hỏi sang kịch bản mẫu khác.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Chờ bật AI thật',
        bubbleText: 'Mở Cài đặt AI giúp em nhé!',
        bubbleTone: 'done',
        delayMs: 850,
        logText: 'Sẵn sàng gọi Gemini trả lời trực tiếp ngay khi Boss dán API Key.',
      },
    ],
    outputMarkdown: `> **Lưu ý quan trọng:** Hệ thống đang ở **Demo Mode** (chưa gắn Gemini API Key). Câu hỏi của Boss được **giữ nguyên 100%** và KHÔNG bị chuyển sang bất kỳ chủ đề mẫu nào khác.

## Để nhận câu trả lời AI thật, chính xác cho câu hỏi này
1. Bấm nút **Cài đặt AI** ở góc trên bên phải (hoặc ngay trên khung chat).
2. Lấy Gemini API Key miễn phí tại Google AI Studio và dán vào ô **Gemini API Key**.
3. Chọn **Lưu & Bật AI** rồi gửi lại đúng câu hỏi của Boss:

> *"${cleanPrompt}"*`,
  };
}
