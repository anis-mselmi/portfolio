import { SectionHeader } from '../components/SectionHeader';
import { sectionIndex } from '../lib/utils';
import { TicketCards, type TicketEntry } from '../components/TicketCards';
import { useContent } from '../i18n/content';

export function Experience() {
  const { work, ui } = useContent();

  // One sentence per post, no tags — keeps these tickets the size of the Academic Record ones.
  const entries: TicketEntry[] = work.map((job, i) => ({
    mark: String(i + 1).padStart(2, '0'),
    when: job.period,
    title: job.role,
    org: job.org,
    body: job.points[0],
  }));

  return (
    <section id="experience" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('experience')}
          title={ui.sections.experience.title}
          standfirst={ui.sections.experience.standfirst}
        />
        <TicketCards entries={entries} currentLabel={ui.experience.active} />
      </div>
    </section>
  );
}
