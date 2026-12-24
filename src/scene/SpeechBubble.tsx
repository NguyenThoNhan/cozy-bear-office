import type { BubbleTone } from '../agents/mockScenarios';

interface SpeechBubbleProps {
  text: string;
  tone: BubbleTone;
}

const TONE_STYLES: Record<
  BubbleTone,
  { bg: string; border: string; tail: string; dot: string }
> = {
  thinking: {
    bg: 'bg-[#FFF8F0]/95',
    border: 'border-[#FFD6E0]',
    tail: 'bg-[#FFF8F0] border-[#FFD6E0]',
    dot: 'bg-[#F7B2C4]',
  },
  working: {
    bg: 'bg-[#F2FBF6]/95',
    border: 'border-[#9EDAC0]',
    tail: 'bg-[#F2FBF6] border-[#9EDAC0]',
    dot: 'bg-[#6BC4A6]',
  },
  done: {
    bg: 'bg-[#FFF3F6]/95',
    border: 'border-[#F7B2C4]',
    tail: 'bg-[#FFF3F6] border-[#F7B2C4]',
    dot: 'bg-[#EC8AA6]',
  },
  chat: {
    bg: 'bg-white/95',
    border: 'border-[#E2D9F3]',
    tail: 'bg-white border-[#E2D9F3]',
    dot: 'bg-[#C5B4E3]',
  },
};

export function SpeechBubble({ text, tone }: SpeechBubbleProps) {
  const style = TONE_STYLES[tone];

  return (
    <div className="pointer-events-none relative mb-2 max-w-[190px] animate-bubble-pop">
      <div
        className={`rounded-2xl border px-3 py-1.5 text-[11px] font-semibold leading-snug text-[#5D4037] shadow-sm backdrop-blur-sm text-center ${style.bg} ${style.border}`}
      >
        <span>{text}</span>
        {tone === 'working' && (
          <span className="ml-1 inline-flex items-center gap-0.5 align-middle">
            <span
              className={`h-1 w-1 rounded-full animate-bounce ${style.dot}`}
            />
            <span
              className={`h-1 w-1 rounded-full animate-bounce [animation-delay:120ms] ${style.dot}`}
            />
            <span
              className={`h-1 w-1 rounded-full animate-bounce [animation-delay:240ms] ${style.dot}`}
            />
          </span>
        )}
      </div>
      {/* Đuôi tam giác bo góc */}
      <span
        className={`absolute left-1/2 -bottom-1 h-2 w-2 -translate-x-1/2 rotate-45 border-r border-b ${style.tail}`}
      />
    </div>
  );
}