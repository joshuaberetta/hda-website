import { IconChevronDown } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import classes from './Fold.module.css';

/**
 * Text folded away behind a toggle styled like an arrow link. A native
 * <details>: it opens without JavaScript, and the text stays in the
 * prerendered page for search engines.
 */
export function Fold({ show, hide, onDark, children }: { show: string; hide: string; onDark?: boolean; children: ReactNode }) {
  return (
    <details className={classes.root} data-on-dark={onDark || undefined}>
      <summary className={classes.toggle}>
        <span data-show>{show}</span>
        <span data-hide>{hide}</span>
        <IconChevronDown size={16} stroke={2} className={classes.chevron} aria-hidden />
      </summary>
      <div className={classes.body}>{children}</div>
    </details>
  );
}
