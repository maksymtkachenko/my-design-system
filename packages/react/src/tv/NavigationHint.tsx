import { motion, useReducedMotion } from 'motion/react';
import { assets } from '@mds/icons';

// Figma Navigation Hint 104:472: exact per-property tracks, coordinated on one 2 s timeline.
const tracks = [
  {
    nodeId: 'I104:472;8551:665', name: 'lower', asset: 'tv-explore-chevron-lower',
    opacity: [1, 0, 0, 1, 1, 0, 0, 1, 1],
    opacityTimes: [0, 0.15, 0.26, 0.36, 0.5, 0.65, 0.76, 0.86, 1],
    y: [-0.16, 2.24, 3.992, -4, -2.4, -0.16, 2.24, 2.56, 3.992, -4, -2.4, -0.16],
    yTimes: [0, 0.15, 0.2595, 0.26, 0.36, 0.5, 0.65, 0.67, 0.7595, 0.76, 0.86, 1],
  },
  {
    nodeId: 'I104:472;8551:666', name: 'upper', asset: 'tv-explore-chevron-upper',
    opacity: [0.4, 0, 0, 1, 1, 0, 0, 1, 1, 0.4],
    opacityTimes: [0, 0.06, 0.17, 0.27, 0.41, 0.56, 0.67, 0.77, 0.91, 1],
    y: [1.28, 2.24, 3.992, -4, -2.4, -0.16, 2.24, 3.992, -4, -2.4, -0.16, 1.28],
    yTimes: [0, 0.06, 0.1695, 0.17, 0.27, 0.41, 0.56, 0.6695, 0.67, 0.77, 0.91, 1],
  },
];
const cycle = { duration: 2, ease: 'linear' as const, repeat: Infinity, repeatDelay: 3 };

export interface NavigationHintProps {
  text?: string;
  className?: string;
}

/** Informational only: this prompt never enters the focus order. */
export function NavigationHint({ text = 'Press DOWN to explore packages', className = '' }: NavigationHintProps) {
  const reducedMotion = useReducedMotion();
  return <div className={`mds-navigation-hint ${className}`.trim()} data-node-id="104:472">
    <span>{text}</span>
    <span className="mds-navigation-hint__icon" aria-hidden="true" data-node-id="104:408">
      {tracks.map(track => <motion.span key={`${track.nodeId}-${reducedMotion ? 'static' : 'animated'}`} data-node-id={track.nodeId}
        className={`mds-navigation-hint__arrow mds-navigation-hint__arrow--${track.name}`}
        style={{ transformOrigin: '50% 50%' }}
        transformTemplate={(_, generated) => `var(--motion-layout-transform, translate(0px)) ${generated === 'none' ? '' : generated}`}
        initial={{ opacity: track.opacity[0], y: track.y[0] }}
        animate={reducedMotion ? undefined : { opacity: track.opacity, y: track.y }}
        transition={{
          opacity: { ...cycle, times: track.opacityTimes },
          y: { ...cycle, times: track.yTimes },
        }}>
        <img alt="" src={`data:image/svg+xml;utf8,${encodeURIComponent(assets[track.asset as keyof typeof assets])}`} />
      </motion.span>)}
    </span>
  </div>;
}
