import { useEffect, useRef, useState } from 'react';
import { NAV_ITEMS, cx } from '../lib/utils';
import { Ambience } from '../lib/ambience';
import { useActiveSection } from '../hooks/useActiveSection';
import { useContent } from '../i18n/content';

const IDS = NAV_ITEMS.map((i) => i.id);

/** Original pixel mark for the menu bar: a tiny floppy disk. */
function DiskMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      <path fill="currentColor" d="M1 1h12l2 2v12H1z" />
      <path fill="var(--paper)" d="M4 2h7v4H4zM3 9h10v5H3z" />
      <path fill="currentColor" d="M8 3h2v2H8zM4 10h8v1H4zM4 12h6v1H4z" />
    </svg>
  );
}

/** Pixel speaker: sound waves while playing, a cross while silent. */
function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      <path fill="currentColor" d="M1 5h3l4-4h1v14H8l-4-4H1z" />
      {on ? (
        <path fill="currentColor" d="M11 6h1v4h-1zM13 4h1v8h-1zM12 5h1v1h-1zM12 10h1v1h-1z" />
      ) : (
        <path
          fill="currentColor"
          d="M10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v2h-1zM13 6h1v1h-1zM14 5h1v1h-1zM11 9h1v1h-1zM10 10h1v1h-1zM13 9h1v1h-1zM14 10h1v1h-1z"
        />
      )}
    </svg>
  );
}

/** Menu bar speaker that plays and stops the generated ambient loop. */
function SoundButton() {
  const [on, setOn] = useState(false);
  const player = useRef<Ambience | null>(null);

  // Stop the music if the page goes away mid-play.
  useEffect(() => () => player.current?.stop(), []);

  const toggle = () => {
    // Created on the first press: browsers only allow sound after a click.
    player.current ??= new Ambience();
    if (on) player.current.stop();
    else void player.current.start();
    setOn(!on);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Stop the music' : 'Play underwater ambient music'}
      title={on ? 'Stop the music' : 'Play music'}
      className="menubar-item menubar-sound"
    >
      <SpeakerIcon on={on} />
    </button>
  );
}

/** Day and time, as the menu bar clock shows it. */
function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const day = now.toLocaleDateString('en-US', { weekday: 'short' });
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return { day, time };
}

/** Fixed menu bar: section menus on wide screens, one pull-down menu on phones. */
export function Navbar() {
  const { ui } = useContent();
  const active = useActiveSection(IDS);
  const [open, setOpen] = useState(false);
  const { day, time } = useClock();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the pull-down on an outside tap or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    // Land the section's heading just below the menu bar.
    const barH = document.querySelector('.menubar')?.getBoundingClientRect().height ?? 0;
    const padTop = parseFloat(getComputedStyle(el).paddingTop) || 0;
    const top = el.getBoundingClientRect().top + window.scrollY - barH - 14 + padTop;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <header className="menubar">
      <div ref={menuRef} className="relative flex md:hidden">
        <button
          type="button"
          className="menubar-item"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((v) => !v)}
        >
          <DiskMark />
          Anis Mselmi
          <span aria-hidden className="text-[10px]">▾</span>
        </button>
        {open && (
          <nav className="menu" aria-label="Sections">
            {NAV_ITEMS.map((item, i) => (
              <div key={item.id}>
                {i === 1 && <hr />}
                <a
                  href={`#${item.id}`}
                  onClick={go(item.id)}
                  className={cx('!pl-8', active === item.id && 'is-active')}
                >
                  {ui.nav[item.id]}
                </a>
              </div>
            ))}
          </nav>
        )}
      </div>

      <a href="#hero" onClick={go('hero')} className="menubar-item hidden md:inline-flex" aria-label="Home">
        <DiskMark />
      </a>
      <nav className="hidden md:flex" aria-label="Sections">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={go(item.id)}
            className={cx('menubar-item', active === item.id && 'is-active')}
          >
            {ui.nav[item.id]}
          </a>
        ))}
      </nav>

      <SoundButton />
      <span className="menubar-item menubar-clock" aria-label={`${day} ${time}`}>
        <span className="hidden sm:inline">{day}&nbsp;</span>
        {time}
      </span>
    </header>
  );
}
