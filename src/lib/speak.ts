// Read Greek aloud with the phone's built-in voice (works offline; no microphone needed).
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function hasGreekVoice(): boolean {
  if (!canSpeak) return false;
  const voices = window.speechSynthesis.getVoices();
  return voices.length === 0 ? true : voices.some(v => v.lang.toLowerCase().startsWith('el'));
}

export function speak(text: string) {
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'el-GR'; u.rate = 0.85;
    const v = synth.getVoices().find(x => x.lang.toLowerCase().startsWith('el'));
    if (v) u.voice = v;
    synth.speak(u);
  } catch { /* speech unavailable */ }
}
