import { useContent } from '../i18n/content';

const ITEMS = [
  'JAVA', 'PYTHON', 'MACHINE LEARNING', 'RAG PIPELINES', 'LLMs', 'PYTORCH',
  'DEEP LEARNING', 'DOCKER', 'CI/CD', 'LINUX', 'GIT', 'SPRING BOOT',
  'COMPUTER VISION', 'SCIKIT-LEARN', 'SQL', 'DATA ENGINEERING',
  'PROMPT ENGINEERING', 'CUDA', 'TRANSFORMERS',
];

/** Newspaper-style running headline ticker. */
export function Ticker() {
  const { ui } = useContent();
  return (
    <div className="border-y-2 border-ink bg-ink text-paper">
      <div className="flex items-stretch overflow-hidden">
        <span className="flex shrink-0 items-center bg-accent px-2.5 font-mono text-[0.6rem] font-bold uppercase tracking-wider text-paper sm:px-4 sm:text-xs sm:tracking-widest">
          {ui.ticker.label}
        </span>
        <div className="relative flex-1 overflow-hidden py-1.5 sm:py-2">
          <div className="ticker-track">
            {[...ITEMS, ...ITEMS].map((t, i) => (
              <span key={i} className="flex shrink-0 items-center font-mono text-[0.6rem] tracking-wider sm:text-xs sm:tracking-widest">
                <span className="px-3.5 sm:px-6">{t}</span>
                <span className="text-[0.55rem] text-accent sm:text-xs">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
