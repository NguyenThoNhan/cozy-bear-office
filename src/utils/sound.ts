let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  startDelaySec = 0,
  volume = 0.045,
  type: OscillatorType = 'sine'
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startDelaySec);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startDelaySec);
  gain.gain.exponentialRampToValueAtTime(
    volume,
    ctx.currentTime + startDelaySec + 0.015
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + startDelaySec + durationSec
  );

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startDelaySec);
  osc.stop(ctx.currentTime + startDelaySec + durationSec + 0.02);
}

export function playSoftReplyChime() {
  playTone(587.33, 0.14, 0, 0.035, 'sine'); // D5
  playTone(880, 0.22, 0.09, 0.03, 'sine'); // A5
}

export function playFocusDoneChime() {
  playTone(523.25, 0.18, 0, 0.05, 'triangle'); // C5
  playTone(659.25, 0.18, 0.14, 0.05, 'triangle'); // E5
  playTone(783.99, 0.3, 0.28, 0.05, 'triangle'); // G5
}
