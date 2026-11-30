import { useContent } from '../i18n/content';

const ITEMS = [
  'Java', 'Python', 'Machine Learning', 'RAG pipelines', 'LLMs', 'PyTorch',
  'Deep Learning', 'Docker', 'CI/CD', 'Linux', 'Git', 'Spring Boot',
  'Computer Vision', 'scikit-learn', 'SQL', 'Data Engineering',
  'Prompt Engineering', 'CUDA', 'Transformers',
];

/** A platinum strip listing the tools, like a control strip at the screen edge. */
export function Ticker() {
  const { ui } = useContent();
  return (
    <div className="border-y border-ink bg-platinum shadow-[inset_0_1px_#fff,inset_0_-1px_#888]">
      <div className="flex items-stretch overflow-hidden">
        <span className="pixel flex shrink-0 items-center border-r border-ink bg-ink px-3 text-[0.8rem] font-semibold text-paper sm:px-4 sm:text-sm">
          {ui.ticker.label.replace(/\s*▸\s*/, '')}
        </span>
        <div className="relative flex-1 overflow-hidden py-1 sm:py-1.5">
          <div className="ticker-track">
            {[...ITEMS, ...ITEMS].map((t, i) => (
              <span key={i} className="flex shrink-0 items-center font-mono text-[0.78rem] sm:text-sm">
                <span className="px-3 sm:px-5">{t}</span>
                <span aria-hidden className="text-shade">◆</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
