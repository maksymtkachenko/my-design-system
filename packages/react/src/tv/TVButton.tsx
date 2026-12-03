import { useEffect, useRef } from 'react';
import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { tokens } from '@mds/tokens';

export interface TVButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  label: string;
}

/** TV library Button. Focus and press states are driven by browser interaction. */
export function TVButton({ label, className = '', type = 'button', onClick, ...props }: TVButtonProps) {
  const feedback = useRef<Animation | null>(null);
  useEffect(() => () => feedback.current?.cancel(), []);
  const activate = (event: MouseEvent<HTMLButtonElement>) => {
    feedback.current?.cancel();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const press = parseFloat(tokens.tvButton.pressDuration);
      const release = parseFloat(tokens.tvButton.releaseDuration);
      feedback.current = event.currentTarget.animate([
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: press / (press + release) },
        { opacity: 0, offset: 1 },
      ], { duration: press + release, easing: 'linear', pseudoElement: '::before' });
    }
    onClick?.(event);
  };
  return <button {...props} type={type} onClick={activate} className={`mds-tv-button ${className}`.trim()}><span className="mds-tv-button__label">{label}</span></button>;
}
