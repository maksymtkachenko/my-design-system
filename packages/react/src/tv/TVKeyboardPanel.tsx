import type { HTMLAttributes } from 'react';

export interface TVKeyboardPanelProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
}

/** Clips the 400ms OSK slide, disables hidden controls and respects reduced motion. */
export function TVKeyboardPanel({ open, children, className = '', ...props }: TVKeyboardPanelProps) {
  return <div {...props} className={`mds-tv-keyboard-panel ${className}`.trim()} aria-hidden={!open} inert={!open}>
    <div className="mds-tv-keyboard-panel__surface" data-open={open}>{children}</div>
  </div>;
}
