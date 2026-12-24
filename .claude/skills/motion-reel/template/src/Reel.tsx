import { Audio } from '@remotion/media';
import { AbsoluteFill, staticFile } from 'remotion';
import { CUES } from './lib/cues';

export const Reel: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile(CUES.audio)} />
  </AbsoluteFill>
);
