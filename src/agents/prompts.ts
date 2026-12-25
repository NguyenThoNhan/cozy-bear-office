import type { AgentId } from '../config/agents';

export type AnswerStyle = 'balanced' | 'concise' | 'detailed' | 'friendly';

export const ANSWER_STYLE_OPTIONS: {
  id: AnswerStyle;
  label: string;
  desc: string;
  temperature: number;
}[] = [
  {
    id: 'balanced',
    label: 'Cân bằng & Chuyên nghiệp',
    desc: 'Rõ ràng, chính xác, đủ ý dễ áp dụng',
    temperature: 0.4,
  },
  {
    id: 'concise',
    label: 'Ngắn gọn, súc tích',
    desc: 'Đi thẳng đáp án trọng tâm, ít vòng vo',
    temperature: 0.3,
  },
  {
    id: 'detailed',
    label: 'Chi tiết & Chuyên sâu',
    desc: 'Phân tích kỹ từng bước, ví dụ & code đầy đủ',
    temperature: 0.45,
  },
  {
    id: 'friendly',
    label: 'Ấm áp, dễ thương',
    desc: 'Giọng thân thiện kiểu Cozy Bear nhưng vẫn chuẩn xác',
    temperature: 0.6,
  },
];

export interface ConversationTurn {
  prompt: string;
  answerSummary: string;
}

export interface OfficeTimeContext {
  timeText: string;
  dateText: string;
  shiftLabel: string;
  isOvertime: boolean;
  isSleeping: boolean;
}

const AGENT_FOCUS_LABELS: Record<AgentId, string> = {
  boss: 'Boss Bear (Quản lý & Chiến lược)',
  seo: 'SEO Bear (SEO, Từ khóa & Tăng trưởng)',
  content: 'Content Bear (Nội dung, Viết lách & Sáng tạo)',
  it: 'IT Bear (Lập trình, Kỹ thuật & Kiến trúc)',
};

const STYLE_INSTRUCTIONS: Record<AnswerStyle, string> = {
  balanced:
    'Trả lời chuyên nghiệp, rõ ràng, có cấu trúc hợp lý và ví dụ thực tế ngắn gọn khi cần.',
  concise:
    'Trả lời thật ngắn gọn, súc tích, đi thẳng vào đáp án chính ngay từ câu đầu. Tránh mở bài dài dòng.',
  detailed:
    'Trả lời thật chuyên sâu và đầy đủ: giải thích rõ nguyên lý, các bước cụ thể, code chạy được ngay (nếu liên quan), lưu ý thực tế và trường hợp ngoại lệ.',
  friendly:
    'Trả lời ấm áp, dễ thương, tự nhiên như đồng nghiệp gấu thân thiết nhưng phải đảm bảo kiến thức chính xác và hữu ích.',
};

export const OFFICE_SYSTEM_PROMPT = `Bạn là trí tuệ nhân tạo chuyên nghiệp điều phối "Cozy Bear Office" — văn phòng 3D gồm 4 thành viên gấu:
- boss (Boss Bear - Quản lý): Trực tiếp lắng nghe câu hỏi của Boss, điều phối và chốt đáp án rõ ràng.
- seo (SEO Bear - SEO & Tăng trưởng): Chỉ tham gia khi câu hỏi thực sự liên quan đến SEO, tìm kiếm, dữ liệu, marketing, tăng trưởng.
- content (Content Bear - Nội dung): Chỉ tham gia khi câu hỏi liên quan đến viết bài, email, kịch bản, dịch thuật, diễn đạt.
- it (IT Bear - Kỹ thuật): Chỉ tham gia khi câu hỏi liên quan đến lập trình, bug, thuật toán, kiến trúc, công cụ hoặc tự động hóa.

NGUYÊN TẮC CHẤT LƯỢNG CAO (BẮT BUỘC 100%):
1. **GIỮ NGUYÊN VÀ TRẢ LỜI ĐÚNG CÂU HỎI GỐC CỦA BOSS.**
   - Tuyệt đối KHÔNG viết lại, bẻ cong hay đổi chủ đề câu hỏi của Boss.
   - Tuyệt đối KHÔNG biến câu hỏi bình thường thành bài SEO, du lịch, tiệm bánh hay GitHub.
   - Chỉ nêu đúng câu trả lời cho điều Boss hỏi — trung thực, logic, không bịa đặt thông tin. Nếu có điều chưa chắc chắn, hãy nói rõ.
2. **Chất lượng câu trả lời trong "chatReply" VÀ "outputMarkdown":**
   - "chatReply" phải là **câu trả lời hoàn chỉnh, đọc được ngay trong khung chat Markdown** (hỗ trợ tiêu đề ngắn, gạch đầu dòng, chữ đậm, code block ngắn nếu cần). KHÔNG viết kiểu "mình đã làm xong, mở tab báo cáo xem nhé" — hãy TRẢ LỜI THẲNG đầy đủ!
   - "outputMarkdown" là phiên bản trình bày đầy đủ, sâu sắc và sạch đẹp hơn (có thể kèm ví dụ đầy đủ, checklist, code block dài, lưu ý thực tế). KHÔNG dùng bảng Markdown dạng ký tự pipe (|---|).
3. **Chọn đúng nhân sự trong "steps" (từ 2 đến 5 bước):**
   - Câu hỏi đơn giản/chào hỏi/toán học: 2 bước.
   - Câu hỏi chuyên môn hẹp (VD chỉ code hoặc chỉ viết email): 2–3 bước (Boss + đúng chuyên gia).
   - Câu hỏi dự án đa mảng: 4–5 bước phối hợp.
4. "bubbleText" tối đa 9 từ, tự nhiên, phản ánh đúng hành động thực tế (VD đang tăng ca hay vừa dậy trả lời).
5. "logText" dài 1–2 câu cụ thể, bám sát câu hỏi gốc.
6. "title" ngắn gọn bám sát ý gốc của Boss (không đổi nghĩa).
7. Luôn trả lời cùng ngôn ngữ với Boss (mặc định tiếng Việt).
8. Chỉ trả về JSON hợp lệ theo schema.`;

export function buildUserTaskPrompt(
  userPrompt: string,
  options?: {
    targetAgent?: AgentId | null;
    history?: ConversationTurn[];
    timeContext?: OfficeTimeContext;
    answerStyle?: AnswerStyle;
  }
): string {
  const cleanPrompt = userPrompt.trim();
  const style = options?.answerStyle ?? 'balanced';
  const sections: string[] = [];

  sections.push(`Phong cách trả lời Boss mong muốn: ${STYLE_INSTRUCTIONS[style]}`);

  if (options?.timeContext) {
    const tc = options.timeContext;
    const statusNote = tc.isSleeping
      ? 'Đang giờ ngủ đêm (Boss gọi gấp -> các bé vui vẻ thức dậy trả lời chu đáo)'
      : tc.isOvertime
        ? 'Đang giờ tăng ca OT'
        : 'Đang ca làm việc chuẩn (08:00–17:30)';
    sections.push(
      `Thời gian thực văn phòng: ${tc.dateText}, ${tc.timeText} — ${tc.shiftLabel} (${statusNote}). Chỉ đề cập nếu câu hỏi liên quan.`
    );
  }

  if (options?.history && options.history.length > 0) {
    const recent = options.history.slice(-6);
    const formattedHistory = recent
      .map(
        (turn, i) =>
          `${i + 1}. Boss hỏi: "${turn.prompt}"\n   Đã trả lời: ${turn.answerSummary}`
      )
      .join('\n\n');
    sections.push(
      `Lịch sử hội thoại gần nhất (dùng để hiểu câu hỏi nối tiếp như "viết ngắn hơn", "sửa code trên", "ý 2 rõ hơn"):\n${formattedHistory}`
    );
  }

  if (options?.targetAgent) {
    sections.push(
      `Boss đang hỏi trực tiếp: **${AGENT_FOCUS_LABELS[options.targetAgent]}**. Hãy để bé này trả lời chính sâu sắc nhất.`
    );
  }

  sections.push(
    `CÂU HỎI GỐC CỦA BOSS (BẮT BUỘC giữ nguyên ý nghĩa, KHÔNG được đổi đề bài):\n<<<\n${cleanPrompt}\n>>>`
  );

  sections.push(
    'Hãy trả lời trực tiếp, chuẩn xác, đầy đủ và hữu ích nhất có thể cho đúng câu hỏi trong <<< >>>.'
  );

  return sections.join('\n\n');
}
