import { useEffect, useRef } from 'react';
import type { ComponentPropsWithRef, MouseEvent, KeyboardEvent } from 'react';
import { tokens } from '@mds/tokens';

export interface TVButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  label: string;
}

/** TV library Button. Focus and press states are driven by browser interaction. */
export function TVButton({ label, className = '', type = 'button', onClick, onKeyDown, onKeyUp, onBlur, ...props }: TVButtonProps) {
  const feedback = useRef<Animation | null>(null);
  const scaleFeedback = useRef<Animation | null>(null);
  const heldKeys = useRef(new Set<string>());
  useEffect(() => {
    const reset = () => heldKeys.current.clear();
    window.addEventListener('blur', reset);
    return () => { window.removeEventListener('blur', reset); feedback.current?.cancel(); scaleFeedback.current?.cancel(); };
  }, []);
  const keyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    if (event.repeat || heldKeys.current.has(event.key)) return;
    heldKeys.current.add(event.key);
    event.currentTarget.click();
  };
  const keyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyUp?.(event);
    if (event.key !== 'Enter' && event.key !== ' ') return;
    heldKeys.current.delete(event.key);
    event.preventDefault();
  };
  const activate = (event: MouseEvent<HTMLButtonElement>) => {
    feedback.current?.cancel();
    scaleFeedback.current?.cancel();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const release = parseFloat(tokens.tvButton.releaseDuration);
      const press = parseFloat(tokens.tvButton.pressDuration);
      feedback.current = event.currentTarget.animate([
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: press / (press + release) },
        { opacity: 0, offset: 1 },
      ], { duration: press + release, easing: 'linear', pseudoElement: '::before' });
      scaleFeedback.current = event.currentTarget.animate([
        { scale: '1', offset: 0 },
        { scale: tokens.tvButton.pressedScale, offset: 0.5 },
        { scale: '1', offset: 1 },
      ], { duration: parseFloat(tokens.tvButton.scaleDuration), easing: 'linear' });
    }
    onClick?.(event);
  };
  return <button {...props} type={type} onClick={activate} onKeyDown={keyDown} onKeyUp={keyUp}
    onBlur={event => { heldKeys.current.clear(); onBlur?.(event); }}
    className={`mds-tv-button ${className}`.trim()}><span className="mds-tv-button__label">{label}</span></button>;
}
