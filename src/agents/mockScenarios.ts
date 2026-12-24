import type { AgentId } from '../config/agents';

export type BubbleTone = 'thinking' | 'working' | 'done' | 'chat';

export interface ScenarioStep {
  agentId: AgentId;
  stepLabel: string;
  bubbleText: string;
  bubbleTone: BubbleTone;
  delayMs: number; // Khoảng chờ trước khi bước này chạy
  logText: string;
}

export interface MockScenario {
  id: string;
  emoji: string;
  shortTitle: string;
  title: string;
  prompt: string;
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
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Phân rã yêu cầu',
        bubbleText: 'Team ơi, nhận brief villa Đà Nẵng nhé!',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Đã nhận yêu cầu nghiên cứu bộ 10 từ khóa villa Đà Nẵng. Mình giao SEO Bear lọc intent, Content Bear viết hook mở bài và IT Bear chuẩn bị JSON-LD Schema.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Nhóm Search Intent',
        bubbleText: 'Đang lọc 10 từ khóa sạch intent...',
        bubbleTone: 'working',
        delayMs: 2600,
        logText:
          'Đã tách 10 từ khóa thành 4 nhóm rõ ràng: Thương mại (thuê theo đêm/gần biển), Gia đình/Nhóm lớn, Cao cấp có hồ bơi riêng và Thông tin kinh nghiệm chọn villa.',
      },
      {
        agentId: 'content',
        stepLabel: 'Soạn tiêu đề & CTA',
        bubbleText: 'Xong bộ tiêu đề ấm áp & gợi mở!',
        bubbleTone: 'working',
        delayMs: 2600,
        logText:
          'Đã chuẩn bị khung bài pillar, meta title/description chuẩn CTR và 3 góc nội dung ngắn đăng fanpage/Reels để kéo traffic về landing page.',
      },
      {
        agentId: 'it',
        stepLabel: 'Tạo cấu trúc kỹ thuật',
        bubbleText: 'Chốt Slug & Schema FAQPage nhé!',
        bubbleTone: 'working',
        delayMs: 2400,
        logText:
          'Đã tạo cấu trúc URL không trùng lặp (canonical sạch) và đoạn mẫu schema FAQPage để Google hiển thị kết quả giàu thông tin hơn.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Tổng hợp bàn giao',
        bubbleText: 'Xong rồi! Mở khung Kết quả xem nhé ✨',
        bubbleTone: 'done',
        delayMs: 2200,
        logText:
          'Báo cáo hoàn tất và đã xuất bản Markdown. Bạn có thể bấm nút Sao chép hoặc Tải file .md ở góc trên bên phải khung Kết quả.',
      },
    ],
    outputMarkdown: `# Bộ 10 từ khóa SEO: Villa Đà Nẵng (Demo)

> Bản báo cáo được điều phối mô phỏng bởi **Boss → SEO → Content → IT Bear**.

## 1. Nhóm từ khóa đặt phòng & vị trí (Transactional)
- **thuê villa đà nẵng gần biển mỹ khê** — *Intent:* Tìm chỗ ở sát biển, ưu tiên landing page danh sách phòng có giá.
- **villa đà nẵng có hồ bơi riêng giá tốt** — *Intent:* So sánh giá và tiện ích hồ bơi riêng cho kỳ nghỉ cuối tuần.
- **thuê villa đà nẵng nguyên căn theo đêm** — *Intent:* Đặt nguyên căn linh hoạt số đêm, cần bảng chính sách nhận/trả phòng.
- **villa sơn trà đà nẵng view biển** — *Intent:* Khám phá khu vực yên tĩnh gần bán đảo Sơn Trà.

## 2. Nhóm khách đoàn & gia đình (Commercial Investigation)
- **villa đà nẵng cho 10 người có bếp nướng bbq** — *Intent:* Nhóm bạn/gia đình muốn tự tổ chức tiệc ngoài trời.
- **villa đà nẵng 4 phòng ngủ gần trung tâm** — *Intent:* Gia đình nhiều thế hệ ưu tiên di chuyển thuận tiện.
- **villa hội an kết hợp đà nẵng nghỉ dưỡng** — *Intent:* Lên lịch trình nghỉ dưỡng liên tuyến 3 ngày 2 đêm.

## 3. Nhóm thông tin & so sánh (Informational)
- **kinh nghiệm thuê villa đà nẵng tránh phát sinh chi phí** — *Intent:* Checklist kiểm tra điện nước, phụ thu và hợp đồng cọc.
- **nên thuê khách sạn hay villa ở đà nẵng** — *Intent:* Bài so sánh theo số người và ngân sách.
- **thời điểm đẹp nhất đi nghỉ dưỡng villa đà nẵng** — *Intent:* Tư vấn mùa khô, săn ưu đãi đặt sớm.

## 4. Gợi ý kỹ thuật & cấu trúc URL từ IT Bear
- URL danh mục chính: \`/villa-da-nang/\`
- URL lọc theo nhóm người: \`/villa-da-nang/cho-nhom-10-nguoi/\`
- URL bài hướng dẫn: \`/cam-nang/kinh-nghiem-thue-villa-da-nang/\`

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Thuê villa Đà Nẵng cho 10 người nên chọn khu vực nào?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Khu vực gần biển Mỹ Khê hoặc An Thượng thuận tiện ăn uống, tắm biển và di chuyển vào trung tâm."
      }
    }
  ]
}
\`\`\`

## 5. Góc nội dung mạng xã hội (Content Bear)
1. **Carousel 5 ảnh:** *4 tiêu chí kiểm tra nhanh trước khi chuyển cọc villa Đà Nẵng*.
2. **Video ngắn 20 giây:** So sánh chi phí chia đầu người khi ở villa nguyên căn vs đặt lẻ 5 phòng khách sạn.
3. **CTA gợi ý:** *"Nhắn số lượng thành viên và ngày đi để team lọc giúp 3 căn trống đẹp nhất."*`,
  },
  {
    id: 'launch-bakery',
    emoji: '🧁',
    shortTitle: 'Ra mắt tiệm bánh pastel',
    title: 'Kế hoạch ra mắt tiệm bánh ngọt tông Pastel',
    prompt: 'Lên kế hoạch truyền thông ra mắt tiệm bánh ngọt nhỏ mang phong cách ấm cúng pastel.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Họp kickoff nhanh',
        bubbleText: 'Cả team brainstorm tiệm bánh pastel nào!',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Mục tiêu: Thu hút 500 khách ghé trải nghiệm trong 2 tuần khai trương với ngân sách tối ưu và hình ảnh thương hiệu đồng bộ.',
      },
      {
        agentId: 'content',
        stepLabel: 'Ý tưởng storytelling',
        bubbleText: 'Đề xuất slogan: "Chạm nhẹ vị ngọt êm"',
        bubbleTone: 'working',
        delayMs: 2500,
        logText:
          'Đã chốt chuỗi nội dung 7 ngày đếm ngược: hậu trường đánh kem buổi sáng, bảng màu pastel thương hiệu và mini-story về từng loại bánh chủ đạo.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Tối ưu Local SEO',
        bubbleText: 'Bổ sung từ khóa Google Maps & review!',
        bubbleTone: 'working',
        delayMs: 2500,
        logText:
          'Đã tối ưu danh mục Google Business Profile, bộ từ khóa địa phương ("tiệm bánh pastel gần đây", "bánh sinh nhật ít ngọt") và mẫu QR xin đánh giá tại quầy.',
      },
      {
        agentId: 'it',
        stepLabel: 'Landing Page đặt bánh',
        bubbleText: 'Dựng menu số & form đặt trước nhẹ gọn!',
        bubbleTone: 'working',
        delayMs: 2300,
        logText:
          'Đã lên khung menu trực tuyến tải nhanh trên điện thoại kèm nút đặt giữ bánh theo khung giờ để tránh quá tải ngày khai trương.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Hoàn tất kế hoạch',
        bubbleText: 'Lộ trình 2 tuần đã sẵn sàng 🧁',
        bubbleTone: 'done',
        delayMs: 2100,
        logText:
          'Toàn bộ checklist ra mắt, slogan, góc quay TikTok và cấu trúc menu số đã được đóng gói trong tab Kết quả.',
      },
    ],
    outputMarkdown: `# Kế hoạch ra mắt tiệm bánh ngọt Pastel (Demo)

## 1. Định vị & Thông điệp chính
- **Phong cách:** Ấm cúng, nhẹ nhàng, tối giản (tông kem, hồng phấn, xanh bạc hà).
- **Slogan gợi ý:** *"Chạm nhẹ vị ngọt êm — Tiệm bánh nhỏ cho ngày thật dịu."*
- **Dòng bánh mũi nhọn:** Bánh kem sữa tươi ít ngọt, bánh su giòn nhân matcha và bánh cuộn mật ong.

## 2. Lịch nội dung 7 ngày đếm ngược (Content Bear)
- **Ngày 1–2:** Ảnh cận cảnh bột, bơ, góc cửa sổ nắng sáng và bảng màu tiệm.
- **Ngày 3–4:** Video ngắn hậu trường nướng mẻ bánh đầu tiên (âm thanh ASMR nhẹ).
- **Ngày 5–6:** Giới thiệu 3 combo khai trương kèm mức giá rõ ràng.
- **Ngày 7 (Khai trương):** Check-in tặng kèm 1 cookie nhỏ hoặc sticker gấu pastel.

## 3. Tối ưu tìm kiếm địa phương (SEO Bear)
- Cập nhật đầy đủ giờ mở cửa, bản đồ, hình ảnh mặt tiền và ảnh menu trên **Google Business Profile**.
- Đặt thẻ QR xinh xắn tại quầy thu ngân để khách dễ để lại cảm nhận thực tế kèm ảnh.
- Tối ưu các cụm từ khóa: *tiệm bánh ít ngọt*, *bánh sinh nhật tông pastel*, *đặt bánh theo yêu cầu*.

## 4. Trang menu & đặt bánh nhanh (IT Bear)
- Sử dụng trang 1 cuộn (single-page) nhẹ gọn cho khách bấm từ bio Instagram/TikTok.
- Hiển thị rõ 3 thông tin mỗi mẫu: **kích thước — vị cốt bánh — thời gian đặt trước tối thiểu**.
- Tích hợp nút gửi đơn nhanh qua Zalo/Messenger kèm sẵn nội dung mẫu để tiết kiệm thời gian tư vấn.`,
  },
  {
    id: 'github-readme',
    emoji: '🚀',
    shortTitle: 'Chiến lược mở repo GitHub',
    title: 'Checklist ra mắt repo Open-Source thu hút Star',
    prompt: 'Xây dựng checklist ra mắt dự án open-source dễ thương trên GitHub để thu hút lập trình viên.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Lên kế hoạch launch',
        bubbleText: 'Cùng chuẩn bị màn debut thật chỉn chu!',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Để một dự án mã nguồn mở gây ấn tượng trong 10 giây đầu tiên, mình cần ảnh GIF trực quan, hướng dẫn chạy nhanh và demo miễn phí không rào cản.',
      },
      {
        agentId: 'it',
        stepLabel: 'Kiểm tra DX & Demo',
        bubbleText: 'Đảm bảo npm run dev chạy mượt ngay!',
        bubbleTone: 'working',
        delayMs: 2400,
        logText:
          'Đã chốt checklist kỹ thuật: không yêu cầu cài engine nặng, có file .env.example sạch, có nút tắt UI (phím H) để quay GIF sắc nét và deploy bản demo tĩnh.',
      },
      {
        agentId: 'content',
        stepLabel: 'Viết README lôi cuốn',
        bubbleText: 'Đặt GIF demo ngay dưới tiêu đề nhé!',
        bubbleTone: 'working',
        delayMs: 2400,
        logText:
          'Đã thiết kế cấu trúc README gọn gàng: Logo + tagline 1 dòng → GIF demo → Điểm nổi bật → Chạy thử trong 3 lệnh → Lộ trình đóng góp (Good First Issues).',
      },
      {
        agentId: 'seo',
        stepLabel: 'Tối ưu GitHub Topics',
        bubbleText: 'Gắn đủ tag Three.js, React, AI Agents!',
        bubbleTone: 'working',
        delayMs: 2200,
        logText:
          'Đã đề xuất bộ GitHub Topics và khung bài đăng ngắn chia sẻ lên cộng đồng frontend/AI để tăng khả năng khám phá tự nhiên.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Chốt checklist',
        bubbleText: 'Sẵn sàng lên sóng GitHub rồi 🚀',
        bubbleTone: 'done',
        delayMs: 2000,
        logText:
          'Bản hướng dẫn ra mắt repo đã sẵn sàng trong khung Kết quả. Bạn có thể dùng làm mẫu chuẩn khi sang Giai đoạn 5!',
      },
    ],
    outputMarkdown: `# Checklist ra mắt Repo Open-Source thu hút Star (Demo)

## 1. 10 giây đầu tiên trên trang GitHub (Content Bear)
- **Tên dự án + Tagline:** Ngắn gọn, nêu rõ lợi ích (*chạy trực tiếp trên trình duyệt, không cài phần mềm nặng*).
- **Ảnh GIF đầu trang:** Quay cảnh các bé gấu đi lại, gõ phím, ra sofa ngủ (~8–12 giây, dung lượng dưới 5 MB để tải nhanh).
- **Huy hiệu gọn gàng:** License MIT, Live Demo link, Node version và React Three Fiber.

## 2. Trải nghiệm chạy thử (IT Bear)
- **Zero-Setup Demo:** Có chế độ giả lập miễn phí để người xem bấm chơi ngay trên Vercel/GitHub Pages.
- **Khởi chạy 3 bước:** \`git clone\` → \`npm install\` → \`npm run dev\`.
- **File \`.env.example\` rõ ràng:** Tuyệt đối không commit API key thật lên repository.
- **Issue thân thiện:** Gắn nhãn \`good first issue\` cho 3–5 ý tưởng nhỏ (thêm chậu cây, thêm phụ kiện mũ cho gấu, thêm kịch bản demo mới).

## 3. GitHub Topics & Kênh lan tỏa (SEO Bear)
- **Topics gợi ý:** \`threejs\`, \`react-three-fiber\`, \`ai-agents\`, \`multi-agent\`, \`cozy-office\`, \`typescript\`, \`vite\`, \`tailwindcss\`.
- **Kênh giới thiệu:** Chia sẻ ngắn gọn kèm video/GIF quay mượt trong các hội nhóm lập trình WebGL, Frontend Việt Nam, Reddit (\`r/threejs\`, \`r/webdev\`) và Product Hunt.

## 4. Mẫu câu mô tả ngắn cho repo
> *"Cozy Bear Office — A cute 3D isometric AI office in your browser with Auto Life bears, speech bubbles & single-key multi-agent orchestration."*`,
  },
];

export function matchScenarioForPrompt(prompt: string): MockScenario {
  const lower = prompt.toLowerCase();
  if (
    lower.includes('villa') ||
    lower.includes('seo') ||
    lower.includes('từ khóa') ||
    lower.includes('tu khoa') ||
    lower.includes('đà nẵng') ||
    lower.includes('du lịch')
  ) {
    return MOCK_SCENARIOS[0];
  }
  if (
    lower.includes('bánh') ||
    lower.includes('quán') ||
    lower.includes('tiệm') ||
    lower.includes('khai trương') ||
    lower.includes('thương hiệu') ||
    lower.includes('cafe')
  ) {
    return MOCK_SCENARIOS[1];
  }
  if (
    lower.includes('github') ||
    lower.includes('repo') ||
    lower.includes('code') ||
    lower.includes('open source') ||
    lower.includes('readme')
  ) {
    return MOCK_SCENARIOS[2];
  }
  // Mặc định trả về kịch bản SEO nhưng cá nhân hóa tiêu đề theo prompt của người dùng
  return MOCK_SCENARIOS[0];
}