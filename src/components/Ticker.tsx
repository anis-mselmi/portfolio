import type { CSSProperties } from 'react';
import { BrainCircuit, MessageSquareCode, type LucideIcon } from 'lucide-react';
import {
  siApacheairflow,
  siDocker,
  siGit,
  siGithubactions,
  siHuggingface,
  siLangchain,
  siLinux,
  siNvidia,
  siOllama,
  siOpencv,
  siOpenjdk,
  siPostgresql,
  siPython,
  siPytorch,
  siScikitlearn,
  siSpringboot,
  siTensorflow,
  type SimpleIcon,
} from 'simple-icons';
import { useContent } from '../i18n/content';

/** Each skill with its logo: the tool's own mark, or the tool used for it. */
const ITEMS: Array<{ label: string; icon: SimpleIcon | LucideIcon }> = [
  { label: 'Java', icon: siOpenjdk },
  { label: 'Python', icon: siPython },
  { label: 'Machine Learning', icon: BrainCircuit },
  { label: 'RAG pipelines', icon: siLangchain },
  { label: 'LLMs', icon: siOllama },
  { label: 'PyTorch', icon: siPytorch },
  { label: 'Deep Learning', icon: siTensorflow },
  { label: 'Docker', icon: siDocker },
  { label: 'CI/CD', icon: siGithubactions },
  { label: 'Linux', icon: siLinux },
  { label: 'Git', icon: siGit },
  { label: 'Spring Boot', icon: siSpringboot },
  { label: 'Computer Vision', icon: siOpencv },
  { label: 'scikit-learn', icon: siScikitlearn },
  { label: 'SQL', icon: siPostgresql },
  { label: 'Data Engineering', icon: siApacheairflow },
  { label: 'Prompt Engineering', icon: MessageSquareCode },
  { label: 'CUDA', icon: siNvidia },
  { label: 'Transformers', icon: siHuggingface },
];

function Logo({ icon }: { icon: SimpleIcon | LucideIcon }) {
  if ('path' in icon) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-[18px] sm:w-[18px]" fill="currentColor" aria-hidden>
        <path d={icon.path} />
      </svg>
    );
  }
  const Icon = icon;
  return <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2.2} aria-hidden />;
}

/** A platinum strip of tool logos, like a control strip at the screen edge. */
export function Ticker() {
  const { ui } = useContent();
  return (
    <div className="border-y border-ink bg-platinum shadow-[inset_0_1px_#fff,inset_0_-1px_#888]">
      <div className="flex items-stretch overflow-hidden">
        <span className="pixel flex shrink-0 items-center border-r border-ink bg-ink px-3 text-[0.8rem] font-semibold text-paper sm:px-4 sm:text-sm">
          {ui.ticker.label.replace(/\s*▸\s*/, '')}
        </span>
        <div className="relative flex-1 overflow-hidden py-1.5 sm:py-2">
          <ul className="ticker-track">
            {[...ITEMS, ...ITEMS].map(({ label, icon }, i) => (
              <li
                key={i}
                // The copy that makes the loop seamless is hidden from screen readers.
                aria-hidden={i >= ITEMS.length || undefined}
                title={label}
                className="ticker-logo flex shrink-0 items-center gap-1.5 px-3 font-mono text-[0.74rem] sm:gap-2 sm:px-4 sm:text-[0.82rem]"
                style={'hex' in icon ? ({ '--brand': `#${icon.hex}` } as CSSProperties) : undefined}
              >
                <Logo icon={icon} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
