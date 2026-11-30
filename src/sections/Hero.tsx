import { motion } from 'framer-motion';
import { Github, Linkedin, FileText, CalendarDays, type LucideIcon } from 'lucide-react';
import { PROFILE } from '../data/content';
import { assetUrl, cx } from '../lib/utils';
import { Stat } from '../components/Stat';
import { WinBar } from '../components/WinBar';
import { useContent } from '../i18n/content';

const HERO_IMG = assetUrl('/assets/images/profile/anis.jpg');

const TOTAL_CERTS = 24;
// Headline counts; the sections below show only a selection.
const TOTAL_WINS = 10;
const TOTAL_PROJECTS = 8;
const MAX_STAT = Math.max(TOTAL_CERTS, TOTAL_WINS, TOTAL_PROJECTS);

/** Low frame-rate easing: the window grows in a few hard steps, like a 90s zoom. */
const stepped = (n: number) => (t: number) => Math.min(1, Math.ceil(t * n) / n);

export function Hero({ ready = true }: { ready?: boolean }) {
  const { ui } = useContent();
  // encodeURIComponent (not URLSearchParams) so spaces become %20 — some mail
  // apps show a literal "+" otherwise.
  const bookingHref =
    `mailto:${PROFILE.email}` +
    `?subject=${encodeURIComponent(ui.contact.mailSubject)}` +
    `&body=${encodeURIComponent(ui.contact.mailBody)}`;

  const icons: Array<{ href: string; label: string; Icon: LucideIcon; doc?: boolean; external?: boolean }> = [
    { href: PROFILE.github, label: 'GitHub', Icon: Github, external: true },
    { href: PROFILE.linkedin, label: 'LinkedIn', Icon: Linkedin, external: true },
    { href: PROFILE.cv, label: ui.hero.cv, Icon: FileText, doc: true, external: true },
    { href: bookingHref, label: ui.contact.cta, Icon: CalendarDays },
  ];

  return (
    <header id="hero" className="section !pb-10 !pt-[calc(var(--menubar-h)+1.75rem)] sm:!pb-14 sm:!pt-[calc(var(--menubar-h)+3rem)]">
      <div className="shell grid gap-6 lg:grid-cols-[1fr_auto] lg:gap-10">
        {/* The "About" window zooms open on load */}
        <motion.div
          initial={{ opacity: 0, scale: 0.15 }}
          animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.15 }}
          transition={{ duration: 0.42, ease: stepped(6) }}
          style={{ transformOrigin: '90% 10%' }}
          className="win"
        >
          <WinBar>About Anis</WinBar>
          <div className="grid gap-6 p-4 sm:grid-cols-[1fr_15rem] sm:gap-8 sm:p-7 lg:grid-cols-[1fr_17rem]">
            <div className="min-w-0">
              <h1 className="pixel text-[clamp(2.6rem,10vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.01em]">
                Anis Mselmi
              </h1>
              <p className="mt-3 inline-block bg-hilite px-2 py-0.5 text-[1rem] font-bold sm:text-[1.15rem]">
                {ui.hero.kicker}
              </p>
              <p className="mt-4 max-w-[34rem] text-[1.02rem] leading-relaxed text-ink-soft sm:text-[1.12rem]">
                {ui.hero.lede}
              </p>

              {/* Usage chart, like "About This Computer" */}
              <div className="mt-6 grid gap-2.5 border-t border-ink pt-4 sm:mt-7">
                <Stat end={TOTAL_CERTS} suffix="+" label={ui.hero.statCerts} share={TOTAL_CERTS / MAX_STAT} />
                <Stat end={TOTAL_WINS} suffix="+" label={ui.hero.statWins} share={TOTAL_WINS / MAX_STAT} />
                <Stat end={TOTAL_PROJECTS} suffix="+" label={ui.hero.statProjects} share={TOTAL_PROJECTS / MAX_STAT} />
              </div>
            </div>

            {/* Portrait on a black-and-white monitor; a tap or hover shows colour */}
            <figure className="well mx-auto w-full max-w-[11.5rem] self-start p-1.5 sm:max-w-none">
              <div className="mono-photo-wrap overflow-hidden border border-ink" tabIndex={0} aria-label="Anis Mselmi">
                <img src={HERO_IMG} alt="Anis Mselmi" className="mono-photo block w-full object-cover" loading="eager" />
              </div>
            </figure>
          </div>
        </motion.div>

        {/* Desktop icons */}
        <motion.nav
          aria-label="Links"
          initial="hidden"
          animate={ready ? 'shown' : 'hidden'}
          variants={{ shown: { transition: { delayChildren: 0.45, staggerChildren: 0.08 } } }}
          className="grid grid-cols-4 justify-items-center gap-2 lg:grid-cols-1 lg:content-start lg:gap-6"
        >
          {icons.map(({ href, label, Icon, doc, external }) => (
            <motion.a
              key={label}
              href={href}
              {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
              variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.01 } } }}
              className="desk-icon"
            >
              <span className={cx('desk-icon-art', doc && 'is-doc')}>
                <Icon size={doc ? 20 : 24} strokeWidth={2} />
              </span>
              <span className="desk-icon-label">{label}</span>
            </motion.a>
          ))}
        </motion.nav>
      </div>
    </header>
  );
}
