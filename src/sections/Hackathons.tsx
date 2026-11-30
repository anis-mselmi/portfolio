import { SectionHeader } from '../components/SectionHeader';
import { WinBar } from '../components/WinBar';
import { assetUrl, cx, sectionIndex } from '../lib/utils';
import { useContent } from '../i18n/content';

export function Hackathons() {
  const { hackathons, ui } = useContent();
  return (
    <section id="hackathons" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('hackathons')}
          title={ui.sections.hackathons.title}
          standfirst={ui.sections.hackathons.standfirst}
        />

        <div className="-mx-[4vw] flex snap-x snap-mandatory scroll-px-[4vw] gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[4vw] pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {hackathons.map((item) => (
            <article
              key={item.title}
              // Focusable so a tap shows the photo in colour on touch screens (hover is mouse-only).
              tabIndex={0}
              className="win win-card win-award group flex w-[43vw] shrink-0 snap-start select-none flex-col sm:w-auto sm:select-text"
            >
              {/* The placing is the window's title, so it stays readable over any photo */}
              <WinBar title={item.badge}>★ {item.badge}</WinBar>
              <div className="mono-photo-wrap relative h-28 overflow-hidden border-b border-ink bg-platinum sm:h-56">
                {item.fit === 'contain' && (
                  // Fills the band with a blurred copy so a portrait poster has no empty bars.
                  <img
                    src={assetUrl(item.image)}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="mono-photo absolute inset-0 h-full w-full scale-125 object-cover blur-xl"
                  />
                )}
                <img
                  src={assetUrl(item.image)}
                  alt={item.title}
                  loading="lazy"
                  style={{ objectPosition: item.pos ?? 'center' }}
                  className={cx(
                    'mono-photo relative h-full w-full',
                    item.fit === 'contain' ? 'object-contain' : 'object-cover'
                  )}
                />
              </div>
              <div className="flex h-[8.2rem] flex-none flex-col overflow-hidden p-2.5 sm:flex-1 sm:h-auto sm:min-h-[17rem] sm:overflow-visible sm:p-4 lg:min-h-[13.75rem]">
                <h3 className="pixel min-h-[2.4em] break-words text-[0.95rem] font-bold leading-tight sm:min-h-0 sm:text-[1.3rem]">
                  {item.title}
                </h3>
                <p className="mt-1 line-clamp-3 flex-1 text-[12px] leading-snug text-ink-soft sm:mt-2 sm:line-clamp-none sm:text-[0.95rem] sm:leading-normal">
                  {item.desc}
                </p>
                <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                  {item.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
