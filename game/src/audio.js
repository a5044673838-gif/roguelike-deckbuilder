// Tiny WebAudio bleeps, synthesized in code — no audio files, no network.
let context = null;
function ensureContext() {
  if (!context && typeof window !== 'undefined' && window.AudioContext) {
    context = new window.AudioContext();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}
export function playTone(freq, seconds, type = 'triangle', gainValue = 0.06) {
  try {
    const ctx = ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch { /* sound is decoration; never break the game for it */ }
}
export function soundFor(action) {
  const notes = { play: 520, hit: 180, block: 320, draw: 660, win: 880, lose: 140, coin: 990, turn: 440 };
  playTone(notes[action] || 440, action === 'win' ? 0.35 : 0.14, action === 'hit' ? 'sawtooth' : 'triangle');
}
