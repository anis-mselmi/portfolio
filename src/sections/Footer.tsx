import { Github, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/content';
import { clickSound } from '../lib/keyclick';

/** Closing platinum strip: contact buttons and a back-to-top button, each with a key click. */
export function Footer() {
  return (
    <footer className="border-t border-ink bg-platinum shadow-[inset_0_1px_#fff]">
      <div className="shell flex items-center justify-center gap-3 py-4 sm:py-5">
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className="pbtn" {...clickSound} aria-label="GitHub">
          <Github size={17} />
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="pbtn" {...clickSound} aria-label="LinkedIn">
          <Linkedin size={17} />
        </a>
        <a href={`mailto:${PROFILE.email}`} className="pbtn" {...clickSound} aria-label="Email">
          <Mail size={17} />
        </a>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="pbtn"
          {...clickSound}
          aria-label="Back to top"
        >
          <ArrowUp size={17} />
        </button>
      </div>
    </footer>
  );
}
