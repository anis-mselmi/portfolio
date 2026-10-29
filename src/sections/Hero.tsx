import { motion } from 'framer-motion';
import { Github, Linkedin, FileText, CalendarDays } from 'lucide-react';
import { PROFILE } from '../data/content';
import { assetUrl } from '../lib/utils';
import { Stat } from '../components/Stat';
import { useContent } from '../i18n/content';

const HERO_IMG = assetUrl('/assets/images/profile/anis.jpg');

/** Current X (formerly Twitter) brand mark — lucide only ships the old bird. */
function XIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
const TOTAL_CERTS = 24;
// Headline counts; the sections below show only a selection.
const TOTAL_WINS = 10;
const TOTAL_PROJECTS = 8;

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function Hero() {
  const { ui } = useContent();
  // encodeURIComponent (not URLSearchParams) so spaces become %20 — some mail
  // apps show a literal "+" otherwise.
  const bookingHref =
    `mailto:${PROFILE.email}` +
    `?subject=${encodeURIComponent(ui.contact.mailSubject)}` +
    `&body=${encodeURIComponent(ui.contact.mailBody)}`;

  return (
    <header id="hero" className="section !pt-8">
      <div className="shell">
        {/* Nameplate */}
        <motion.h1
          {...fade(0.05)}
          className="headline mt-5 text-center text-[clamp(3rem,13vw,10rem)] leading-[0.86]"
        >
          Anis Mselmi
        </motion.h1>

        <motion.p {...fade(0.12)} className="kicker mt-4 text-center">
          {ui.hero.kicker}
        </motion.p>

        <hr className="rule mt-5" />

        {/* Lede grid */}
        <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: editorial lede */}
          <motion.div {...fade(0.18)}>
            <p className="lede dropcap">{ui.hero.lede}</p>

            <div className="mt-5 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-solid">
                <Github size={16} /> GitHub
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-linkedin">
                <Linkedin size={16} /> LinkedIn
              </a>
              <a
                href={PROFILE.cv}
                target="_blank"
                rel="noreferrer"
                className="btn btn-accent"
              >
                <FileText size={16} /> {ui.hero.cv}
              </a>
              <a
                href={PROFILE.x}
                target="_blank"
                rel="noreferrer"
                className="btn"
                aria-label="X (Twitter)"
              >
                <XIcon size={15} />
              </a>
              <a href={bookingHref} className="btn">
                <CalendarDays size={16} /> {ui.contact.cta}
              </a>
            </div>

            {/* By the numbers */}
            <div className="mt-6 grid grid-cols-3 gap-4 border-t-2 border-ink pt-4 text-center sm:mt-8 sm:pt-5 sm:text-left">
              <Stat end={TOTAL_CERTS} suffix="+" label={ui.hero.statCerts} />
              <Stat end={TOTAL_WINS} suffix="+" label={ui.hero.statWins} />
              <Stat end={TOTAL_PROJECTS} suffix="+" label={ui.hero.statProjects} />
            </div>
          </motion.div>

          {/* Right: halftone portrait plate */}
          <motion.figure
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="print-card mx-auto w-full max-w-[17rem] self-start p-2 sm:max-w-none sm:p-2.5"
          >
            {/* Focusable so a tap shows the colour photo on touch screens */}
            <div className="halftone overflow-hidden" tabIndex={0} aria-label="Anis Mselmi">
              <img src={HERO_IMG} alt="Anis Mselmi" className="w-full object-cover" loading="eager" />
            </div>
          </motion.figure>
        </div>
      </div>
    </header>
  );
}
