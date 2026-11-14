import { motion } from 'framer-motion';
import { SectionHeader } from '../components/SectionHeader';
import { assetUrl, cx, sectionIndex } from '../lib/utils';
import { useContent } from '../i18n/content';
import { useIsMobile } from '../hooks/useIsMobile';

export function Hackathons() {
  const { hackathons, ui } = useContent();
  // Phones show these in a sideways swipe row; a per-card reveal would pop cards in mid-swipe.
  const isMobile = useIsMobile();
  return (
    <section id="hackathons" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('hackathons')}
          title={ui.sections.hackathons.title}
          standfirst={ui.sections.hackathons.standfirst}
        />

        <div className="-mx-[4vw] flex snap-x snap-mandatory scroll-px-[4vw] gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[4vw] pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {hackathons.map((item, i) => (
            <motion.article
              key={item.title}
              initial={isMobile ? false : { opacity: 0, y: 20, rotate: i % 2 === 0 ? -0.6 : 0.6 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              // Focusable so a tap reveals the photo on touch screens (hover is mouse-only).
              tabIndex={0}
              className="print-card group flex w-[43vw] shrink-0 snap-start select-none flex-col sm:w-auto sm:select-text"
            >
              <div className="relative h-28 overflow-hidden border-b-2 sm:h-56 border-ink">
                {item.fit === 'contain' && (
                  // Fills the band with a blurred copy so a portrait poster has no empty bars.
                  <img
                    src={assetUrl(item.image)}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full scale-125 object-cover blur-xl grayscale transition-all duration-500 group-hover:grayscale-0 group-focus:grayscale-0"
                  />
                )}
                <img
                  src={assetUrl(item.image)}
                  alt={item.title}
                  loading="lazy"
                  style={{ objectPosition: item.pos ?? 'center' }}
                  className={cx(
                    'relative h-full w-full grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0 group-focus:scale-105 group-focus:grayscale-0',
                    item.fit === 'contain' ? 'object-contain' : 'object-cover'
                  )}
                />
                {/* Award stamp: solid, outlined and lifted so it reads over any photo; kept at the bottom, away from faces.
                    One line always: on phones the type scales with the card so long labels still fit. */}
                <span className="absolute bottom-1.5 left-1.5 whitespace-nowrap border-2 border-ink bg-accent px-1.5 py-0.5 font-mono text-[clamp(8px,2.45vw,10.5px)] font-extrabold uppercase leading-tight tracking-normal text-paper shadow-[2px_2px_0_0_#17130d] sm:bottom-3 sm:left-3 sm:px-3 sm:py-1.5 sm:text-sm sm:tracking-wide sm:shadow-[3px_3px_0_0_#17130d]">
                  ★ {item.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-2.5 sm:p-4">
                <div className="meta text-accent-deep">{ui.hackathons.dispatch} {String(i + 1).padStart(2, '0')}</div>
                <h3 className="headline mt-1 break-words text-sm leading-tight sm:text-xl">{item.title}</h3>
                <p className="mt-1 line-clamp-4 flex-1 text-[11px] leading-snug text-ink-soft sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-normal">{item.desc}</p>
                <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                  {item.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
