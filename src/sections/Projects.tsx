import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { assetUrl, sectionIndex } from '../lib/utils';
import { useContent } from '../i18n/content';
import { useIsMobile } from '../hooks/useIsMobile';

export function Projects() {
  const { projects, ui } = useContent();
  // Phones show these in a sideways swipe row; a per-card reveal would pop cards in mid-swipe.
  const isMobile = useIsMobile();
  return (
    <section id="projects" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('projects')}
          title={ui.sections.projects.title}
          standfirst={ui.sections.projects.standfirst}
        />

        <div className="-mx-[4vw] flex snap-x snap-mandatory scroll-px-[4vw] gap-3 overflow-x-auto px-[4vw] pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3">
          {projects.map((project, i) => (
            <motion.a
              key={project.name}
              href={project.link}
              target="_blank"
              rel="noreferrer"
              initial={isMobile ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="print-card group flex w-[43vw] shrink-0 snap-start flex-col sm:w-auto"
            >
              <div className="relative h-28 overflow-hidden border-b-2 border-ink sm:h-56">
                <img
                  src={assetUrl(project.image)}
                  alt={project.name}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:grayscale-0"
                  style={{ objectFit: project.fit ?? 'cover' }}
                />
                <span className="absolute right-0 top-0 grid h-7 w-7 place-items-center sm:h-9 sm:w-9 bg-ink text-paper transition-colors group-hover:bg-accent">
                  <ArrowUpRight size={16} />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-2.5 sm:p-4">
                <div className="meta text-accent-deep">{ui.projects.dispatch} {String(i + 1).padStart(2, '0')}</div>
                <h3 className="headline mt-1 min-h-[2.5em] break-words text-sm leading-tight sm:min-h-0 sm:text-xl">{project.name}</h3>
                <p className="mt-1 line-clamp-4 min-h-[5.5em] flex-1 text-[11px] leading-snug text-ink-soft sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-normal">{project.desc}</p>
                <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                  {project.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
