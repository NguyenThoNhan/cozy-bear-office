import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import {
  DEFAULT_GEMINI_MODEL,
  RECOMMENDED_MODELS,
  testGeminiConnection,
} from '../agents/geminiClient';
import {
  ANSWER_STYLE_OPTIONS,
  type AnswerStyle,
} from '../agents/prompts';
import { useTaskStore } from '../store/useTaskStore';
import { BearAvatar } from './BearAvatar';

export function SettingsModal() {
  const isSettingsOpen = useTaskStore((s) => s.isSettingsOpen);
  const savedApiKey = useTaskStore((s) => s.apiKey);
  const savedModel = useTaskStore((s) => s.model);
  const savedMode = useTaskStore((s) => s.mode);
  const savedAnswerStyle = useTaskStore((s) => s.answerStyle);
  const savedSoundEnabled = useTaskStore((s) => s.soundEnabled);

  if (!isSettingsOpen) return null;

  return (
    <SettingsModalBody
      key={`${savedMode}-${savedModel}-${savedAnswerStyle}-${savedApiKey.length}`}
      savedApiKey={savedApiKey}
      savedModel={savedModel}
      savedMode={savedMode}
      savedAnswerStyle={savedAnswerStyle}
      savedSoundEnabled={savedSoundEnabled}
    />
  );
}

function SettingsModalBody({
  savedApiKey,
  savedModel,
  savedMode,
  savedAnswerStyle,
  savedSoundEnabled,
}: {
  savedApiKey: string;
  savedModel: string;
  savedMode: 'demo' | 'ai';
  savedAnswerStyle: AnswerStyle;
  savedSoundEnabled: boolean;
}) {
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);
  const saveAISettings = useTaskStore((s) => s.saveAISettings);
  const clearApiKey = useTaskStore((s) => s.clearApiKey);

  const [apiKeyInput, setApiKeyInput] = useState(savedApiKey);
  const [modelInput, setModelInput] = useState(savedModel || DEFAULT_GEMINI_MODEL);
  const [draftMode, setDraftMode] = useState<'demo' | 'ai'>(savedMode);
  const [draftStyle, setDraftStyle] = useState<AnswerStyle>(savedAnswerStyle);
  const [draftSound, setDraftSound] = useState<boolean>(savedSoundEnabled);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const keyInputRef = useRef<HTMLInputElement>(null);

  const isPresetModel = RECOMMENDED_MODELS.some((m) => m.id === modelInput);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const msg = await testGeminiConnection(apiKeyInput, modelInput);
      setTestResult({ type: 'success', message: msg });
    } catch (err) {
      setTestResult({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Kiểm tra kết nối thất bại.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    const hasKey = Boolean(apiKeyInput.trim());
    if (draftMode === 'ai' && !hasKey) {
      setTestResult({
        type: 'error',
        message: 'Hãy dán Gemini API Key trước khi bật chế độ Gemini AI Thật nhé!',
      });
      keyInputRef.current?.focus();
      return;
    }
    saveAISettings(
      apiKeyInput,
      modelInput,
      draftMode === 'ai' && hasKey,
      draftStyle,
      draftSound
    );
    setSettingsOpen(false);
  };

  const handleClearKey = () => {
    clearApiKey();
    setApiKeyInput('');
    setDraftMode('demo');
    setTestResult(null);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#5A3D33]/25 p-4 backdrop-blur-xs"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden rounded-[28px] bg-[#FFFDF9] cozy-card-shadow border-2 border-[#FFD6E0] animate-bubble-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F3E2D4] bg-gradient-to-r from-[#FFF3F7] via-[#FFF9F2] to-[#EFFAF4] px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <BearAvatar agentId="it" size={38} className="rounded-full" />
            <div>
              <h2 className="text-sm font-bold text-[#5A3D33]">
                Cài đặt AI &amp; Trải nghiệm
              </h2>
              <p className="text-[11px] font-medium text-[#8E6E62]">
                Lưu cục bộ trên trình duyệt • Không gửi qua máy chủ trung gian
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="cozy-btn rounded-xl p-1.5 text-[#8E6E62] hover:bg-[#FFE9EF] hover:text-[#5A3D33] cursor-pointer"
            aria-label="Đóng cài đặt AI"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="cozy-scroll flex-1 overflow-y-auto space-y-4 p-5 text-xs text-[#5A3D33]">
          {/* Mode Selector */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF6EC] p-1.5 border border-[#F3E2D4]">
            <button
              type="button"
              onClick={() => setDraftMode('demo')}
              className={`cozy-btn rounded-xl py-2.5 font-bold cursor-pointer ${
                draftMode === 'demo'
                  ? 'bg-[#FFF0B8] text-[#6E5019] shadow-xs'
                  : 'text-[#8E6E62] hover:text-[#5A3D33]'
              }`}
            >
              🧸 Chế độ Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftMode('ai');
                if (!apiKeyInput.trim()) {
                  keyInputRef.current?.focus();
                }
              }}
              className={`cozy-btn rounded-xl py-2.5 font-bold cursor-pointer ${
                draftMode === 'ai'
                  ? 'bg-[#C7F0DB] text-[#295942] shadow-xs'
                  : 'text-[#8E6E62] hover:text-[#5A3D33]'
              }`}
            >
              ✨ Gemini AI Thật
            </button>
          </div>

          {/* API Key Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="gemini-api-key"
                className="flex items-center gap-1 font-bold text-[#5A3D33]"
              >
                <KeyRound size={12} className="text-[#EC8AA6]" />
                Gemini API Key (Free Tier)
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B85C79] hover:underline"
              >
                Lấy key miễn phí
                <ExternalLink size={11} />
              </a>
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl bg-white px-3 py-2.5 border-2 border-[#EFE0D2] focus-within:border-[#F5A3B8] transition-colors">
              <input
                ref={keyInputRef}
                id="gemini-api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setApiKeyInput(val);
                  if (val.trim()) setDraftMode('ai');
                  setTestResult(null);
                }}
                placeholder="Dán AIza... vào đây"
                autoComplete="off"
                className="flex-1 bg-transparent text-xs font-semibold text-[#5A3D33] placeholder:text-[#B9A296] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="rounded-lg p-1 text-[#8E6E62] hover:bg-[#FFF6EC] cursor-pointer"
                title={showKey ? 'Ẩn API Key' : 'Hiện API Key'}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Model Selector */}
          <div className="space-y-1.5">
            <label htmlFor="gemini-model" className="font-bold text-[#5A3D33]">
              Model Gemini sử dụng
            </label>
            <select
              id="gemini-model"
              value={isPresetModel ? modelInput : '__custom__'}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  setModelInput(e.target.value);
                  setTestResult(null);
                }
              }}
              className="w-full rounded-2xl bg-white px-3 py-2.5 text-xs font-semibold text-[#5A3D33] border-2 border-[#EFE0D2] focus:border-[#F5A3B8] focus:outline-none cursor-pointer"
            >
              {RECOMMENDED_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} — {m.note}
                </option>
              ))}
              {!isPresetModel && (
                <option value="__custom__">Tùy chỉnh: {modelInput}</option>
              )}
            </select>
            <input
              type="text"
              value={modelInput}
              onChange={(e) => {
                setModelInput(e.target.value);
                setTestResult(null);
              }}
              placeholder="Hoặc gõ tên model tùy chỉnh (VD: gemini-3.8-flash)"
              className="w-full rounded-2xl bg-[#FFF6EC] px-3 py-1.5 text-[11px] font-mono text-[#6D4C41] border border-[#EFE0D2] focus:border-[#F5A3B8] focus:outline-none"
            />
          </div>

          {/* Answer Style Selector */}
          <div className="space-y-1.5">
            <p className="font-bold text-[#5A3D33]">Phong cách trả lời của AI</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {ANSWER_STYLE_OPTIONS.map((opt) => {
                const isSelected = draftStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraftStyle(opt.id)}
                    className={`cozy-btn text-left rounded-2xl px-3 py-2 border-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF3F7] border-[#F5A3B8]'
                        : 'bg-white border-[#EFE3D8] hover:bg-[#FFF9F4]'
                    }`}
                  >
                    <p className="text-[11.5px] font-bold text-[#5A3D33]">
                      {opt.label}
                    </p>
                    <p className="text-[10px] font-medium text-[#8E6E62]">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setDraftSound((v) => !v)}
            className="cozy-btn flex w-full items-center justify-between rounded-2xl bg-[#FFF8F1] border border-[#F0E1D3] px-3.5 py-2.5 cursor-pointer"
          >
            <div className="flex items-center gap-2 text-left">
              {draftSound ? (
                <Volume2 size={15} className="text-[#4FAE86]" />
              ) : (
                <VolumeX size={15} className="text-[#A88C81]" />
              )}
              <div>
                <p className="text-[11.5px] font-bold text-[#5A3D33]">
                  Âm thanh thông báo dịu nhẹ
                </p>
                <p className="text-[10px] text-[#8E6E62]">
                  Phát chuông nhỏ khi AI trả lời xong hoặc hết giờ Pomodoro
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                draftSound
                  ? 'bg-[#C7F0DB] text-[#295942]'
                  : 'bg-[#EDE3DA] text-[#8E6E62]'
              }`}
            >
              {draftSound ? 'Bật' : 'Tắt'}
            </span>
          </button>

          {/* Connection Test Feedback */}
          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-2xl px-3 py-2.5 text-[11px] font-semibold border animate-bubble-pop ${
                testResult.type === 'success'
                  ? 'bg-[#EFFAF4] border-[#9EDAC0] text-[#295942]'
                  : 'bg-[#FFF2F6] border-[#F7B2C4] text-[#9E3556]'
              }`}
            >
              {testResult.type === 'success' ? (
                <CheckCircle2 className="shrink-0 mt-0.5" size={15} />
              ) : (
                <AlertCircle className="shrink-0 mt-0.5" size={15} />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <p className="rounded-2xl bg-[#FFF8F1] px-3 py-2 text-[11px] leading-relaxed text-[#8E6E62] border border-[#F3E2D4]">
            💡 AI thật sẽ <strong>trả lời đầy đủ trực tiếp trong khung Chat</strong> (hỗ trợ Markdown &amp; code), tự nhớ ngữ cảnh hội thoại và tự chuyển model dự phòng nếu quá tải.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#F3E2D4] bg-[#FFF8F1] px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !apiKeyInput.trim()}
              className="cozy-btn flex items-center gap-1.5 rounded-2xl bg-white hover:bg-[#EFFAF4] disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2 text-xs font-bold text-[#295942] border border-[#9EDAC0] cursor-pointer"
            >
              {testing ? (
                <Loader2 className="animate-spin" size={13} />
              ) : (
                <Wifi size={13} />
              )}
              Kiểm tra
            </button>
            {savedApiKey && (
              <button
                type="button"
                onClick={handleClearKey}
                title="Xóa API Key đã lưu"
                className="cozy-btn flex items-center gap-1 rounded-2xl bg-white hover:bg-[#FFE9EF] px-2.5 py-2 text-xs font-bold text-[#B85C79] border border-[#FFD6E0] cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="cozy-btn flex items-center gap-1.5 rounded-2xl bg-[#FFD6E0] hover:bg-[#F7B7C8] px-4 py-2 text-xs font-bold text-[#5A3D33] cursor-pointer shadow-2xs"
          >
            <Sparkles size={13} />
            {draftMode === 'ai' ? 'Lưu & Bật AI' : 'Lưu cài đặt'}
          </button>
        </div>
      </div>
    </div>
  );
}
