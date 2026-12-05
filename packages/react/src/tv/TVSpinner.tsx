import { useEffect, useId } from 'react';
import type { HTMLAttributes } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { assets } from '@mds/icons';
import { tokens } from '@mds/tokens';
import { sampleSpinnerAngles, spinnerArcPath } from './tvSpinnerMotion.js';

export interface TVSpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  size?: 'medium' | 'large';
  /** Localizable accessible status; no visible text is added to the authored artwork. */
  label?: string;
  /** Use when a parent already announces loading, to avoid duplicate announcements. */
  decorative?: boolean;
}

const artwork = {
  large: { back: { width: 171.615, height: 172, x: 0, y: 0.0003356933594 },
    front: { width: 69.0935, height: 72.6593, x: 101.5093994140625, y: 96.9539794921875 } },
  medium: { back: { width: 71.8058, height: 71.9972, x: 0, y: 0.0028381347656 },
    front: { width: 28.9403, height: 30.3923, x: 42.4132080078125, y: 40.5310668945312 } },
};

/** Original TV spinner layers and coordinated six-second Figma timeline, 8575:630. */
export function TVSpinner({ size = 'large', label = 'Loading', decorative = false, className = '',
  ...props }: TVSpinnerProps) {
  const reducedMotion = useReducedMotion();
  const gradientId = useId().replace(/:/g, '');
  const seconds = useMotionValue(0);
  const backRotation = useTransform(seconds, [0, 6], [0, 360]);
  const frontRotation = useTransform(seconds, [0, 6], [0, 1440]);
  const dimension = size === 'large' ? tokens.tvSpinner.largeSize : tokens.tvSpinner.mediumSize;
  const innerRatio = size === 'large' ? 0.8999999761581421 : 0.8790000081062317;
  const path = useTransform(seconds, time => {
    const angles = sampleSpinnerAngles(time);
    return spinnerArcPath(dimension, innerRatio, angles.start, angles.end);
  });
  useEffect(() => {
    seconds.set(0);
    if (reducedMotion) return;
    const controls = animate(seconds, [0, 6], { duration: parseFloat(tokens.tvSpinner.duration) / 1000, ease: 'linear', repeat: Infinity });
    return () => controls.stop();
  }, [seconds, reducedMotion, size]);

  return <span {...props} className={`mds-tv-spinner mds-tv-spinner--${size} ${className}`.trim()}
    role={decorative ? undefined : 'status'} aria-label={decorative ? undefined : label}
    aria-live={decorative ? undefined : 'polite'} aria-hidden={decorative || undefined}>
    {(['back', 'front'] as const).map(layer => {
      const geometry = artwork[size][layer];
      return <motion.span key={layer} className={`mds-tv-spinner__layer mds-tv-spinner__${layer}`} aria-hidden="true"
        style={{ rotate: reducedMotion ? 0 : layer === 'back' ? backRotation : frontRotation }}>
        {layer === 'front' && !reducedMotion ? <svg width={dimension} height={dimension} viewBox={`0 0 ${dimension} ${dimension}`}>
          <defs><linearGradient id={gradientId} x1={dimension / 2} y1="0" x2={dimension / 2} y2={dimension} gradientUnits="userSpaceOnUse">
            <stop stopColor="#1EBCF8" /><stop offset="1" stopColor="#624297" />
          </linearGradient></defs>
          <motion.path d={path} fill={`url(#${gradientId})`} fillRule="evenodd" />
        </svg> : <img alt="" draggable={false} width={geometry.width} height={geometry.height}
          style={{ left: geometry.x, top: geometry.y }}
          src={`data:image/svg+xml,${encodeURIComponent(assets[`tv-spinner-${size}-${layer}`])}`} />}
      </motion.span>;
    })}
  </span>;
}
