import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cx } from '../lib/utils';
import { WinBar } from './WinBar';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface TermEntry {
  /** File name shown on the tab and in the `cat` command. */
  file: string;
  title: string;
  org: string;
  when: string;
  body?: ReactNode;
  points?: string[];
  tags?: string[];
  current?: boolean;
  /** `wide` for full horizontal logos (name + mark) instead of a square emblem. */
  logo?: { src: string; alt: string; wide?: boolean };
  badge?: { src: string; alt: string; label: string };
  /** Website the organisation name links to. */
  url?: string;
  /** Distinction shown as a gold seal next to the organisation name, e.g. "With honors". */
  honor?: string;
}

const TYPE_MS = 28;

const hashtag = (s: string) =>
  '#' +
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function Prompt({ path, children }: { path: string; children?: ReactNode }) {
  return (
    <p className="tt-prompt">
      <span className="tt-user">anis@portfolio</span>
      <span className="tt-punct">:</span>
      <span className="tt-path">~/{path}</span>
      <span className="tt-punct">$ </span>
      {children}
    </p>
  );
}

/**
 * A compact terminal with one tab per entry. Switching tabs types `cat <file>`
 * and then reveals the file; every panel shares one grid cell, so the window is
 * always as tall as its longest entry and never jumps.
 */
export function TerminalTabs({
  path,
  entries,
  currentLabel,
  tabIcons = true,
  stacked = false,
}: {
  path: string;
  entries: TermEntry[];
  currentLabel: string;
  /** Show each entry's logo on its tab. */
  tabIcons?: boolean;
  /** No tabs: `cat` every file at once and list the entries one after another. */
  stacked?: boolean;
}) {
  const uid = useId();
  const reduced = usePrefersReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  // Always open on the first tab; the current entry is marked by its live dot instead.
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const [typed, setTyped] = useState(0);

  // Every file shares the same extension here, so a glob keeps the prompt short on phones.
  const command = stacked
    ? `cat *${entries[0].file.slice(entries[0].file.lastIndexOf('.'))}`
    : `cat ${entries[active].file}`;
  const isOpen = (i: number) => stacked || i === active;
  const done = typed >= command.length;

  // Type the command once the window is on screen, and again on every tab switch.
  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      setTyped(command.length);
      return;
    }
    setTyped(0);
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setTyped(n);
      if (n >= command.length) window.clearInterval(id);
    }, TYPE_MS);
    return () => window.clearInterval(id);
  }, [command, seen, reduced]);

  const select = (i: number) => {
    setActive(i);
    tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = entries.length - 1;
    if (e.key === 'ArrowRight') select(active === last ? 0 : active + 1);
    else if (e.key === 'ArrowLeft') select(active === 0 ? last : active - 1);
    else if (e.key === 'Home') select(0);
    else if (e.key === 'End') select(last);
    else return;
    e.preventDefault();
  };

  return (
    <motion.div
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      onViewportEnter={() => setSeen(true)}
      className="tt"
    >
      {/* Title bar and Finder-style info strip */}
      <WinBar>~/{path}</WinBar>
      <div className="win-info">
        <span>{entries.length} {entries.length === 1 ? 'item' : 'items'}</span>
        <span>anis@portfolio</span>
      </div>

      {/* One tab per entry */}
      {!stacked && (
        <div className="tt-tabs" role="tablist" aria-label={path}>
          {entries.map((e, i) => (
            <button
              key={e.file}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${uid}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`${uid}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKeyDown}
              className={cx('tt-tab', i === active && 'is-active')}
            >
              {tabIcons && e.logo && (
                <img src={e.logo.src} alt="" aria-hidden loading="lazy" className={cx(e.logo.wide && 'is-wide')} />
              )}
              <span>{e.file}</span>
              {e.current && <span className="tt-live" aria-hidden />}
            </button>
          ))}
        </div>
      )}

      <div className="tt-body">
        <Prompt path={path}>
          <span className="tt-cmd">{command.slice(0, typed)}</span>
          {!done && <span className="tt-cursor" aria-hidden />}
        </Prompt>

        {/* Tabbed: all panels share one cell, so the window takes the tallest one's height.
            Stacked: the entries simply follow one another. */}
        <div className={cx('tt-stack', stacked && 'is-list')}>
          {entries.map((e, i) => (
            <section
              key={e.file}
              id={`${uid}-panel-${i}`}
              role={stacked ? undefined : 'tabpanel'}
              aria-labelledby={stacked ? undefined : `${uid}-tab-${i}`}
              className={cx('tt-panel', isOpen(i) && 'is-active', isOpen(i) && done && 'is-shown')}
            >
              <div className="tt-head">
                {e.logo && (
                  <span className={cx('tt-logo', e.logo.wide && 'is-wide')}>
                    <img src={e.logo.src} alt={e.logo.alt} loading="lazy" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  {/* School / company first, then what was done there */}
                  <p className="tt-orgline">
                    {e.url ? (
                      <a
                        href={e.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isOpen(i) ? 0 : -1}
                        className="tt-org tt-link"
                      >
                        {e.org} ↗
                      </a>
                    ) : (
                      <span className="tt-org">{e.org}</span>
                    )}
                    {e.honor && <span className="tt-honor">★ {e.honor}</span>}
                  </p>
                  <h3 className="tt-title">{e.title}</h3>
                  <p className="tt-meta">
                    <span className="tt-when">{e.when}</span>
                  </p>
                </div>
                {e.current && <span className="tt-status">● {currentLabel}</span>}
              </div>

              {e.body && <p className="tt-text">{e.body}</p>}
              {e.points && e.points.length > 0 && (
                <ul className="tt-points">
                  {e.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}

              {(e.tags?.length || e.badge) && (
                <div className="tt-foot">
                  {e.tags && e.tags.length > 0 && (
                    <span className="tt-tags">{e.tags.map(hashtag).join('  ')}</span>
                  )}
                  {e.badge && (
                    <span className="tt-badge" title={e.badge.alt}>
                      <span className="tt-ok">✔</span> {e.badge.label}
                      <img src={e.badge.src} alt={e.badge.alt} loading="lazy" />
                    </span>
                  )}
                </div>
              )}
            </section>
          ))}
        </div>

        <Prompt path={path}>{done && <span className="tt-cursor" aria-hidden />}</Prompt>
      </div>
    </motion.div>
  );
}
