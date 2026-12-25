import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Check,
  Copy,
  Download,
  FileText,
  KeyRound,
  MessageCircleHeart,
  PawPrint,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import { useTaskStore } from '../store/useTaskStore';
import { BearAvatar } from './BearAvatar';

const MARKDOWN_COMPONENTS = {
  h1: ({ children }: { children?: React.ReactNode }) => (
    <h1 className="text-[13px] font-bold text-[#5A3D33] pb-1 border-b border-[#FFD6E0]">
      {children}
    </h1>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="text-[12.5px] font-bold text-[#5A3D33] pt-1.5">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="text-xs font-bold text-[#6D4C41] pt-1">{children}</h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="leading-relaxed">{children}</p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="list-disc pl-4 space-y-1">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="list-decimal pl-4 space-y-1">{children}</ol>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="rounded-xl bg-[#FFF5EE] border-l-4 border-[#F5A3B8] px-3 py-1.5 text-[#6D4C41]">
      {children}
    </blockquote>
  ),
  code: ({ children }: { children?: React.ReactNode }) => (
    <code className="rounded-md bg-[#F5ECE4] px-1.5 py-0.5 text-[11px] font-mono text-[#7C4D3B]">
      {children}
    </code>
  ),
  pre: ({ children }: { children?: React.ReactNode }) => (
    <pre className="cozy-scroll overflow-x-auto rounded-2xl bg-[#4E3B35] p-3 text-[11px] text-[#FFF8F0] [&>code]:bg-transparent [&>code]:text-[#FFF8F0] [&>code]:p-0">
      {children}
    </pre>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-bold text-[#472D25]">{children}</strong>
  ),
};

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
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);
  const status = useTaskStore((s) => s.status);
  const logs = useTaskStore((s) => s.logs);
  const messages = useTaskStore((s) => s.messages);
  const currentPrompt = useTaskStore((s) => s.currentPrompt);
  const resultTitle = useTaskStore((s) => s.resultTitle);
  const resultMarkdown = useTaskStore((s) => s.resultMarkdown);
  const resultSource = useTaskStore((s) => s.resultSource);
  const resultModel = useTaskStore((s) => s.resultModel);
  const mode = useTaskStore((s) => s.mode);
  const clearResult = useTaskStore((s) => s.clearResult);
  const retryLastPrompt = useTaskStore((s) => s.retryLastPrompt);

  const [tab, setTab] = useState<'chat' | 'logs' | 'result'>('chat');
  const [copied, setCopied] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tab === 'chat' && isResultOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, status, tab, isResultOpen]);

  if (!isResultOpen) return null;

  const activeSource = resultSource ?? mode;
  const selectedReport = selectedReportId
    ? messages.find((m) => m.id === selectedReportId && m.outputMarkdown) ?? null
    : null;
  const shownQuestion = selectedReport?.originalQuestion ?? currentPrompt;
  const shownTitle = selectedReport?.title ?? resultTitle;
  const shownMarkdown = selectedReport?.outputMarkdown ?? resultMarkdown;

  const exportMarkdown = shownQuestion
    ? `> **Câu hỏi gốc của Boss:** ${shownQuestion}\n\n${shownMarkdown}`
    : shownMarkdown;

  const handleCopy = async () => {
    if (!shownMarkdown) return;
    try {
      await navigator.clipboard.writeText(exportMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback nếu trình duyệt chặn clipboard
    }
  };

  const handleDownload = () => {
    if (!shownMarkdown) return;
    const blob = new Blob([exportMarkdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = slugifyFilename(shownTitle || 'cozy-bear-chat');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      window.setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      // Fallback
    }
  };

  const handleOpenReportFromMessage = (messageId: string) => {
    setSelectedReportId(messageId);
    setTab('result');
  };

  return (
    <aside className="cozy-glass cozy-card-shadow fixed top-20 right-3.5 bottom-[126px] lg:bottom-4 z-50 flex w-[min(94vw,438px)] flex-col overflow-hidden rounded-[26px] border-2 border-[#FFD6E0] animate-bubble-pop">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F3E2D4] px-4 py-3 bg-gradient-to-r from-[#FFF4F7] via-[#FFFBF5] to-[#EFFAF4]">
        <div className="flex items-center gap-2.5 min-w-0">
          <BearAvatar agentId="boss" size={34} className="rounded-full" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className="text-[#EC8AA6] shrink-0" size={13} />
              <h2 className="truncate text-sm font-bold text-[#5A3D33]">
                Hộp thư team gấu
              </h2>
            </div>
            <p className="truncate text-[10.5px] font-semibold text-[#8E6E62]">
              {activeSource === 'ai'
                ? `Gemini AI thật${resultModel ? ` • ${resultModel}` : ''}`
                : 'Demo Mode • Giữ nguyên câu hỏi của Boss'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedReportId(null);
                clearResult();
              }}
              title="Xóa lịch sử trò chuyện"
              className="cozy-btn rounded-xl p-1.5 text-[#8E6E62] hover:bg-[#FFE9EF] hover:text-[#B85C79] cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setResultOpen(false)}
            className="cozy-btn rounded-xl p-1.5 text-[#8E6E62] hover:bg-[#FFE9EF] hover:text-[#5A3D33] cursor-pointer"
            aria-label="Đóng khung trò chuyện"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#F3E2D4] px-3 py-2 bg-white/70">
        <button
          type="button"
          onClick={() => setTab('chat')}
          className={`cozy-btn flex flex-1 items-center justify-center gap-1 rounded-2xl px-2.5 py-1.5 text-[11.5px] font-bold cursor-pointer ${
            tab === 'chat'
              ? 'bg-[#FFD6E0] text-[#5A3D33] shadow-2xs'
              : 'text-[#8E6E62] hover:bg-[#FFF5EE]'
          }`}
        >
          <MessageCircleHeart size={13} />
          Chat ({messages.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('logs')}
          className={`cozy-btn flex flex-1 items-center justify-center gap-1 rounded-2xl px-2.5 py-1.5 text-[11.5px] font-bold cursor-pointer ${
            tab === 'logs'
              ? 'bg-[#FFF0B8] text-[#6E5019] shadow-2xs'
              : 'text-[#8E6E62] hover:bg-[#FFF5EE]'
          }`}
        >
          <PawPrint size={13} />
          Nhật ký ({logs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('result')}
          className={`cozy-btn flex flex-1 items-center justify-center gap-1 rounded-2xl px-2.5 py-1.5 text-[11.5px] font-bold cursor-pointer ${
            tab === 'result'
              ? 'bg-[#C7F0DB] text-[#295942] shadow-2xs'
              : 'text-[#8E6E62] hover:bg-[#FFF5EE]'
          }`}
        >
          <FileText size={13} />
          Báo cáo {shownMarkdown ? '✓' : ''}
        </button>
      </div>

      {/* Mode nudge when in demo mode */}
      {mode === 'demo' && (
        <div className="flex items-center justify-between gap-2 bg-[#FFF6D6]/90 px-3.5 py-2 border-b border-[#F4DF9E] text-[11px] font-semibold text-[#6E5019]">
          <span className="leading-snug">
            Gắn Gemini API Key để trả lời AI thật cho mọi câu hỏi của Boss!
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="cozy-btn shrink-0 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#6E5019] border border-[#F0CE75] hover:bg-[#FFEAA3] cursor-pointer"
          >
            <KeyRound size={11} />
            Cài đặt AI
          </button>
        </div>
      )}

      {/* Body */}
      <div className="cozy-scroll flex-1 overflow-y-auto p-3.5">
        {tab === 'chat' ? (
          messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-5">
              <div className="flex -space-x-2 mb-3 animate-float-gentle">
                <BearAvatar agentId="boss" size={40} className="rounded-full" />
                <BearAvatar agentId="seo" size={40} className="rounded-full" />
                <BearAvatar agentId="content" size={40} className="rounded-full" />
                <BearAvatar agentId="it" size={40} className="rounded-full" />
              </div>
              <p className="text-sm font-bold text-[#5A3D33]">
                Chào Boss ạ! Văn phòng sẵn sàng
              </p>
              <p className="mt-1.5 text-xs text-[#8E6E62] leading-relaxed">
                Lịch chuẩn <strong className="text-[#5A3D33]">08:00–17:30</strong>, nghỉ trưa{' '}
                <strong className="text-[#5A3D33]">12:00–13:30</strong>, tăng ca{' '}
                <strong className="text-[#5A3D33]">18:00–21:30</strong> và đi ngủ{' '}
                <strong className="text-[#5A3D33]">21:30–08:00</strong>. Boss hỏi gì team trả lời đúng câu đó!
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  const targetProfile = msg.agentId
                    ? AGENT_PROFILES[msg.agentId]
                    : null;
                  return (
                    <div
                      key={msg.id}
                      className="flex flex-col items-end gap-1 animate-bubble-pop"
                    >
                      <div className="flex flex-wrap items-center justify-end gap-1.5 text-[10px] font-bold text-[#A68478] pr-1">
                        {msg.shiftNote && (
                          <span className="rounded-full bg-[#FFE8D1] px-2 py-0.5 text-[#7C3E12]">
                            {msg.shiftNote}
                          </span>
                        )}
                        {targetProfile && (
                          <span className="rounded-full bg-[#FFE9EF] px-2 py-0.5 text-[#B85C79]">
                            Hỏi riêng {targetProfile.name}
                          </span>
                        )}
                        <span>Boss • {msg.timeText}</span>
                      </div>
                      <div className="max-w-[88%] whitespace-pre-wrap rounded-3xl rounded-tr-lg bg-gradient-to-br from-[#FFDCE6] to-[#FFE7D4] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#5A3D33] shadow-xs border border-white">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                const bearId = msg.agentId ?? 'boss';
                const profile = AGENT_PROFILES[bearId];
                return (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2 animate-bubble-pop"
                  >
                    <BearAvatar agentId={bearId} size={32} className="rounded-full mt-0.5" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#8E6E62]">
                        <span className="text-[#5A3D33]">{profile.name}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${
                            msg.isError
                              ? 'bg-[#FFE5EC] text-[#A63A59]'
                              : msg.source === 'ai'
                                ? 'bg-[#DDF7EA] text-[#295942]'
                                : 'bg-[#FFF0B8] text-[#6E5019]'
                          }`}
                        >
                          {msg.isError
                            ? 'Lỗi kết nối'
                            : msg.source === 'ai'
                              ? 'Gemini AI'
                              : msg.isPreset
                                ? 'Kịch bản mẫu'
                                : 'Demo Mode'}
                        </span>
                        <span className="tabular-nums">{msg.timeText}</span>
                      </div>

                      <div
                        className={`rounded-3xl rounded-tl-lg px-3.5 py-2.5 text-xs leading-relaxed border shadow-2xs space-y-2 ${
                          msg.isError
                            ? 'bg-[#FFF2F6] border-[#F7B2C4] text-[#9E3556]'
                            : 'bg-white border-[#F3E2D4] text-[#5A3D33]'
                        }`}
                      >
                        <div className="space-y-1.5 break-words">
                          <ReactMarkdown components={MARKDOWN_COMPONENTS}>
                            {msg.text}
                          </ReactMarkdown>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {msg.outputMarkdown && (
                            <button
                              type="button"
                              onClick={() => handleOpenReportFromMessage(msg.id)}
                              className="cozy-btn inline-flex items-center gap-1 rounded-full bg-[#EFFAF4] hover:bg-[#C7F0DB] border border-[#B9E8D1] px-2.5 py-1 text-[10.5px] font-bold text-[#295942] cursor-pointer"
                            >
                              <FileText size={11} />
                              Xem báo cáo đầy đủ
                            </button>
                          )}

                          {!msg.isError && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyMessage(
                                  msg.id,
                                  msg.outputMarkdown || msg.text
                                )
                              }
                              className="cozy-btn inline-flex items-center gap-1 rounded-full bg-[#FFF8F1] hover:bg-[#FFE9EF] border border-[#EFE0D2] px-2.5 py-1 text-[10.5px] font-bold text-[#8E6E62] hover:text-[#5A3D33] cursor-pointer"
                            >
                              {copiedMsgId === msg.id ? (
                                <Check size={11} className="text-[#2B7A57]" />
                              ) : (
                                <Copy size={11} />
                              )}
                              {copiedMsgId === msg.id ? 'Đã chép' : 'Sao chép'}
                            </button>
                          )}

                          {msg.isError && (
                            <button
                              type="button"
                              onClick={() => void retryLastPrompt()}
                              className="cozy-btn inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#FFE9EF] border border-[#F5B7C9] px-2.5 py-1 text-[10.5px] font-bold text-[#9E3556] cursor-pointer"
                            >
                              <RefreshCw size={11} />
                              Thử lại
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {status === 'running' && (
                <div className="flex items-start gap-2 animate-bubble-pop">
                  <BearAvatar agentId="boss" size={32} className="rounded-full" />
                  <div className="rounded-3xl rounded-tl-lg bg-white border border-[#E7F5EE] px-4 py-3 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#6E5448]">
                      <span>Team gấu đang trả lời</span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F5A3B8] animate-bounce" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#8FD4B4] animate-bounce [animation-delay:120ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F6C65B] animate-bounce [animation-delay:240ms]" />
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )
        ) : tab === 'logs' ? (
          logs.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-6">
              <span className="text-3xl mb-2">🐾</span>
              <p className="text-sm font-bold text-[#5A3D33]">
                Chưa có nhật ký xử lý
              </p>
              <p className="mt-1 text-xs text-[#8E6E62] leading-relaxed">
                Gửi câu hỏi để theo dõi từng bước các bé gấu phối hợp giải quyết đúng câu hỏi của Boss.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {logs.map((entry) => {
                const profile = AGENT_PROFILES[entry.agentId];
                return (
                  <div
                    key={entry.id}
                    className="flex gap-2.5 rounded-2xl bg-[#FFFBF6] p-3 border border-[#F3E2D4] animate-bubble-pop"
                    style={{ borderLeftWidth: 4, borderLeftColor: profile.accentColor }}
                  >
                    <BearAvatar agentId={entry.agentId} size={30} className="rounded-full" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#5A3D33]">
                            {profile.name}
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#8E6E62] border border-[#F3E2D4]">
                            {entry.stepLabel}
                          </span>
                        </div>
                        <span className="text-[10px] tabular-nums text-[#AD8E82] shrink-0">
                          {entry.timeText}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#5A3D33]">
                        {entry.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : !shownMarkdown ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-6">
            <span className="text-3xl mb-2">📄</span>
            <p className="text-sm font-bold text-[#5A3D33]">
              {status === 'running'
                ? 'Team gấu đang tổng hợp báo cáo...'
                : 'Chưa có báo cáo kết quả'}
            </p>
            <p className="mt-1 text-xs text-[#8E6E62]">
              Gửi câu hỏi trong tab Chat để xem báo cáo đầy đủ tại đây.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs leading-relaxed text-[#5A3D33]">
            {shownQuestion && (
              <div className="rounded-2xl bg-[#FFF4F7] border border-[#FFD6E0] px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#B85C79]">
                  Câu hỏi gốc của Boss (giữ nguyên 100%)
                </p>
                <p className="mt-0.5 font-bold whitespace-pre-wrap text-[#5A3D33]">
                  {shownQuestion}
                </p>
              </div>
            )}

            <ReactMarkdown components={MARKDOWN_COMPONENTS}>
              {shownMarkdown}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {tab === 'result' && shownMarkdown && (
        <div className="flex items-center gap-2 border-t border-[#F3E2D4] bg-[#FFFBF6] px-4 py-3">
          <button
            type="button"
            onClick={handleCopy}
            className="cozy-btn flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white hover:bg-[#FFE9EF] px-3 py-2 text-xs font-bold text-[#5A3D33] border border-[#FFD6E0] cursor-pointer"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Đã sao chép!' : 'Sao chép'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="cozy-btn flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#C7F0DB] hover:bg-[#A3DFC2] px-3 py-2 text-xs font-bold text-[#295942] cursor-pointer"
          >
            <Download size={13} />
            Tải file .md
          </button>
        </div>
      )}
    </aside>
  );
}
