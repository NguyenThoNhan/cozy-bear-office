import type { BubbleTone } from '../agents/mockScenarios';

interface SpeechBubbleProps {
  text: string;
  tone: BubbleTone;
}

const TONE_STYLES: Record<
  BubbleTone,
  { bg: string; border: string; tail: string; dot: string; badge: string }
> = {
  thinking: {
    bg: 'bg-[#FFF9F2]/95',
    border: 'border-[#FFD6E0]',
    tail: 'bg-[#FFF9F2] border-[#FFD6E0]',
    dot: 'bg-[#F5A3B8]',
    badge: '💭',
  },
  working: {
    bg: 'bg-[#EFFAF4]/95',
    border: 'border-[#9EDAC0]',
    tail: 'bg-[#EFFAF4] border-[#9EDAC0]',
    dot: 'bg-[#5EBF99]',
    badge: '✨',
  },
  done: {
    bg: 'bg-[#FFF2F6]/95',
    border: 'border-[#F5A3B8]',
    tail: 'bg-[#FFF2F6] border-[#F5A3B8]',
    dot: 'bg-[#EC7D9C]',
    badge: '💖',
  },
  chat: {
    bg: 'bg-white/95',
    border: 'border-[#DCD0F5]',
    tail: 'bg-white border-[#DCD0F5]',
    dot: 'bg-[#B59FE3]',
    badge: '💬',
  },
};

export function SpeechBubble({ text, tone }: SpeechBubbleProps) {
  const style = TONE_STYLES[tone];

  return (
    <div className="pointer-events-none relative mb-2 max-w-[205px] animate-bubble-pop">
      <div
        className={`rounded-2xl border-2 px-3 py-1.5 text-[11px] font-bold leading-snug text-[#5A3D33] shadow-md backdrop-blur-md text-center ${style.bg} ${style.border}`}
      >
        <span className="mr-1" aria-hidden="true">
          {style.badge}
        </span>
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
      <span
        className={`absolute left-1/2 -bottom-1.5 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 ${style.tail}`}
      />
    </div>
  );
}
