export const AUDIO_ALLOWLIST: readonly string[] = [
  "audio-trimmer",
  "audio-cutter",
  "audio-joiner",
  "audio-splitter",
  "audio-fade-in-out",
  "audio-speed-changer",
  "audio-pitch-shifter",
  "audio-reverser",
  "volume-booster",
  "audio-normalizer",
  "loudness-normalizer",
  "audio-compressor",
  "noise-reducer",
  "silence-remover",
  "hum-remover",
  "equalizer",
  "bass-booster",
  "8d-audio-converter",
  "slowed-reverb-nightcore",
  "voice-recorder",
  "browser-tab-recorder",
  "spectrum-analyzer",
  "loudness-meter-lufs",
  "instrument-tuner",
  "tone-generator",
  "white-noise-generator",
  "binaural-beat-generator",
  "metronome",
  "ringtone-maker",
  "bpm-calculator",
];

const audioAllowlist = new Set<string>(AUDIO_ALLOWLIST);

export function isAudioAllowed(slug: string): boolean {
  return audioAllowlist.has(slug);
}

export function isHiddenAudioPreviewEnabled(): boolean {
  return process.env.NODE_ENV === "development" && process.env.SHOW_HIDDEN_AUDIO_TOOLS === "true";
}
