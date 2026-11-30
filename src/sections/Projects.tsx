import { SectionHeader } from '../components/SectionHeader';
import { WinBar } from '../components/WinBar';
import { assetUrl, sectionIndex } from '../lib/utils';
import { useContent } from '../i18n/content';

export function Projects() {
  const { projects, ui } = useContent();
  return (
    <section id="projects" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('projects')}
          title={ui.sections.projects.title}
          standfirst={ui.sections.projects.standfirst}
        />

        <div className="-mx-[4vw] flex snap-x snap-mandatory scroll-px-[4vw] gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[4vw] pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {projects.map((project) => (
            <a
              key={project.name}
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="win win-card group flex w-[43vw] shrink-0 snap-start select-none flex-col sm:w-auto sm:select-text"
            >
              <WinBar as="h3" title={project.name}>
                {project.name}
              </WinBar>
              <div className="mono-photo-wrap h-28 overflow-hidden border-b border-ink bg-platinum sm:h-56">
                <img
                  src={assetUrl(project.image)}
                  alt={project.name}
                  loading="lazy"
                  className="mono-photo h-full w-full object-cover"
                  style={{ objectFit: project.fit ?? 'cover' }}
                />
              </div>
              <div className="flex h-[8.2rem] flex-none flex-col overflow-hidden p-2.5 sm:flex-1 sm:h-auto sm:min-h-[17rem] sm:overflow-visible sm:p-4 lg:min-h-[13.75rem]">
                <p className="line-clamp-5 min-h-[6.6em] flex-1 text-[12px] leading-snug text-ink-soft sm:line-clamp-none sm:min-h-0 sm:text-[0.95rem] sm:leading-normal">
                  {project.desc}
                </p>
                <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                  {project.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
