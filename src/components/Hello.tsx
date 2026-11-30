import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SEEN_KEY = 'hello-seen';
const DRAW_S = 2.4;
const HOLD_MS = 3300;

/** One continuous cursive stroke: h, e, l, l, o and a short exit flourish. */
const HELLO_PATH =
  'M30 150 C60 140 110 90 110 52 C110 22 80 22 78 52 C76 100 72 140 70 165 ' +
  'C80 120 100 104 115 110 C130 116 128 140 128 160 C130 170 150 166 165 146 ' +
  'C175 131 200 126 200 110 C200 95 175 95 170 115 C165 140 180 166 205 161 ' +
  'C220 158 230 146 238 131 C255 100 275 52 265 31 C255 16 238 35 240 80 ' +
  'C242 120 245 161 265 162 C280 163 290 146 298 131 C315 100 335 52 325 31 ' +
  'C315 16 298 35 300 80 C302 120 305 161 325 162 C340 163 352 150 360 136 ' +
  'C366 121 385 108 400 112 C425 118 425 160 400 163 C378 166 368 140 380 122 ' +
  'C390 110 410 108 425 112 C440 116 455 112 472 104';

function alreadySeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* private mode: the greeting simply shows again next time */
  }
}

const prefersLessMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Start-up greeting shown once per visit: "hello" writes itself, a progress
 * bar fills, then the screen clears to the desktop. Any click or key skips it.
 * Calls onDone when the desktop is visible.
 */
export function Hello({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(() => !alreadySeen() && !prefersLessMotion());

  // Nothing to show: hand over to the desktop straight away.
  useEffect(() => {
    if (!show) onDone();
    // Only on mount: later the exit animation calls onDone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!show) return;
    markSeen();
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const timer = window.setTimeout(() => setShow(false), HOLD_MS);
    const skip = () => setShow(false);
    window.addEventListener('keydown', skip);
    return () => {
      root.style.overflow = '';
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skip);
    };
  }, [show]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          key="hello"
          className="hello-screen"
          aria-hidden
          onClick={() => setShow(false)}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: (t: number) => Math.ceil(t * 4) / 4 }}
        >
          <svg className="hello-word" viewBox="0 0 500 200" fill="none">
            <motion.path
              d={HELLO_PATH}
              stroke="currentColor"
              strokeWidth={11}
              strokeLinecap="round"
              strokeLinejoin="round"
              // Hidden until the pen moves, so the round cap doesn't sit there as a dot.
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: DRAW_S, ease: [0.45, 0.05, 0.35, 1], delay: 0.25 },
                opacity: { duration: 0.01, delay: 0.27 },
              }}
            />
          </svg>
          <div className="hello-boot">
            <span className="pixel">Starting up…</span>
            <span className="meter hello-meter">
              <motion.span
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.7, ease: (t: number) => Math.floor(t * 14) / 14, delay: 0.3 }}
              />
            </span>
          </div>
          <span className="hello-skip pixel">Click anywhere to skip</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
