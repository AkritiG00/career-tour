/**
 * What the guide can answer. Every answer must be something Akriti can back up in an interview.
 * To teach it something new, add an entry: words a recruiter might use, the answer, and the panel to show.
 * Private topics (pay, notice, current job) deliberately point to Akriti instead of answering.
 */
import { PERSON } from './data';

export type Entry = {
  id: string;
  words: string; // words and synonyms that should lead here; repeat nothing
  phrases?: RegExp; // wording that settles it straight away
  answer: string;
  panel?: number; // index in PANELS
  label?: string; // short name, used when matching a job description
  ask?: boolean; // offer the email and LinkedIn links
  next?: string[]; // suggested follow-up questions
};

const Q = {
  about: 'Tell me about Akriti', best: 'What is her biggest result?', why: 'Why should we hire her?', tools: 'Which tools does she know?',
  lead: 'Has she led teams?', solar: 'What did she do in solar?', district: 'How did she fix the worst district?', sites: 'How did she cut repeat tickets?',
  edu: 'What did she study?', roles: 'What roles does she want?', contact: 'How do I contact her?', stake: 'How does she handle stakeholders?', dash: 'What reports has she built?',
};
export const STARTERS = [Q.about, Q.best, Q.tools, Q.why];

export const ENTRIES: Entry[] = [
  {
    id: 'hello', words: 'hello hi hey namaste greetings', phrases: /^(hi+|hey+|hello+|namaste|good (morning|afternoon|evening))\b[\s!.,]*(there)?[\s!.]*$/i,
    answer: 'Hello! Ask me anything about Akriti’s work, projects, skills or education. You can also paste a job description and I will compare it with her experience.', next: STARTERS,
  },
  {
    id: 'bot', words: 'bot robot ai chatbot automated human chatgpt', phrases: /\b(are you|is this)\b.*\b(real|bot|robot|ai|human|akriti|person|chatgpt|claude)\b|who are you|how do you work/i,
    answer: 'I am an automated guide, not Akriti herself. I only answer from facts she has given me, and I will say so when I don’t know something.', next: STARTERS,
  },
  {
    id: 'thanks', words: 'thanks thank bye goodbye great', phrases: /^(thanks?|thank you|ok(ay)?|great|cool|nice|bye|goodbye)\b[^?]{0,25}$/i,
    answer: 'You’re welcome. If you would like to take it further, Akriti is on LinkedIn.', ask: true,
  },
  {
    id: 'about', words: 'about introduce introduction summary profile background overview bio career journey walk resume cv', phrases: /tell me about (akriti|her|yourself|you|herself)\s*[?.!]*$|who is (akriti|she)|introduce|walk me through|summar(y|ise|ize)/i,
    answer: 'Akriti works in programme and operations analytics. She holds an MBA from IIM Jammu and an M.Sc. in Zoology. At Indus Towers, from October 2025 to November 2026, she worked on a solar programme covering 3,000+ telecom sites. She traces recurring problems to their causes, organises the people who fix them, and builds the reports leaders use to follow progress.', panel: 5, next: [Q.best, Q.district, Q.tools],
  },
  {
    id: 'why', words: 'hire hiring fit suitable strengths strength strong unique different stand special value bring contribute candidate', phrases: /why should|why (akriti|her|you)\b|strengths?|stand out|what makes/i,
    answer: 'Three reasons, each with evidence:\n• She finds the real cause. She traced 80% of trouble tickets to recurring issues at 53 sites.\n• She gets it fixed. The worst-performing district became defect-free in 1.5 months.\n• She makes it stick. Scorecard governance helped lift her circle’s ranking from 12th to 4th.', panel: 9, next: [Q.district, Q.sites, Q.contact],
  },
  {
    id: 'best', words: 'biggest best result achievement achievements accomplishment proud proudest impact success outcome ranking rank circle scorecard governance award recognition appreciation', phrases: /(biggest|best|greatest|proudest|key|top|main) (\w+ )?(result|achievement|accomplishment|win|success|impact)|achievements?/i, label: 'Performance governance and scorecards',
    answer: 'Her circle’s ranking rose from 12th to 4th through scorecard-driven governance, and its solar operations and maintenance finished in the top 4 of 21 circles in India. She also received appreciation cards from the Energy and Operations departments for automating reports.', panel: 9, next: [Q.sites, Q.district, Q.dash],
  },
  {
    id: 'sites', words: 'recurring repeat ticket tickets trouble root cause causes rca analysis problem solve solving solved diagnose optimisation optimization preventive maintenance fault faults analytical', phrases: /root.?cause|repeat(ed)? (tickets?|issues?|faults?)|recurring|problem.?solv/i, label: 'Root-cause analysis and problem solving',
    answer: 'In a three-month project called Recurring Site Optimisation, she found that 80% of trouble tickets came from recurring issues at 53 sites. The causes were preventive maintenance not done correctly and small cable and power-unit disconnections. She had them fixed at each site.', panel: 3, next: [Q.district, Q.best, Q.stake],
  },
  {
    id: 'district', words: 'district worst turnaround defect defects model improve improved improvement quality deployment rectification excellence lean', phrases: /worst|turn(ed)?.?around|defect/i, label: 'Operational improvement and turnaround',
    answer: 'The Model District Programme ran for 1.5 months. She took the worst-performing district and made it defect-free, through 89 equipment deployments and 103 rectifications.', panel: 4, next: [Q.sites, Q.lead, Q.best],
  },
  {
    id: 'solar', words: 'solar indus towers telecom tower energy project projects execution infrastructure civil installation commissioning audit audits bom boq material inventory rollout renewable site field', phrases: /\bsolar\b|indus/i, label: 'Project execution, planning to audit',
    answer: 'At Indus Towers she supported a solar programme of 3,000+ sites in 16 clusters, from planning and installation to commissioning and audits. Teams completed 10 to 15 sites a day. She arranged civil drawing changes, reviewed BOM and BOQ deviations, and tracked materials.', panel: 5, next: [Q.lead, Q.sites, Q.best],
  },
  {
    id: 'lead', words: 'lead led leader leadership team teams manage managed people crew contractors supervise supervised subcontractors reports direct planning delegate management', phrases: /(led|lead|manage[ds]?|supervise[ds]?|handled?) (\w+ ){0,3}(team|people|crew|staff|contractors?)|leadership|team size/i, label: 'Team and contractor coordination',
    answer: 'She led daily work planning for 30 to 50 contractors, subcontractors and field staff, matched to site priorities and monthly targets. Most of that was leadership without formal reporting authority. One associate working on IoT and SNMP integration reported to her.', panel: 6, next: [Q.stake, Q.solar, Q.best],
  },
  {
    id: 'stakeholders', words: 'stakeholder stakeholders vendor vendors cross functional crossfunctional coordinate coordination communicate communication senior influence collaboration conflict departments scm supply chain alignment', phrases: /stakeholders?|cross.?functional|vendors?|conflict|communicat/i, label: 'Stakeholder and vendor management',
    answer: 'She coordinated Operations, Supply Chain, Energy and two strategic vendors, across five levels from site technicians to the Chief Operation Head. She had no formal authority over most of them, so progress came from clear plans, daily follow-up and shared numbers.', panel: 7, next: [Q.lead, Q.best, Q.dash],
  },
  {
    id: 'safety', words: 'safety ehs ppe permit permits night compliance hazard', label: 'Safety and compliance',
    answer: 'She made sure EHS rules, protective equipment and night-work permissions were in place before any site activity began.', panel: 8, next: [Q.solar, Q.lead],
  },
  {
    id: 'reports', words: 'dashboard dashboards report reports reporting mis kpi kpis automation automated reconciliation data analytics visualisation visualization insight bi snmp tat', phrases: /dashboards?|\bmis\b|\bkpis?\b|report(s|ing)/i, label: 'Dashboards, MIS and KPI reporting',
    answer: 'Her Power BI dashboards support five strategic programmes and feed daily reviews by senior leaders. Behind them is Excel reconciliation across 21 operational clusters and more than 15 SNMP data sources. She also prepared daily and weekly turnaround-time reports.', panel: 10, next: [Q.tools, Q.best],
  },
  {
    id: 'model', words: 'strategy strategic model fmea risk register benchmarking cost benefit business case modelling modeling consulting transformation', phrases: /strateg|cost.?benefit|fmea|risk register/i, label: 'Strategy and business analysis',
    answer: 'She built a ten-sheet Excel operations strategy model covering root causes, scorecard redesign, an FMEA risk register, benchmarking and cost-benefit. Six of its nine recommended solutions cost nothing.', panel: 11, next: [Q.sites, Q.best],
  },
  {
    id: 'tools', words: 'tool tools skill skills excel powerbi power bi sql software technical query pivot xlookup technology hard', phrases: /\b(excel|power ?bi|sql|power query)\b|\b(tools?|skills?|software|tech stack)\b/i, label: 'Excel, Power BI and SQL',
    answer: 'Her strongest tool is Excel, at an advanced level: XLOOKUP, SUMIFS, COUNTIFS, Power Query and Pivot Tables. She uses Power BI and SQL at a working level, which means maintaining and modifying rather than building complex systems from scratch. She has also used R in an MBA project.', panel: 12, next: [Q.dash, 'What certifications does she have?'],
  },
  {
    id: 'certs', words: 'certification certifications certificate certificates certified course courses google pwc', phrases: /certif/i,
    answer: 'Four certifications: Marketing Analytics (University of Virginia, Coursera), Google Analytics for Power Users, Project Management (Forage) and PwC Management Consulting (Forage).', panel: 12, next: [Q.tools, Q.edu],
  },
  {
    id: 'mba', words: 'mba iim jammu business school specialisation specialization churn paytm wallet academic r machine learning', phrases: /\bmba\b|\biim\b|churn|paytm/i,
    answer: 'She holds an MBA in IT and Strategy from IIM Jammu. Her group projects included a telecom churn analysis in R, which compared five models, and a strategy study of Paytm and India’s wallet industry.', panel: 1, next: [Q.edu, Q.tools],
  },
  {
    id: 'education', words: 'education study studied degree degrees qualification qualifications university college academic school graduate', phrases: /stud(y|ied)|educat|degree|qualification|universit/i,
    answer: 'She has an MBA in IT and Strategy from IIM Jammu, and an M.Sc. in Zoology from Maa Shakumbhari University (2021 to 2023).', panel: 1, next: ['Why did she move from zoology?', 'What certifications does she have?'],
  },
  {
    id: 'zoology', words: 'zoology science msc biology switch change moved scientist', phrases: /zoolog|science|why.*(switch|move|change).*(business|mba|career|field)/i,
    answer: 'She completed an M.Sc. in Zoology in 2023, then moved to business with an MBA at IIM Jammu. For her own reasons behind the switch, it is best to ask her directly.', panel: 0, ask: true, next: [Q.edu, Q.sites],
  },
  {
    id: 'intern', words: 'intern internship internships bajaj motilal oswal finance financial sales client clients customer sip investment wealth bfsi', phrases: /intern|bajaj|motilal|sales|financ/i, label: 'Client-facing and financial services exposure',
    answer: 'At Bajaj Capital she built an Excel risk calculator and compared SIPs. At a Motilal Oswal franchise, in October and November 2023, she worked on client acquisition, relationship building and investment advice.', panel: 2, next: [Q.solar, Q.roles],
  },
  {
    id: 'experience', words: 'experience years year long fresher history company companies employer employers previous', phrases: /how (many|much) (years|experience)|years of experience|work (history|experience)|where (has|did) (she|you) work|fresher/i,
    answer: 'Just over a year of full-time work: Management Trainee in Programme and Operations Analytics at Indus Towers, October 2025 to November 2026. Before that she worked at Bajaj Capital as an intern and at a Motilal Oswal franchise as a live project trainee.', panel: 5, next: [Q.solar, 'What did she do in her internships?', Q.best],
  },
  {
    id: 'roles', words: 'role roles position looking want wants next interested goal goals ambition future five', phrases: /(what|which|kind|type).*(role|job|position|opportunit)|looking for|career goal|five years|5 years/i,
    answer: 'She is interested in business operations, strategy and business transformation, operational excellence, and product operations.', panel: 13, ask: true, next: [Q.why, Q.contact],
  },
  {
    id: 'location', words: 'location located based live city bengaluru bangalore relocate relocation remote hybrid onsite office travel', phrases: /relocat|where (is|does|are) (she|you|akriti) (based|live|located)|remote|hybrid|location/i,
    answer: 'She is based in Bengaluru. For relocation, travel or remote work, please ask her directly.', panel: 13, ask: true,
  },
  {
    id: 'private', words: 'salary ctc lpa compensation pay package expected notice period joining join available availability start current currently now employed leave leaving left reason reference references visa', ask: true,
    phrases: /salar|\bctc\b|\blpa\b|compensation|package|notice|when can (she|you)|availab|(leave|leaving|left|quit)|\bcurrent(ly)?\b.*(work|job|role|employ|compan)|(work|job|employ).*\b(now|current(ly)?|today)\b|references?\b|visa|\bgap\b/i,
    answer: 'That is one for Akriti herself. My notes cover her work up to November 2026, and they don’t include her current role, pay, availability or reasons for moving. Please ask her directly.',
  },
  {
    id: 'personal', words: 'age married marriage family religion caste husband children pregnant hobbies', ask: true,
    phrases: /how old|\bage\b|marri|husband|\bkids?\b|children|pregnan|religio|caste|family plan/i,
    answer: 'I only cover Akriti’s work, so I can’t help with personal questions. Is there anything about her projects or skills you would like to know?',
  },
  {
    id: 'weakness', words: 'weakness weaknesses failure failed mistake mistakes improve weak', ask: true, phrases: /weakness|weak (point|area|spot)|fail(ed|ure)|mistake|areas? (of|for) improvement/i,
    answer: 'I don’t have her own answer to that, and I would rather not invent one. From her record, Power BI and SQL are at working level rather than expert, and she has just over a year of full-time experience. Ask her for a real example.', panel: 12, next: [Q.tools, Q.why],
  },
  {
    id: 'contact', words: 'contact reach email phone number linkedin connect interview schedule call talk meet message', ask: true, phrases: /contact|e-?mail|phone|linkedin|interview|schedule|get in touch|reach (her|you|out)|call (her|you)/i,
    answer: `${PERSON.email ? `Email her at ${PERSON.email}, or message her on LinkedIn.` : 'The best way is LinkedIn.'} Mention the role and a good time to talk.`, panel: 14,
  },
  {
    id: 'cv', words: 'download pdf cv resume copy document', ask: true, phrases: /(download|send|get|see|share|copy).*(cv|resume|résumé)|\bpdf\b/i,
    answer: 'There is no download here. Contact Akriti and she can send her latest CV.',
  },
];

/** Tools and methods recruiters ask about. If she hasn't listed one, the guide says so plainly. */
const HAS = ['excel', 'power bi', 'sql', 'power query', 'google analytics', 'iot', 'snmp', 'fmea'];
const NOT_LISTED = ['python', 'tableau', 'sap', 'salesforce', 'jira', 'looker', 'java', 'javascript', 'aws', 'azure', 'gcp', 'six sigma', 'pmp', 'scrum', 'agile', 'primavera', 'ms project', 'autocad', 'vba', 'snowflake', 'spark', 'hadoop', 'power automate', 'figma', 'notion', 'asana', 'hubspot', 'oracle', 'netsuite', 'machine learning', 'german', 'french', 'spanish', 'japanese', 'mandarin'];
const nice = (s: string) => ({ sap: 'SAP', aws: 'AWS', gcp: 'GCP', pmp: 'PMP', vba: 'VBA', autocad: 'AutoCAD', javascript: 'JavaScript', hubspot: 'HubSpot', netsuite: 'NetSuite', sql: 'SQL', iot: 'IoT', snmp: 'SNMP', fmea: 'FMEA', 'power bi': 'Power BI', 'six sigma': 'Six Sigma', 'ms project': 'MS Project' })[s] ?? s[0].toUpperCase() + s.slice(1);

const STOP = new Set('a an the is are was were be been do does did has have had she her he his you your i me my we us it its of to in on at for with and or but as by from that this what which who how when where why can could would will should tell give please akriti any some about there if so not no yes know more also one'.split(' '));
const stem = (w: string) => (w.length > 4 ? w.replace(/(ations?|ings?|ers?|ies|es|ed|s)$/, '') || w : w);
const tokens = (s: string) => s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map(stem);

const INDEX = ENTRIES.map((e) => new Set(tokens(e.words)));
const RAW = ENTRIES.map((e) => e.words.split(' '));
const FREQ = new Map<string, number>();
INDEX.forEach((set) => set.forEach((w) => FREQ.set(w, (FREQ.get(w) ?? 0) + 1)));
const weight = (w: string) => Math.log(1 + ENTRIES.length / (FREQ.get(w) ?? ENTRIES.length));

/** True if two words differ by one typo. */
function near(a: string, b: string) {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

function score(words: string[], typed: string[] = []) {
  return INDEX.map((set, i) => words.reduce((sum, w) => {
    if (set.has(w)) return sum + weight(w);
    for (const k of set) if (near(w, k)) return sum + weight(k) * 0.8;
    return sum;
  }, 0) + (typed.some((w) => RAW[i].some((k) => k.length > 5 && !set.has(stem(w)) && near(w, k))) ? 2 : 0));
}

const hasPhrase = (text: string, p: string) => new RegExp(`(^|[^a-z])${p}([^a-z]|$)`).test(text);

export type Reply = { text: string; panel?: number; ask?: boolean; next?: string[]; id: string };

function matchJob(text: string): Reply {
  const low = text.toLowerCase();
  const s = score([...new Set(tokens(text))]);
  const found = ENTRIES.map((e, i) => ({ e, s: s[i] })).filter((x) => x.e.label && x.s > 1.6).sort((a, b) => b.s - a.s).slice(0, 4);
  const missing = NOT_LISTED.filter((p) => hasPhrase(low, p)).slice(0, 6);
  if (!found.length) return { id: 'job', text: 'I couldn’t find a clear match between that text and Akriti’s experience. She may still be interested, so it is worth asking her.', ask: true };
  const lines = found.map(({ e }) => `• ${e.label}: ${e.answer.split(/(?<=\.)\s/)[0].replace(/^Three reasons.*/, '')}`);
  const gaps = missing.length ? `\n\nMentioned in the job but not in her CV: ${missing.map(nice).join(', ')}.` : '';
  const years = /(\d+)\s*(\+|-|–|to)?\s*(\d+)?\s*\+?\s*years/.exec(low);
  const exp = years && Number(years[1]) > 1 ? `\n\nThe job asks for ${years[1]}+ years. She has just over one year of full-time experience.` : '';
  return { id: 'job', text: `Here is where her experience matches that job:\n${lines.join('\n')}${gaps}${exp}`, panel: found[0].e.panel, ask: true, next: [Q.why, Q.contact] };
}

export function reply(question: string, last?: string): Reply {
  const text = question.trim();
  const low = text.toLowerCase();
  if (text.length > 260) return matchJob(text);

  if (/^(tell me more|more|go on|continue|and\??|details?|elaborate|explain more|what else)\b[^a-z]*$/i.test(text)) {
    const e = ENTRIES.find((x) => x.id === last);
    const follow = e?.next?.[0];
    return follow ? { ...reply(follow), next: e!.next!.slice(1) } : { id: 'more', text: 'What would you like to hear more about?', next: STARTERS };
  }

  const unknown = NOT_LISTED.filter((p) => hasPhrase(low, p));
  if (unknown.length) {
    const known = HAS.filter((p) => hasPhrase(low, p));
    const list = unknown.map(nice).join(' or ');
    return { id: 'tools', text: `${list} ${unknown.length > 1 ? 'aren’t' : 'isn’t'} in the CV facts I have, so I can’t confirm ${unknown.length > 1 ? 'them' : 'it'}.${known.length ? ` She does list ${known.map(nice).join(' and ')}.` : ''} Her main tools are advanced Excel, plus Power BI and SQL at a working level.`, panel: 12, ask: true, next: [Q.tools, Q.dash] };
  }

  const words = tokens(text);
  const s = score(words, low.split(/[^a-z]+/));
  // Private and personal wording always wins, so pay or family questions never get a stretched answer
  const guard = ENTRIES.find((e) => (e.id === 'personal' || e.id === 'private') && e.phrases!.test(text));
  let best = guard;
  if (!best) {
    let top = 0;
    ENTRIES.forEach((e, i) => {
      const total = s[i] + (e.phrases?.test(text) ? 5 : 0);
      if (total > top) { top = total; best = e; }
    });
    if (top < 1.7) best = undefined;
  }
  if (!best) return { id: 'none', text: 'I don’t have an answer to that in Akriti’s notes, and I won’t guess. You can ask her directly, or try one of these.', ask: true, next: STARTERS };
  return { id: best.id, text: best.answer, panel: best.panel, ask: best.ask, next: best.next };
}
