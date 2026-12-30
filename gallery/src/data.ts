/** All gallery content. Edit the words here; the wall, HUD and drawer update themselves. */
export const PERSON = {
  name: 'Akriti Gautam',
  line: 'Strategy and operations, Bengaluru',
  /** Set in GitHub: Settings > Secrets and variables > Actions > Variables > CONTACT_EMAIL. Empty hides the email section. */
  email: (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim() as string,
  linkedin: 'https://www.linkedin.com/in/akritiiim/',
  github: 'https://github.com/AkritiG00',
};

export type Art =
  | 'cells' | 'peaks' | 'dial' | 'sites' | 'district' | 'solar' | 'crew' | 'network'
  | 'helmet' | 'climb' | 'bars' | 'week' | 'grid' | 'signs' | 'hello';

export type Panel = {
  chapter: number;
  art: Art;
  title: string; // on the wall; use \n to break lines
  caption: string; // on the wall, under the title
  summary: string;
  role: string;
  metrics: [value: string, label: string][];
  contact?: boolean; // show the contact buttons
};

export const CHAPTERS = ['Background', 'Core projects', 'Leadership', 'Metrics', 'Contact'];

export const PANELS: Panel[] = [
  // Background
  {
    chapter: 0, art: 'cells', title: 'It starts\nin zoology', caption: 'M.Sc., 2021 to 2023',
    summary: 'I trained as a scientist first, with an M.Sc. in Zoology from Maa Shakumbhari University.',
    role: 'Postgraduate student',
    metrics: [['M.Sc.', 'Zoology'], ['2023', 'completed']],
  },
  {
    chapter: 0, art: 'peaks', title: 'MBA at\nIIM Jammu', caption: 'IT and Strategy',
    summary: 'I moved from science to business with an MBA in IT and Strategy. Group projects included a telecom churn analysis in R and a strategy study of Paytm and India’s wallet industry.',
    role: 'MBA student',
    metrics: [['MBA', 'IT and Strategy'], ['5', 'models compared for telecom churn']],
  },
  {
    chapter: 0, art: 'dial', title: 'First clients,\nfirst models', caption: 'Bajaj Capital and Motilal Oswal',
    summary: 'At Bajaj Capital I built an Excel risk calculator and compared SIPs. At a Motilal Oswal franchise I worked on client acquisition, relationship building and investment advice.',
    role: 'Intern and live project trainee',
    metrics: [['2', 'financial services firms'], ['Excel', 'risk calculator built']],
  },
  // Core projects
  {
    chapter: 1, art: 'sites', title: '53 sites,\n80% of tickets', caption: 'Recurring Site Optimisation',
    summary: 'Most trouble tickets kept coming from the same places. I traced them to missed preventive maintenance and small cable and power faults, then had the causes fixed at each site.',
    role: 'Management Trainee, root-cause analysis',
    metrics: [['80%', 'of trouble tickets came from recurring issues'], ['53', 'sites behind them'], ['3', 'months']],
  },
  {
    chapter: 1, art: 'district', title: 'Worst district,\nzero defects', caption: 'Model District Programme',
    summary: 'I took the worst-performing district and made it defect-free by pairing new equipment with rectifications on site.',
    role: 'Management Trainee, programme delivery',
    metrics: [['89', 'equipment deployments'], ['103', 'rectifications'], ['1.5', 'months']],
  },
  {
    chapter: 1, art: 'solar', title: 'Solar across\n3,000+ sites', caption: 'Planning to audit',
    summary: 'I supported a solar programme from planning and installation to commissioning and audits. That included civil drawing changes, BOM and BOQ deviations, and material tracking.',
    role: 'Management Trainee, Indus Towers',
    metrics: [['3,000+', 'sites'], ['16', 'clusters'], ['10–15', 'sites executed a day']],
  },
  // Leadership
  {
    chapter: 2, art: 'crew', title: 'A crew of\n30 to 50', caption: 'Daily work planning',
    summary: 'I planned each day’s work for contractors, subcontractors and field staff, matched it to site priorities and monthly targets, and cleared what was blocking them.',
    role: 'Daily planning lead',
    metrics: [['30–50', 'people planned for each day'], ['Daily', 'progress and delay reviews']],
  },
  {
    chapter: 2, art: 'network', title: 'Many teams,\none plan', caption: 'Leading without formal authority',
    summary: 'I coordinated Operations, Supply Chain, Energy and two strategic vendors, from site technicians up to the Chief Operation Head.',
    role: 'Cross-functional coordinator',
    metrics: [['3', 'departments aligned'], ['2', 'strategic vendors'], ['5', 'levels, technician to operation head']],
  },
  {
    chapter: 2, art: 'helmet', title: 'Safe before\nstart', caption: 'EHS, PPE and night permits',
    summary: 'No site activity began until safety rules, protective equipment and night-work permissions were in place.',
    role: 'Site compliance',
    metrics: [['EHS', 'rules enforced'], ['PPE', 'checked before work'], ['Night', 'work permissions confirmed']],
  },
  // Metrics
  {
    chapter: 3, art: 'climb', title: 'From 12th\nto 4th', caption: 'Circle ranking',
    summary: 'Scorecard-driven governance lifted our circle’s ranking. Solar operations and maintenance finished in the top 4 of 21 circles across India.',
    role: 'Scorecards and governance',
    metrics: [['12th → 4th', 'circle ranking'], ['Top 4', 'of 21 circles in India']],
  },
  {
    chapter: 3, art: 'bars', title: 'Dashboards\nleaders use', caption: 'Power BI and Excel',
    summary: 'My Power BI dashboards support five strategic programmes and feed daily leadership reviews. The Excel reconciliation behind them brings many data sources together.',
    role: 'Reporting and analytics',
    metrics: [['5', 'strategic programmes supported'], ['21', 'operational clusters reconciled'], ['15+', 'SNMP data sources']],
  },
  {
    chapter: 3, art: 'week', title: 'Ten sheets,\nnine fixes', caption: 'Operations strategy model',
    summary: 'I built a ten-sheet Excel model covering root causes, scorecard redesign, a risk register and cost-benefit. Most of the fixes it recommended needed no budget.',
    role: 'Analyst and model owner',
    metrics: [['6 of 9', 'recommended fixes cost nothing'], ['10', 'linked sheets']],
  },
  // Contact
  {
    chapter: 4, art: 'grid', title: 'The toolkit', caption: 'What I work with',
    summary: 'Advanced Excel, including XLOOKUP, SUMIFS, Power Query and Pivot Tables. Working-level Power BI and SQL. Certified in marketing analytics, Google Analytics, project management and management consulting.',
    role: 'Hands-on analyst',
    metrics: [['Excel', 'advanced'], ['Power BI, SQL', 'working level'], ['4', 'certifications']],
  },
  {
    chapter: 4, art: 'signs', title: 'What comes\nnext', caption: 'Roles I am looking for',
    summary: 'I am looking for roles in business operations, strategy and business transformation, operational excellence, and product operations.',
    role: 'Open to a conversation',
    metrics: [['Bengaluru', 'where I am based']],
  },
  {
    chapter: 4, art: 'hello', title: 'Let’s talk', caption: 'I would like to hear from you',
    summary: 'Thank you for walking the gallery. If something here matches a problem you are working on, I would like to hear about it.',
    role: 'Your guide',
    metrics: [],
    contact: true,
  },
];

export const COUNT = PANELS.length;
export const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT;
export const pad = (n: number) => String(n).padStart(2, '0');
