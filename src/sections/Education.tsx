import { SectionHeader } from '../components/SectionHeader';
import { sectionIndex } from '../lib/utils';
import { TicketCards, type TicketEntry } from '../components/TicketCards';
import { useContent } from '../i18n/content';

export function Education() {
  const { education, ui } = useContent();

  const entries: TicketEntry[] = education.map((item, i) => ({
    mark: item.years.split('–')[0].trim(),
    when: item.years,
    title: item.title,
    org: item.school,
    body: item.detail,
    current: i === 0,
  }));

  return (
    <section id="education" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('education')}
          title={ui.sections.education.title}
          standfirst={ui.sections.education.standfirst}
        />
        <TicketCards entries={entries} currentLabel={ui.education.current} />
      </div>
    </section>
  );
}
