import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Check,
  Copy,
  Download,
  FileText,
  MessageCircle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import { useTaskStore } from '../store/useTaskStore';

function slugifyFilename(title: string): string {
  const clean = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return clean ? `cozy-bear-${clean}.md` : 'cozy-bear-office-report.md';
}

export function ResultDrawer() {
  const isResultOpen = useTaskStore((s) => s.isResultOpen);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);
  const status = useTaskStore((s) => s.status);
  const logs = useTaskStore((s) => s.logs);
  const resultTitle = useTaskStore((s) => s.resultTitle);
  const resultMarkdown = useTaskStore((s) => s.resultMarkdown);
  const resultSource = useTaskStore((s) => s.resultSource);
  const resultModel = useTaskStore((s) => s.resultModel);
  const mode = useTaskStore((s) => s.mode);
  const clearResult = useTaskStore((s) => s.clearResult);

  const [tab, setTab] = useState<'logs' | 'result'>('logs');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status === 'running') {
      setTab('logs');
    } else if (status === 'completed' && resultMarkdown) {
      setTab('result');
    }
  }, [status, resultMarkdown]);

  if (!isResultOpen) return null;

  const activeSource = resultSource ?? mode;

  const handleCopy = async () => {
    if (!resultMarkdown) return;
    try {
      await navigator.clipboard.writeText(resultMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  const handleDownload = () => {
    if (!resultMarkdown) return;
    const blob = new Blob([resultMarkdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = slugifyFilename(resultTitle);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="fixed top-20 right-4 bottom-4 z-50 flex w-[min(94vw,420px)] flex-col overflow-hidden rounded-3xl bg-white/92 shadow-lg backdrop-blur-md border border-[#C7F0DB]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#EFE3D8] px-4 py-3 bg-[#FFF8F0]/80">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#EC8AA6] shrink-0" />
            <h2 className="truncate text-sm font-bold text-[#5D4037]">
              {resultTitle || 'Nhật ký & Kết quả'}
            </h2>
          </div>
          <p className="text-[10px] font-semibold text-[#8D6E63]">
            {activeSource === 'ai'
              ? `Gemini AI thật${resultModel ? ` • ${resultModel}` : ''}`
              : 'Chế độ Demo giả lập miễn phí'}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {logs.length > 0 && (
            <button
              type="button"
              onClick={clearResult}
              title="Xóa lịch sử phiên làm việc"
              className="rounded-xl p-1.5 text-[#8D6E63] hover:bg-[#FFF0F3] hover:text-[#B36078] transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setResultOpen(false)}
            className="rounded-xl p-1.5 text-[#8D6E63] hover:bg-[#FFF0F3] hover:text-[#5D4037] transition-colors cursor-pointer"
            aria-label="Đóng khung kết quả"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#EFE3D8] px-4 py-2 bg-white/70">
        <button
          type="button"
          onClick={() => setTab('logs')}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
            tab === 'logs'
              ? 'bg-[#FFD6E0] text-[#5D4037]'
              : 'text-[#8D6E63] hover:bg-[#FFF8F0]'
          }`}
        >
          <MessageCircle size={13} />
          Nhật ký team ({logs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('result')}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
            tab === 'result'
              ? 'bg-[#C7F0DB] text-[#355B48]'
              : 'text-[#8D6E63] hover:bg-[#FFF8F0]'
          }`}
        >
          <FileText size={13} />
          Kết quả {resultMarkdown ? '✓' : ''}
        </button>
      </div>

      {/* Nội dung */}
      <div className="cozy-scroll flex-1 overflow-y-auto p-4">
        {tab === 'logs' ? (
          logs.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-6">
              <span className="text-3xl mb-2">🐻</span>
              <p className="text-sm font-bold text-[#5D4037]">
                Chưa có phiên làm việc nào
              </p>
              <p className="mt-1 text-xs text-[#8D6E63] leading-relaxed">
                Hãy chọn 1 trong 6 Story mẫu hoặc chọn đối tượng Boss chỉ đạo bên dưới để xem các bé gấu phối hợp!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((entry) => {
                const profile = AGENT_PROFILES[entry.agentId];
                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl bg-[#FFF8F0] p-3 border border-[#F3E5D8] animate-bubble-pop"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: profile.shirtColor }}
                        />
                        <span className="text-xs font-bold text-[#5D4037]">
                          {profile.name}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#8D6E63] border border-[#EFE3D8]">
                          {entry.stepLabel}
                        </span>
                      </div>
                      <span className="text-[10px] tabular-nums text-[#A99289]">
                        {entry.timeText}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#5D4037]">
                      {entry.text}
                    </p>
                  </div>
                );
              })}
            </div>
          )
        ) : !resultMarkdown ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-6">
            <span className="text-3xl mb-2">📄</span>
            <p className="text-sm font-bold text-[#5D4037]">
              {status === 'running'
                ? 'Team gấu đang tổng hợp báo cáo...'
                : 'Chưa có báo cáo kết quả'}
            </p>
            <p className="mt-1 text-xs text-[#8D6E63]">
              Chuyển sang tab “Nhật ký team” để theo dõi tiến độ từng bé gấu.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs leading-relaxed text-[#5D4037]">
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h1 className="text-base font-bold text-[#5D4037] pb-1 border-b border-[#FFD6E0]">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-sm font-bold text-[#5D4037] pt-2">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-xs font-bold text-[#6D4C41] pt-1">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="leading-relaxed">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-4 space-y-1">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-4 space-y-1">{children}</ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="rounded-xl bg-[#FFF3F6] border-l-4 border-[#F7B2C4] px-3 py-2 text-[#6D4C41]">
                    {children}
                  </blockquote>
                ),
                code: ({ children }) => (
                  <code className="rounded-md bg-[#F5EFEA] px-1.5 py-0.5 text-[11px] font-mono text-[#7C4D3B]">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="cozy-scroll overflow-x-auto rounded-2xl bg-[#4E3B35] p-3 text-[11px] text-[#FFF8F0] [&>code]:bg-transparent [&>code]:text-[#FFF8F0] [&>code]:p-0">
                    {children}
                  </pre>
                ),
                strong: ({ children }) => (
                  <strong className="font-bold text-[#4E342E]">
                    {children}
                  </strong>
                ),
              }}
            >
              {resultMarkdown}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Thanh hành động đáy khi có kết quả */}
      {resultMarkdown && (
        <div className="flex items-center gap-2 border-t border-[#EFE3D8] bg-[#FFF8F0]/90 px-4 py-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-[#FFD6E0] px-3 py-2 text-xs font-bold text-[#5D4037] border border-[#FFD6E0] transition-colors cursor-pointer"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Đã sao chép' : 'Sao chép'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#C7F0DB] hover:bg-[#9EDAC0] px-3 py-2 text-xs font-bold text-[#355B48] transition-colors cursor-pointer"
          >
            <Download size={13} />
            Tải file .md
          </button>
        </div>
      )}
    </aside>
  );
}