import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type Tone = 'blue' | 'green' | 'orange' | 'red' | 'yellow' | 'muted';

const tones: Record<Tone, string> = {
  blue: 'bg-blue/15 text-blue border-blue/40',
  green: 'bg-green/15 text-green border-green/40',
  orange: 'bg-orange/15 text-orange border-orange/40',
  red: 'bg-red/15 text-red border-red/40',
  yellow: 'bg-yellow/15 text-yellow border-yellow/40',
  muted: 'bg-card2 text-muted border-line',
};

export function Badge({
  tone = 'muted',
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
