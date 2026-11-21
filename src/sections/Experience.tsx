import { SectionHeader } from '../components/SectionHeader';
import { assetUrl, sectionIndex } from '../lib/utils';
import { TerminalTabs, type TermEntry } from '../components/TerminalTabs';
import { useContent } from '../i18n/content';

/** Company logos, websites (and an optional short tab name), matched on the organisation name. */
const COMPANY_LOGOS: Array<{ match: RegExp; src: string; url: string; wide?: boolean; file?: string }> = [
  {
    match: /actia/i,
    src: assetUrl('/assets/images/companies/actia.webp'),
    url: 'https://www.actia.com/',
    wide: true,
    file: 'actia.log',
  },
  {
    match: /digicoser/i,
    src: assetUrl('/assets/images/companies/digicoser.webp'),
    url: 'https://digicoser.com/',
    wide: true,
  },
];

const toFile = (org: string) =>
  org
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '.log';

export function Experience() {
  const { work, ui } = useContent();

  const entries: TermEntry[] = work.map((job) => {
    const logo = COMPANY_LOGOS.find((l) => l.match.test(job.org));
    return {
      file: logo?.file ?? toFile(job.org),
      when: job.period,
      title: job.role,
      org: job.org,
      points: job.points,
      tags: job.tags,
      url: logo?.url,
      logo: logo && { src: logo.src, alt: job.org, wide: logo.wide },
    };
  });

  return (
    <section id="experience" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('experience')}
          title={ui.sections.experience.title}
          standfirst={ui.sections.experience.standfirst}
        />
        <TerminalTabs path="experience" entries={entries} currentLabel={ui.experience.active} tabIcons={false} stacked />
      </div>
    </section>
  );
}
