import type { ElementType, ReactNode } from 'react';

/**
 * Classic Mac title bar: close box, pinstripes, centred title, zoom box.
 * The boxes are decoration only, so they're hidden from screen readers.
 */
export function WinBar({
  children,
  as: Title = 'span',
  title,
}: {
  children: ReactNode;
  /** Element for the title, e.g. 'h3' when the bar names the window's content. */
  as?: ElementType;
  /** Full text for the tooltip when the title is cut short. */
  title?: string;
}) {
  return (
    <div className="win-bar">
      <span className="win-close" aria-hidden />
      <Title className="win-title" title={title}>
        {children}
      </Title>
      <span className="win-zoom" aria-hidden />
    </div>
  );
}
