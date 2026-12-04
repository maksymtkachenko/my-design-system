import { assets } from '@mds/icons';
import type { ComponentPropsWithRef } from 'react';

export interface TVCheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'checked' | 'defaultChecked'> {
  label: string;
  checked: boolean;
}

export function TVCheckbox({ label, className = '', checked, onKeyDown, ...props }: TVCheckboxProps) {
  return <label className={`mds-tv-checkbox ${className}`.trim()}>
    <input {...props} type="checkbox" checked={checked} onKeyDown={event => {
      onKeyDown?.(event);
      if (!event.defaultPrevented && event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat) event.currentTarget.click();
      }
    }} />
    <span className="mds-tv-checkbox__box" aria-hidden="true">
      {checked && <img alt="" src={`data:image/svg+xml;utf8,${encodeURIComponent(assets['tv-checkbox-checked'])}`} />}
    </span>
    <span>{label}</span>
  </label>;
}
