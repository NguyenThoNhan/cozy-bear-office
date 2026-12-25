import type { AgentId } from '../config/agents';

export type BubbleTone = 'thinking' | 'working' | 'done' | 'chat';
export type DispatchTarget = 'all' | 'seo' | 'content' | 'it';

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
  target: DispatchTarget;
  emoji: string;
  shortTitle: string;
  title: string;
  prompt: string;
  steps: ScenarioStep[];
  outputMarkdown: string;
}

export const MOCK_SCENARIOS: MockScenario[] = [
  // 1. ALL TEAM — SEO Villa Đà Nẵng
  {
    id: 'seo-villa-danang',
    target: 'all',
    emoji: '🏖️',
    shortTitle: 'Villa Đà Nẵng (All)',
    title: 'Bộ từ khóa SEO Villa Đà Nẵng (All Team)',
    prompt:
      'Nghiên cứu bộ 10 từ khóa SEO về villa Đà Nẵng không trùng intent và đề xuất dàn ý bài viết.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Họp nhanh All Team',
        bubbleText: 'All Team ra bàn tròn nhận brief villa nhé! 📢',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Boss Bear triệu tập cả phòng tại bàn họp: giao SEO Bear lọc intent, Content Bear viết hook và IT Bear chuẩn bị Schema FAQPage.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Nhóm Search Intent',
        bubbleText: 'Đang lọc 10 từ khóa sạch intent...',
        bubbleTone: 'working',
        delayMs: 3200,
        logText:
          'Đã tách 10 từ khóa thành 3 nhóm rõ ràng: Đặt phòng sát biển, Gia đình/Nhóm lớn BBQ và Cẩm nang kinh nghiệm thuê villa.',
      },
      {
        agentId: 'content',
        stepLabel: 'Soạn tiêu đề & CTA',
        bubbleText: 'Xong khung bài & góc quay Reels 20s!',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Đã chuẩn bị tiêu đề chuẩn CTR, 3 góc nội dung mạng xã hội và lời kêu gọi nhắn tin lọc phòng trống nhanh.',
      },
      {
        agentId: 'it',
        stepLabel: 'Tạo Slug & Schema',
        bubbleText: 'Chốt cấu trúc URL & JSON-LD FAQPage!',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Đã thiết kế cây URL không trùng lặp canonical và đoạn mã Schema FAQPage giúp tăng diện tích hiển thị trên Google.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Tổng hợp bàn giao',
        bubbleText: 'Xong rồi! Mở khung Kết quả xem nhé ✨',
        bubbleTone: 'done',
        delayMs: 2400,
        logText:
          'Toàn bộ báo cáo từ 4 bé gấu đã hoàn tất và sẵn sàng tải xuống dạng Markdown.',
      },
    ],
    outputMarkdown: `# Bộ 10 từ khóa SEO: Villa Đà Nẵng (All Team)

> Điều phối bởi **Boss Bear → SEO → Content → IT Bear**.

## 1. Nhóm đặt phòng & vị trí (Transactional)
- **thuê villa đà nẵng gần biển mỹ khê** — Trang danh sách phòng có giá minh bạch.
- **villa đà nẵng có hồ bơi riêng giá tốt** — So sánh giá và ảnh thực tế hồ bơi.
- **thuê villa đà nẵng nguyên căn theo đêm** — Chính sách nhận/trả phòng rõ ràng.
- **villa sơn trà đà nẵng view biển** — Trải nghiệm nghỉ dưỡng yên tĩnh.

## 2. Nhóm khách đoàn & gia đình (Commercial)
- **villa đà nẵng cho 10 người có bếp nướng bbq** — Phù hợp nhóm bạn cuối tuần.
- **villa đà nẵng 4 phòng ngủ gần trung tâm** — Thuận tiện cho gia đình nhiều thế hệ.
- **villa hội an kết hợp đà nẵng nghỉ dưỡng** — Gợi ý lịch trình 3 ngày 2 đêm.

## 3. Nhóm thông tin (Informational)
- **kinh nghiệm thuê villa đà nẵng tránh phát sinh chi phí** — Checklist kiểm tra cọc và phụ thu.
- **nên thuê khách sạn hay villa ở đà nẵng** — So sánh chi phí chia đầu người.
- **thời điểm đẹp nhất đi nghỉ dưỡng villa đà nẵng** — Săn giá tốt mùa đẹp.

## 4. Cấu trúc URL & Schema từ IT Bear
- \`/villa-da-nang/\`
- \`/villa-da-nang/nhom-10-nguoi/\`
- \`/cam-nang/kinh-nghiem-thue-villa-da-nang/\`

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
        "text": "Khu vực gần biển Mỹ Khê hoặc An Thượng thuận tiện ăn uống và di chuyển."
      }
    }
  ]
}
\`\`\``,
  },

  // 2. ALL TEAM — Ra mắt tiệm bánh ngọt pastel
  {
    id: 'launch-bakery',
    target: 'all',
    emoji: '🧁',
    shortTitle: 'Tiệm bánh Pastel (All)',
    title: 'Kế hoạch ra mắt tiệm bánh ngọt Pastel (All Team)',
    prompt:
      'Lên kế hoạch truyền thông ra mắt tiệm bánh ngọt nhỏ mang phong cách ấm cúng pastel.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Kickoff bàn tròn',
        bubbleText: 'Cả team họp nhanh dự án tiệm bánh nhé! 🧁',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Mục tiêu: Thu hút 500 khách trải nghiệm trong 2 tuần khai trương với nhận diện tông kem – hồng – bạc hà đồng bộ.',
      },
      {
        agentId: 'content',
        stepLabel: 'Ý tưởng storytelling',
        bubbleText: 'Slogan: "Chạm nhẹ vị ngọt êm" ✨',
        bubbleTone: 'working',
        delayMs: 3200,
        logText:
          'Đã chốt chuỗi nội dung 7 ngày đếm ngược: hậu trường nướng bánh ASMR, bảng màu thương hiệu và câu chuyện 3 vị bánh chủ đạo.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Tối ưu Local SEO',
        bubbleText: 'Tối ưu Google Maps & QR review tại quầy!',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Hoàn thiện danh mục Google Business Profile, bộ từ khóa "tiệm bánh ít ngọt gần đây" và ưu đãi check-in nhận cookie.',
      },
      {
        agentId: 'it',
        stepLabel: 'Menu số đặt trước',
        bubbleText: 'Dựng menu 1 trang đặt bánh theo khung giờ!',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Thiết kế trang menu mobile siêu nhẹ gắn link bio kèm mẫu nhắn Zalo đặt bánh giúp giảm quá tải ngày khai trương.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Chốt lộ trình',
        bubbleText: 'Kế hoạch 2 tuần đã sẵn sàng 🧁',
        bubbleTone: 'done',
        delayMs: 2400,
        logText:
          'Bản kế hoạch ra mắt tiệm bánh pastel đã được tổng hợp đầy đủ trong khung Kết quả.',
      },
    ],
    outputMarkdown: `# Kế hoạch ra mắt tiệm bánh ngọt Pastel

## 1. Định vị & Thông điệp (Content Bear)
- **Slogan:** *"Chạm nhẹ vị ngọt êm — Tiệm bánh nhỏ cho ngày thật dịu."*
- **Dòng bánh mũi nhọn:** Bánh kem sữa tươi ít ngọt, bánh su giòn matcha và bánh cuộn mật ong.
- **Lịch 7 ngày đếm ngược:** Ngày 1–2 ảnh góc nắng sáng → Ngày 3–4 video ASMR nướng mẻ bánh đầu → Ngày 5–6 công bố combo → Ngày 7 tặng sticker gấu pastel.

## 2. Tăng trưởng địa phương (SEO Bear)
- Hoàn thiện ảnh mặt tiền, thực đơn và giờ mở cửa trên **Google Business Profile**.
- Đặt thẻ QR tông pastel tại quầy để khách quét đánh giá 5 sao kèm ảnh bánh.

## 3. Trang Menu số & Đặt giữ bánh (IT Bear)
- Trang 1 cuộn tối ưu tốc độ di động gắn trực tiếp trên bio TikTok/Instagram.
- Hiển thị rõ 3 trường: **kích thước — cốt bánh — thời gian đặt trước** cùng nút gửi đơn nhanh.`,
  },

  // 3. ALL TEAM — Ra mắt Repo Open-Source
  {
    id: 'github-readme',
    target: 'all',
    emoji: '🚀',
    shortTitle: 'Repo GitHub (All)',
    title: 'Checklist ra mắt Repo Open-Source thu hút Star',
    prompt:
      'Xây dựng checklist ra mắt dự án open-source dễ thương trên GitHub để thu hút lập trình viên.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Họp kế hoạch Launch',
        bubbleText: 'Cả nhà họp chuẩn bị lên sóng GitHub nào! 🚀',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Boss Bear chốt mục tiêu: gây ấn tượng trong 10 giây đầu tiên bằng ảnh GIF mượt, demo 0-setup và README gọn gàng.',
      },
      {
        agentId: 'it',
        stepLabel: 'Tối ưu DX & Demo',
        bubbleText: 'Đảm bảo npm run dev chạy mượt & phím H ẩn UI!',
        bubbleTone: 'working',
        delayMs: 3200,
        logText:
          'Chốt checklist kỹ thuật: không cài phần mềm game nặng, có .env.example sạch, tích hợp phím tắt ẩn UI quay GIF và deploy Vercel.',
      },
      {
        agentId: 'content',
        stepLabel: 'Cấu trúc README',
        bubbleText: 'Đặt GIF gấu đi lại ngay dưới tiêu đề nhé!',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Lên khung README dễ đọc: Logo + Tagline 1 dòng → GIF demo → Điểm nổi bật → Chạy thử 3 lệnh → Good First Issues.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Topics & Lan tỏa',
        bubbleText: 'Gắn đủ tag threejs, react, ai-agents!',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Đề xuất bộ GitHub Topics chuẩn và kế hoạch chia sẻ bài giới thiệu ngắn tại các cộng đồng Frontend & WebGL.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Hoàn tất checklist',
        bubbleText: 'Sẵn sàng gom Star trên GitHub rồi ✨',
        bubbleTone: 'done',
        delayMs: 2400,
        logText:
          'Checklist launch open-source đã hoàn chỉnh trong tab Kết quả.',
      },
    ],
    outputMarkdown: `# Checklist ra mắt Repo Open-Source thu hút Star

## 1. 10 giây đầu tiên trên README (Content Bear)
- **Tagline 1 dòng:** Nêu ngay lợi ích — chạy trực tiếp trên trình duyệt, không cài engine nặng.
- **Ảnh GIF đầu trang:** Quay cảnh gấu đi lại, gõ phím, ngủ sofa (~8–12s, dưới 5 MB).

## 2. Trải nghiệm chạy thử không rào cản (IT Bear)
- **Live Demo miễn phí:** Có Demo Mode sẵn kịch bản để xem ngay mà không cần API Key.
- **3 lệnh khởi chạy:** \`git clone\` → \`npm install\` → \`npm run dev\`.
- **Bảo mật key:** Có \`.env.example\`, tuyệt đối không commit key thật.

## 3. Khám phá & Cộng đồng (SEO Bear)
- **GitHub Topics:** \`threejs\`, \`react-three-fiber\`, \`ai-agents\`, \`multi-agent\`, \`typescript\`, \`vite\`.
- **Kênh chia sẻ:** Cộng đồng Frontend/AI, Reddit (\`r/threejs\`, \`r/webdev\`) kèm GIF trực quan.`,
  },

  // 4. 1-1 SEO BEAR — Boss đi thẳng tới bàn SEO giao việc
  {
    id: 'seo-audit-shop',
    target: 'seo',
    emoji: '🔍',
    shortTitle: 'Giao riêng SEO Bear',
    title: 'Kế hoạch Audit SEO & Từ khóa Shop Mỹ Phẩm Thiên Nhiên',
    prompt:
      'Giao riêng SEO Bear lập checklist audit SEO on-page và bộ từ khóa cho shop mỹ phẩm thiên nhiên.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Boss tới bàn SEO',
        bubbleText: 'SEO Bear ơi, xử lý giúp anh job mỹ phẩm này nhé!',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Boss Bear đi thẳng tới bàn SEO Bear bàn giao brief ngắn: cần bộ từ khóa chuyển đổi cao và checklist tối ưu trang sản phẩm.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Phân loại từ khóa',
        bubbleText: 'Rõ ạ! Em lọc ngay nhóm từ khóa chuyển đổi 🔍',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'SEO Bear đã phân nhóm từ khóa theo vấn đề da (da nhạy cảm, cấp ẩm thiên nhiên, sữa rửa mặt dịu nhẹ) tránh ăn thịt từ khóa.',
      },
      {
        agentId: 'seo',
        stepLabel: 'Chốt Checklist On-Page',
        bubbleText: 'Xong checklist Title, Alt ảnh & Internal Link!',
        bubbleTone: 'working',
        delayMs: 2600,
        logText:
          'Hoàn tất checklist 6 điểm ưu tiên cho trang danh mục và trang chi tiết sản phẩm giúp Google index nhanh hơn.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Boss duyệt bài',
        bubbleText: 'Chuẩn chỉnh lắm SEO Bear! Chốt báo cáo ✨',
        bubbleTone: 'done',
        delayMs: 2200,
        logText:
          'Boss Bear nghiệm thu ngay tại bàn và xuất báo cáo SEO chi tiết.',
      },
    ],
    outputMarkdown: `# Checklist Audit SEO: Shop Mỹ Phẩm Thiên Nhiên (SEO Bear)

> Giao việc trực tiếp 1-1: **Boss Bear → SEO Bear**.

## 1. Nhóm từ khóa chuyển đổi ưu tiên
- **sữa rửa mặt thiên nhiên cho da nhạy cảm** — Đánh thẳng vào trang danh mục có bộ lọc.
- **son dưỡng không chì thành phần hữu cơ** — Tập trung bảng thành phần minh bạch và ảnh review.
- **kem dưỡng ẩm lành tính cho bà bầu** — Cần mục giải đáp câu hỏi thường gặp (FAQ) uy tín.

## 2. Checklist On-Page 6 điểm làm ngay
1. **Title chuẩn 55–60 ký tự:** Đặt từ khóa chính ở đầu + lợi ích nổi bật (VD: *Dịu nhẹ, không hương liệu*).
2. **Thẻ H1 duy nhất** khớp ý định tìm kiếm, H2 chia rõ *Thành phần — Công dụng — Cách dùng*.
3. **Nén ảnh WebP & điền Alt text** mô tả thật công dụng sản phẩm.
4. **Internal Link thông minh:** Nối từ bài blog chăm sóc da về đúng sản phẩm giải quyết vấn đề đó.
5. **Dữ liệu có cấu trúc Product:** Bổ sung giá bán, tình trạng còn hàng và điểm đánh giá.
6. **Xử lý lọc trùng lặp:** Gắn thẻ canonical về URL danh mục gốc cho các bộ lọc giá/dung tích.`,
  },

  // 5. 1-1 CONTENT BEAR — Boss đi thẳng tới bàn Content giao việc
  {
    id: 'content-viral-reels',
    target: 'content',
    emoji: '✍️',
    shortTitle: 'Giao riêng Content Bear',
    title: 'Kịch bản 3 Video Reels / TikTok 30s cho Quán Cà Phê Sách',
    prompt:
      'Giao riêng Content Bear viết kịch bản 3 video ngắn 30 giây phong cách ấm cúng cho quán cà phê sách.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Boss tới bàn Content',
        bubbleText: 'Content Bear ơi, lên gấp 3 kịch bản Reels 30s nhé!',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Boss Bear qua tận bàn Content Bear đặt hàng 3 kịch bản video ngắn nhẹ nhàng, dễ quay bằng điện thoại cho quán cà phê sách.',
      },
      {
        agentId: 'content',
        stepLabel: 'Viết Hook 3 giây đầu',
        bubbleText: 'Nhận luôn! Em chốt 3 hook chữa lành cực êm ✍️',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'Content Bear xây dựng 3 góc quay giữ chân người xem trong 3 giây đầu: âm thanh pha chế, góc mưa bên cửa sổ và cuốn sách gợi mở.',
      },
      {
        agentId: 'content',
        stepLabel: 'Hoàn thiện lời thoại',
        bubbleText: 'Xong phân cảnh từng giây & caption đăng bài!',
        bubbleTone: 'working',
        delayMs: 2600,
        logText:
          'Đã hoàn chỉnh timeline 0s–30s, gợi ý nhạc nền lo-fi và lời kêu gọi lưu địa chỉ cuối tuần.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Boss duyệt kịch bản',
        bubbleText: 'Đọc mà muốn ra quán ngồi liền! Quá đỉnh ✨',
        bubbleTone: 'done',
        delayMs: 2200,
        logText:
          'Boss Bear chốt 3 kịch bản Reels và xuất file Markdown để team quay dựng ngay.',
      },
    ],
    outputMarkdown: `# 3 Kịch bản Video Ngắn 30s: Quán Cà Phê Sách (Content Bear)

> Giao việc trực tiếp 1-1: **Boss Bear → Content Bear**.

## Video 1: “Góc trốn deadline không ai gọi tên”
- **0–3s (Hook):** Cận cảnh ly matcha đổ đá lách tách + chữ màn hình: *"Một góc yên tĩnh để trốn cả thế giới chiều cuối tuần."*
- **4–18s (Diễn biến):** Lướt chậm qua kệ sách gỗ, ánh nắng xiên qua rèm, bàn làm việc có sẵn ổ cắm.
- **19–30s (CTA):** Trang sách khép nhẹ + *"Lưu lại để chủ nhật này ghé thử nhé."*

## Video 2: “ASMR 15 giây pha cà phê buổi sáng”
- **0–3s:** Tiếng xay hạt và tiếng máy espresso chạy (không nhạc nền).
- **4–22s:** Quay tốc độ bình thường quá trình đánh bọt sữa mịn và đặt bánh croissant ra đĩa.
- **23–30s:** Nhạc lo-fi nổi nhẹ + *"Sáng nay bạn chọn năng lượng ngọt dịu hay đậm đà?"*

## Video 3: “Bốc ngẫu nhiên 1 trang sách cho hôm nay”
- **0–4s:** Bàn tay lật ngẫu nhiên một cuốn sách đặt sẵn trên bàn gỗ.
- **5–24s:** Trích dẫn 1 câu hay về sự chậm lại trong cuộc sống.
- **25–30s:** *"Comment 1 con số để tụi mình gửi bạn câu nhắn từ kệ sách của quán nhé."*`,
  },

  // 6. 1-1 IT BEAR — Boss đi thẳng tới bàn IT giao việc
  {
    id: 'it-landing-perf',
    target: 'it',
    emoji: '⚡',
    shortTitle: 'Giao riêng IT Bear',
    title: 'Kế hoạch tối ưu hiệu năng Web React & Three.js đạt 60fps',
    prompt:
      'Giao riêng IT Bear lập checklist tối ưu tốc độ tải trang và FPS cho web 3D React Three Fiber.',
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Boss tới bàn IT',
        bubbleText: 'IT Bear ơi, tối ưu giúp anh web 3D chạy mượt 60fps!',
        bubbleTone: 'thinking',
        delayMs: 300,
        logText:
          'Boss Bear đi qua bàn IT Bear yêu cầu rà soát nút thắt hiệu năng để ứng dụng 3D trên trình duyệt chạy mát máy và mở trang nhanh.',
      },
      {
        agentId: 'it',
        stepLabel: 'Rà soát Render & State',
        bubbleText: 'Ok sếp! Em tách hết tọa độ khỏi React state ⚡',
        bubbleTone: 'working',
        delayMs: 2800,
        logText:
          'IT Bear kiểm tra vòng lặp useFrame: đề xuất dùng useRef cho chuyển động mỗi khung hình và selector Zustand theo phút thay vì mỗi frame.',
      },
      {
        agentId: 'it',
        stepLabel: 'Tối ưu Bundle & Shadow',
        bubbleText: 'Xong checklist PCFShadowMap & tách chunk Vite!',
        bubbleTone: 'working',
        delayMs: 2600,
        logText:
          'Hoàn thiện cấu hình đóng gói Vite, giới hạn kích thước shadow-map và tối ưu số lượng thẻ DOM overlay trên Canvas.',
      },
      {
        agentId: 'boss',
        stepLabel: 'Boss nghiệm thu',
        bubbleText: 'Mượt như nhung luôn IT Bear! Chốt nhé 🚀',
        bubbleTone: 'done',
        delayMs: 2200,
        logText:
          'Boss Bear nghiệm thu checklist kỹ thuật và lưu vào khung Kết quả.',
      },
    ],
    outputMarkdown: `# Checklist tối ưu Web 3D React Three Fiber (IT Bear)

> Giao việc trực tiếp 1-1: **Boss Bear → IT Bear**.

## 1. Giữ vòng lặp 60fps ổn định
- **Không gọi \`setState\` trong \`useFrame\`:** Cập nhật vị trí/góc xoay trực tiếp qua \`ref.current.position\`.
- **Tách selector Zustand:** Chỉ đăng ký phần dữ liệu thực sự thay đổi (VD: \`Math.floor(virtualMinutes)\` thay vì số thực tăng mỗi frame).
- **Cố định object cấu hình Canvas:** Đưa \`camera\`, \`gl\`, \`style\` ra hằng số ngoài component.

## 2. Tối ưu ánh sáng, bóng & DOM Overlay
- Dùng \`THREE.PCFShadowMap\` và giới hạn vùng \`shadow-camera\` ôm sát căn phòng để bóng nét mà không tốn GPU.
- Gom nhãn tên và bong bóng thoại vào **1 thẻ \`<Html>\` duy nhất** cho mỗi nhân vật, bỏ \`distanceFactor\` trên \`OrthographicCamera\`.

## 3. Tối ưu tốc độ tải trang (Vite Build)
\`\`\`ts
// Gợi ý cấu hình vite.config.ts tách riêng thư viện 3D
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        three: ['three', '@react-three/fiber', '@react-three/drei'],
      },
    },
  },
}
\`\`\``,
  },
];

export function matchScenarioForPrompt(
  prompt: string,
  target: DispatchTarget
): MockScenario {
  if (target !== 'all') {
    const targeted = MOCK_SCENARIOS.find((s) => s.target === target);
    if (targeted) return targeted;
  }

  const lower = prompt.toLowerCase();
  if (
    lower.includes('mỹ phẩm') ||
    lower.includes('audit') ||
    lower.includes('on-page')
  ) {
    return MOCK_SCENARIOS[3];
  }
  if (
    lower.includes('reels') ||
    lower.includes('tiktok') ||
    lower.includes('video') ||
    lower.includes('kịch bản')
  ) {
    return MOCK_SCENARIOS[4];
  }
  if (
    lower.includes('fps') ||
    lower.includes('tối ưu') ||
    lower.includes('react') ||
    lower.includes('three')
  ) {
    return MOCK_SCENARIOS[5];
  }
  if (
    lower.includes('bánh') ||
    lower.includes('tiệm') ||
    lower.includes('khai trương')
  ) {
    return MOCK_SCENARIOS[1];
  }
  if (
    lower.includes('github') ||
    lower.includes('repo') ||
    lower.includes('open source') ||
    lower.includes('readme')
  ) {
    return MOCK_SCENARIOS[2];
  }
  return MOCK_SCENARIOS[0];
}