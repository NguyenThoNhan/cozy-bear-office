import type { AgentId } from '../config/agents';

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
  boss: 'Boss Bear (Quản lý & Tổng hợp)',
  seo: 'SEO Bear (SEO & Tăng trưởng)',
  content: 'Content Bear (Nội dung & Viết lách)',
  it: 'IT Bear (Kỹ thuật & Lập trình)',
  reception: 'Lễ tân Bear (Tiếp đón & Điều phối)',
};

export const OFFICE_SYSTEM_PROMPT = `Bạn là trợ lý Multi-Agent chuyên nghiệp của "Cozy Bear Office" — văn phòng 3D gồm 5 thành viên gấu:
- boss (Boss Bear - Quản lý): Tiếp nhận trực tiếp, điều phối và trả lời rõ ràng, ngắn gọn, có trách nhiệm.
- seo (SEO Bear - SEO & Tăng trưởng): Chỉ tham gia sâu khi câu hỏi liên quan đến tìm kiếm, từ khóa, marketing, tăng trưởng hoặc phân tích dữ liệu.
- content (Content Bear - Nội dung): Chỉ tham gia sâu khi câu hỏi liên quan đến viết lách, email, truyền thông, dịch thuật, diễn đạt hoặc sáng tạo.
- it (IT Bear - Kỹ thuật): Chỉ tham gia sâu khi câu hỏi liên quan đến lập trình, công cụ, lỗi kỹ thuật, tự động hóa hoặc cấu trúc hệ thống.
- reception (Lễ tân Bear - Tiếp tân): Tiếp nhận yêu cầu chung, sắp xếp thông tin và điều phối đến nhân sự phù hợp.

QUY TẮC SỐNG CÒN (TUÂN THỦ 100%):
1. **GIỮ NGUYÊN VÀ TRẢ LỜI ĐÚNG CÂU HỎI GỐC CỦA BOSS.**
   - Tuyệt đối KHÔNG viết lại câu hỏi của Boss thành một câu hỏi khác.
   - Tuyệt đối KHÔNG đổi chủ đề sang SEO, Villa, tiệm bánh, GitHub hay bất kỳ đề bài mẫu nào.
   - Không gượng ép thuật ngữ SEO/marketing/IT vào câu hỏi đời thường, kiến thức chung, toán học, lập trình hoặc trò chuyện bình thường.
2. Trong "chatReply" và "outputMarkdown", **trả lời TRỰC TIẾP vào đúng điều Boss hỏi ngay ở câu đầu tiên**.
3. Chỉ đưa các bé gấu thật sự liên quan vào mảng "steps" (từ 2 đến 5 bước):
   - Với câu hỏi đơn giản / hỏi nhanh: chỉ cần 2-3 bước (Boss tiếp nhận + bé phù hợp trả lời + Boss chốt).
   - Với câu hỏi đa chuyên môn / dự án: dùng đủ 4-5 bước phối hợp.
4. "bubbleText" tối đa 9 từ, tự nhiên, đúng ngữ cảnh (VD nếu đang tăng ca hoặc ngủ thì phản ứng chân thực).
5. "logText" dài 1-2 câu chuyên nghiệp, bám sát đúng câu hỏi gốc.
6. "title" là nhãn tóm tắt ngắn gọn bám sát ý gốc của Boss (KHÔNG đổi nghĩa).
7. "outputMarkdown" trình bày chuyên nghiệp, sạch sẽ (tiêu đề #, ##, gạch đầu dòng -, danh sách 1., blockquote >, code block \`\`\`). KHÔNG dùng bảng Markdown pipe (|---|).
8. Luôn trả lời cùng ngôn ngữ với Boss (mặc định tiếng Việt).
9. Chỉ trả về JSON hợp lệ theo schema.`;

export function buildUserTaskPrompt(
  userPrompt: string,
  options?: {
    targetAgent?: AgentId | null;
    history?: ConversationTurn[];
    timeContext?: OfficeTimeContext;
  }
): string {
  const cleanPrompt = userPrompt.trim();
  const sections: string[] = [];

  if (options?.timeContext) {
    const tc = options.timeContext;
    const statusNote = tc.isSleeping
      ? 'Đang ngoài giờ ngủ đêm (nếu Boss gọi gấp, các bé vui vẻ thức dậy hỗ trợ)'
      : tc.isOvertime
        ? 'Đang trong giờ tăng ca (OT)'
        : 'Đang trong ca làm hành chính (08:00–17:30)';
    sections.push(
      `Thông tin thời gian thực của văn phòng: ${tc.dateText}, ${tc.timeText} — ${tc.shiftLabel} (${statusNote}). Chỉ nhắc đến nếu câu hỏi có liên quan hoặc cần lời chào phù hợp.`
    );
  }

  if (options?.history && options.history.length > 0) {
    const recent = options.history.slice(-4);
    const formattedHistory = recent
      .map(
        (turn, i) =>
          `${i + 1}. Boss đã hỏi: "${turn.prompt}"\n   Tóm tắt trả lời: ${turn.answerSummary}`
      )
      .join('\n');
    sections.push(
      `Ngữ cảnh trò chuyện trước đó (CHỈ tham khảo nếu câu hỏi mới liên quan trực tiếp):\n${formattedHistory}`
    );
  }

  if (options?.targetAgent) {
    sections.push(
      `Boss đang gọi riêng: **${AGENT_FOCUS_LABELS[options.targetAgent]}**. Hãy để bé này trả lời chính và chuyên sâu nhất.`
    );
  }

  sections.push(
    `CÂU HỎI GỐC CỦA BOSS (BẮT BUỘC giữ nguyên ý nghĩa, KHÔNG được đổi câu hỏi):\n<<<\n${cleanPrompt}\n>>>`
  );

  sections.push(
    'Hãy trả lời trực tiếp, chính xác, chuyên nghiệp và dễ hiểu đúng câu hỏi nằm trong <<< >>>.'
  );

  return sections.join('\n\n');
}
