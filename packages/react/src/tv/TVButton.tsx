import type { ComponentPropsWithRef } from 'react';

export interface TVButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  label: string;
}

/** TV library Button. Focus and press states are driven by browser interaction. */
export function TVButton({ label, className = '', type = 'button', ...props }: TVButtonProps) {
  return <button {...props} type={type} className={`mds-tv-button ${className}`.trim()}>{label}</button>;
}
