import { Composition } from 'remotion';
import { CUES } from './lib/cues';
import { Reel } from './Reel';

export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={CUES.frames} fps={CUES.fps} width={CUES.width} height={CUES.height} />
);
