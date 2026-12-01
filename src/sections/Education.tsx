import { SectionHeader } from '../components/SectionHeader';
import { assetUrl, sectionIndex } from '../lib/utils';
import { TerminalTabs, type TermEntry } from '../components/TerminalTabs';
import { useContent } from '../i18n/content';

/** Logo and terminal file name per institution, matched on the school name. */
const SCHOOLS: Array<{ match: RegExp; file: string; logo: string; url: string }> = [
  {
    match: /polytechnique/i,
    file: 'polytechnique.md',
    logo: assetUrl('/assets/images/schools/polytechnique-seal.webp'),
    url: 'https://www.polytecsousse.tn/',
  },
  {
    match: /lumi[eè]res/i,
    file: 'lycee-lumieres.md',
    logo: assetUrl('/assets/images/schools/lumieres-crest.webp'),
    url: 'https://lpl.tn/',
  },
];

export function Education() {
  const { education, ui } = useContent();

  // Data lists the newest first; the terminal shows them oldest first (Lycée, then Polytechnique).
  const entries: TermEntry[] = education.map((item, i) => {
    const school = SCHOOLS.find((s) => s.match.test(item.school));
    return {
      file: school?.file ?? `entry-${i + 1}.md`,
      when: item.years,
      title: item.title,
      org: item.school,
      body: item.detail,
      current: i === 0,
      url: school?.url,
      logo: school && { src: school.logo, alt: item.school },
      // The Baccalauréat was earned with honors.
      honor: /lumi[eè]res/i.test(item.school) ? ui.education.honors : undefined,
      // École Polytechnique's engineering programme is EUR-ACE accredited.
      badge: /polytechnique/i.test(item.school)
        ? {
            src: assetUrl('/assets/images/schools/eur-ace.webp'),
            alt: ui.education.eurAce,
            label: ui.education.accredited,
          }
        : undefined,
    };
  }).reverse();

  return (
    <section id="education" className="section">
      <div className="shell">
        <SectionHeader
          index={sectionIndex('education')}
          title={ui.sections.education.title}
          standfirst={ui.sections.education.standfirst}
        />
        <TerminalTabs path="academic" entries={entries} currentLabel={ui.education.current} stacked />
      </div>
    </section>
  );
}
