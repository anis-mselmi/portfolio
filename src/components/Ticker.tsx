import type { CSSProperties } from 'react';
import {
  siDocker,
  siFastapi,
  siGit,
  siGithub,
  siHuggingface,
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
  siStreamlit,
  siTensorflow,
  type SimpleIcon,
} from 'simple-icons';
import { useContent } from '../i18n/content';

/** Each tool with its own official logo, named exactly as the logo. */
const ITEMS: Array<{ label: string; icon: SimpleIcon }> = [
  { label: 'Java', icon: siOpenjdk },
  { label: 'Python', icon: siPython },
  { label: 'Ollama', icon: siOllama },
  { label: 'PyTorch', icon: siPytorch },
  { label: 'TensorFlow', icon: siTensorflow },
  { label: 'OpenCV', icon: siOpencv },
  { label: 'Docker', icon: siDocker },
  { label: 'Linux', icon: siLinux },
  { label: 'Git', icon: siGit },
  { label: 'GitHub', icon: siGithub },
  { label: 'Spring Boot', icon: siSpringboot },
  { label: 'FastAPI', icon: siFastapi },
  { label: 'Streamlit', icon: siStreamlit },
  { label: 'scikit-learn', icon: siScikitlearn },
  { label: 'PostgreSQL', icon: siPostgresql },
  { label: 'NVIDIA CUDA', icon: siNvidia },
  { label: 'Hugging Face', icon: siHuggingface },
];

function Logo({ icon }: { icon: SimpleIcon }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-[18px] sm:w-[18px]" fill="currentColor" aria-hidden>
      <path d={icon.path} />
    </svg>
  );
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
                className="ticker-logo flex shrink-0 items-center whitespace-nowrap gap-1.5 px-3 font-mono text-[0.74rem] sm:gap-2 sm:px-4 sm:text-[0.82rem]"
                style={{ '--brand': `#${icon.hex}` } as CSSProperties}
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
