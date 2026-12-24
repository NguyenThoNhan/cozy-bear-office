import { useEffect, useState } from 'react';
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
  Wifi,
  X,
} from 'lucide-react';
import {
  DEFAULT_GEMINI_MODEL,
  RECOMMENDED_MODELS,
  testGeminiConnection,
} from '../agents/geminiClient';
import { useTaskStore } from '../store/useTaskStore';

export function SettingsModal() {
  const isSettingsOpen = useTaskStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);
  const savedApiKey = useTaskStore((s) => s.apiKey);
  const savedModel = useTaskStore((s) => s.model);
  const savedMode = useTaskStore((s) => s.mode);
  const saveAISettings = useTaskStore((s) => s.saveAISettings);
  const setMode = useTaskStore((s) => s.setMode);
  const clearApiKey = useTaskStore((s) => s.clearApiKey);

  const [apiKeyInput, setApiKeyInput] = useState(savedApiKey);
  const [modelInput, setModelInput] = useState(savedModel);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (isSettingsOpen) {
      setApiKeyInput(savedApiKey);
      setModelInput(savedModel || DEFAULT_GEMINI_MODEL);
      setTestResult(null);
      setShowKey(false);
    }
  }, [isSettingsOpen, savedApiKey, savedModel]);

  if (!isSettingsOpen) return null;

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
    saveAISettings(apiKeyInput, modelInput, hasKey);
    setSettingsOpen(false);
  };

  const handleClearKey = () => {
    clearApiKey();
    setApiKeyInput('');
    setTestResult(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5D4037]/25 p-4 backdrop-blur-xs"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl bg-[#FFFDF9] shadow-xl border border-[#FFD6E0] animate-bubble-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F3E5D8] bg-[#FFF8F0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FFD6E0] text-[#5D4037]">
              <KeyRound size="{17}"/>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#5D4037]">
                Cài đặt AI (1 API Key duy nhất)
              </h2>
              <p className="text-[11px] text-[#8D6E63]">
                Lưu cục bộ trên trình duyệt • Không gửi về máy chủ trung gian
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="rounded-xl p-1.5 text-[#8D6E63] hover:bg-[#FFF0F3] hover:text-[#5D4037] transition-colors cursor-pointer"
            aria-label="Đóng cài đặt AI"
          >
            <X size="{16}"/>
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 text-xs text-[#5D4037]">
          {/* Chọn nhanh chế độ */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF8F0] p-1.5 border border-[#F3E5D8]">
            <button
              type="button"
              onClick={() => setMode('demo')}
              className={`rounded-xl py-2 font-bold transition-colors cursor-pointer ${
                savedMode === 'demo'
                  ? 'bg-[#FFF0B8] text-[#6D5223] shadow-xs'
                  : 'text-[#8D6E63] hover:text-[#5D4037]'
              }`}
            >
              🧸 Chế độ Demo
            </button>
            <button
              type="button"
              onClick={() => {
                if (apiKeyInput.trim()) {
                  saveAISettings(apiKeyInput, modelInput, true);
                }
              }}
              className={`rounded-xl py-2 font-bold transition-colors cursor-pointer ${
                savedMode === 'ai'
                  ? 'bg-[#C7F0DB] text-[#355B48] shadow-xs'
                  : 'text-[#8D6E63] hover:text-[#5D4037]'
              }`}
            >
              ✨ Gemini AI Thật
            </button>
          </div>

          {/* Ô nhập Gemini API Key */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="gemini-api-key"
                className="font-bold text-[#5D4037]"
              >
                Gemini API Key (Free Tier)
              </label>
              <a
                href="[https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B36078] hover:underline"
              >
                Lấy key miễn phí
                <ExternalLink size="{11}"/>
              </a>
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl bg-white px-3 py-2 border border-[#E8D5C4] focus-within:border-[#F7B2C4]">
              <input
                id="gemini-api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder="Dán AIza... vào đây"
                autoComplete="off"
                className="flex-1 bg-transparent text-xs font-medium text-[#5D4037] placeholder:text-[#B5A096] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="rounded-lg p-1 text-[#8D6E63] hover:bg-[#FFF8F0] cursor-pointer"
                title={showKey ? 'Ẩn API Key' : 'Hiện API Key'}
              >
                {showKey ? <EyeOff size="{14}"/> : <Eye size="{14}"/>}
              </button>
            </div>
          </div>

          {/* Chọn Model */}
          <div className="space-y-1.5">
            <label htmlFor="gemini-model" className="font-bold text-[#5D4037]">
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
              className="w-full rounded-2xl bg-white px-3 py-2.5 text-xs font-semibold text-[#5D4037] border border-[#E8D5C4] focus:border-[#F7B2C4] focus:outline-none cursor-pointer"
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
              placeholder="Hoặc gõ tên model tùy chỉnh (VD: gemini-3.5-flash-lite)"
              className="w-full rounded-2xl bg-[#FFF8F0] px-3 py-1.5 text-[11px] font-mono text-[#6D4C41] border border-[#EFE3D8] focus:border-[#F7B2C4] focus:outline-none"
            />
          </div>

          {/* Thông báo kết quả kiểm tra */}
          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-2xl px-3 py-2.5 text-[11px] font-semibold border ${
                testResult.type === 'success'
                  ? 'bg-[#F2FBF6] border-[#9EDAC0] text-[#2F5B45]'
                  : 'bg-[#FFF3F6] border-[#F7B2C4] text-[#9A3C58]'
              }`}
            >
              {testResult.type === 'success' ? (
                <CheckCircle2 className="shrink-0 mt-0.5" size="{15}"/>
              ) : (
                <AlertCircle className="shrink-0 mt-0.5" size="{15}"/>
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <p className="rounded-2xl bg-[#FFF8F0] px-3 py-2 text-[11px] leading-relaxed text-[#8D6E63] border border-[#F3E5D8]">
            💡 Mỗi nhiệm vụ chỉ dùng <strong>1 lần gọi API duy nhất</strong> để cả 4 bé gấu phối hợp, giúp tối ưu hạn mức miễn phí của Google AI Studio.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#F3E5D8] bg-[#FFF8F0] px-5 py-3.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !apiKeyInput.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#E5F7EE] disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2 text-xs font-bold text-[#355B48] border border-[#9EDAC0] transition-colors cursor-pointer"
            >
              {testing ? (
                <Loader2 className="animate-spin" size="{13}"/>
              ) : (
                <Wifi size="{13}"/>
              )}
              Kiểm tra
            </button>
            {savedApiKey && (
              <button
                type="button"
                onClick={handleClearKey}
                title="Xóa API Key đã lưu"
                className="flex items-center gap-1 rounded-xl bg-white hover:bg-[#FFF0F3] px-2.5 py-2 text-xs font-bold text-[#B36078] border border-[#FFD6E0] transition-colors cursor-pointer"
              >
                <Trash2 size="{13}"/>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-xl bg-[#FFD6E0] hover:bg-[#F7B2C4] px-4 py-2 text-xs font-bold text-[#5D4037] transition-colors cursor-pointer"
          >
            <Sparkles size="{13}"/>
            {apiKeyInput.trim() ? 'Lưu & Bật AI' : 'Dùng Demo Mode'}
          </button>
        </div>
      </div>
    </div>
  );
}