import raw from '../cues.json';

export type Section = { start: number; end: number; energy: number; level: 'low' | 'mid' | 'high' };
export type Word = { start: number; end: number; text: string };
export type Lyric = { start: number; end: number; text: string; words: Word[] };
export type VocalPhrase = { start: number; end: number; words: number; wordFrames: number[] };

export type Cues = {
  source: string;
  start: number;
  audio: string;
  fps: number;
  width: number;
  height: number;
  frames: number;
  duration: number;
  bpm: number;
  beatFrames: number[];
  downbeatFrames: number[];
  hits: { strong: number[]; low: number[]; high: number[] };
  sections: Section[];
  energy: number[];
  lyrics?: Lyric[];
  vocals?: VocalPhrase[];
};

export const CUES = raw as unknown as Cues;

const nth = (frames: number[], index: number) => {
  if (!frames.length) return 0;
  const step = frames.length > 1 ? (frames[frames.length - 1] - frames[0]) / (frames.length - 1) : 0;
  const pick = (k: number) => (k < 0 ? frames[0] + k * step : k >= frames.length ? frames[frames.length - 1] + (k - frames.length + 1) * step : frames[k]);
  const whole = Math.floor(index);
  return Math.round(pick(whole) + (pick(whole + 1) - pick(whole)) * (index - whole));
};

export const beat = (n: number) => nth(CUES.beatFrames, n);

export const bar = (n: number, beatsIn = 0) => {
  const downbeat = nth(CUES.downbeatFrames, n);
  if (beatsIn === 0) return downbeat;
  const index = CUES.beatFrames.findIndex((b) => b >= downbeat - 2);
  return index < 0 ? downbeat : nth(CUES.beatFrames, index + beatsIn);
};

export const section = (n: number) => CUES.sections[Math.max(0, Math.min(n, CUES.sections.length - 1))].start;

export const vocal = (n: number) => CUES.vocals?.[n]?.start ?? 0;

export const lastEvent = (frame: number, events: number[]) => {
  let lo = 0;
  let hi = events.length - 1;
  let found = -Infinity;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (events[mid] <= frame) {
      found = events[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
};

export const nextEvent = (frame: number, events: number[]) => events.find((e) => e > frame) ?? Infinity;

export const sinceEvent = (frame: number, events: number[]) => frame - lastEvent(frame, events);

export const pulse = (frame: number, events: number[], decayFrames: number) => {
  const since = sinceEvent(frame, events);
  return Number.isFinite(since) ? Math.exp(-since / decayFrames) : 0;
};

export const sectionAt = (frame: number) => CUES.sections.find((s) => frame >= s.start && frame < s.end) ?? CUES.sections[CUES.sections.length - 1];

export const energyAt = (frame: number) => CUES.energy[Math.min(CUES.energy.length - 1, Math.max(0, Math.floor(frame)))] ?? 0;

export const lyricAt = (frame: number) => CUES.lyrics?.find((line) => frame >= line.start && frame < line.end);
