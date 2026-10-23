import { Github, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/content';

/** Closing row of contact icons and a back-to-top button. */
export function Footer() {
  return (
    <footer className="border-t-2 border-ink">
      <div className="shell flex items-center justify-center gap-3 py-6 sm:py-8">
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className="border border-ink p-2.5 transition-colors hover:bg-ink hover:text-paper" aria-label="GitHub">
          <Github size={16} />
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="border border-ink p-2.5 transition-colors hover:bg-ink hover:text-paper" aria-label="LinkedIn">
          <Linkedin size={16} />
        </a>
        <a href={`mailto:${PROFILE.email}`} className="border border-ink p-2.5 transition-colors hover:bg-ink hover:text-paper" aria-label="Email">
          <Mail size={16} />
        </a>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="border border-ink p-2.5 transition-colors hover:border-accent hover:bg-accent hover:text-paper"
          aria-label="Back to top"
        >
          <ArrowUp size={16} />
        </button>
      </div>
    </footer>
  );
}
