import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cx } from '../lib/utils';
import { useIsMobile } from '../hooks/useIsMobile';

export interface TicketEntry {
  /** Number printed on the stub — a year or a running number. */
  mark: string;
  when: string;
  title: string;
  org: string;
  body?: ReactNode;
  tags?: string[];
  current?: boolean;
}

/**
 * Printed tickets with a tear-off stub: notched edges, a dashed perforation,
 * the stub numeral set vertically. The current entry's stub is inked red.
 * Phones get a sideways swipe row (like the other card sections); larger screens a grid.
 */
export function TicketCards({ entries, currentLabel }: { entries: TicketEntry[]; currentLabel: string }) {
  // A per-card reveal would pop tickets in mid-swipe on the phone row.
  const isMobile = useIsMobile();

  return (
    <div className="-mx-[4vw] flex snap-x snap-mandatory scroll-px-[4vw] gap-4 overflow-x-auto px-[4vw] pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-7 sm:overflow-visible sm:px-0 sm:pb-1 lg:grid-cols-3">
      {entries.map((e, i) => (
        <motion.article
          key={`${e.title}-${e.org}`}
          initial={isMobile ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.5, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="w-[70vw] shrink-0 snap-start sm:w-auto"
        >
          <div className="ticket-wrap">
            <div className={cx('ticket', e.current && 'is-current')}>
              <div className="ticket-stub" aria-hidden>
                <span className="ticket-mark">{e.mark}</span>
              </div>

              <div className="ticket-main">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="meta text-[0.6rem] sm:text-[0.72rem]">{e.when}</span>
                  {e.current && <span className="ticket-status">● {currentLabel}</span>}
                </div>
                <h3 className="headline mt-1.5 text-base leading-snug sm:mt-2 sm:text-xl">{e.title}</h3>
                <p className="meta mt-0.5 text-[0.62rem] text-accent-deep sm:mt-1 sm:text-[0.72rem]">{e.org}</p>
                {e.body && (
                  <div className="mt-2 line-clamp-4 text-xs leading-relaxed text-ink-soft sm:mt-3 sm:line-clamp-none sm:text-sm">{e.body}</div>
                )}
                {e.tags && e.tags.length > 0 && (
                  <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                    {e.tags.map((t) => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
