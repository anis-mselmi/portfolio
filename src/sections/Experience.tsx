import { SectionHeader } from '../components/SectionHeader';
import { sectionIndex } from '../lib/utils';
import { TerminalTabs, type TermEntry } from '../components/TerminalTabs';
import { useContent } from '../i18n/content';

const toFile = (org: string) =>
  org
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '.log';

export function Experience() {
  const { work, ui } = useContent();

  const entries: TermEntry[] = work.map((job) => ({
    file: toFile(job.org),
    when: job.period,
    title: job.role,
    org: job.org,
    points: job.points,
    tags: job.tags,
  }));

  return (
    <section id="experience" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('experience')}
          title={ui.sections.experience.title}
          standfirst={ui.sections.experience.standfirst}
        />
        <TerminalTabs path="experience" entries={entries} currentLabel={ui.experience.active} />
      </div>
    </section>
  );
}
