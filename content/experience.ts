export type Experience = { org: string; role: string; period: string; place: string; points: string[] };

// No numbers from the resume (spec section 9).
export const experience: Experience[] = [
  {
    org: 'ENAM Holdings',
    role: 'Software Development Engineer Intern',
    period: 'Jun – Aug 2025',
    place: 'Mumbai',
    points: [
      'Deployed and ran a secure, cloud-hosted, multi-user web platform on the company domain, with role-based access and session management.',
      'Built fault-tolerant scrapers that gather stock news, filings and market signals from many sources and normalise them for analytics.',
    ],
  },
  {
    org: 'Piramal Realty',
    role: 'Data Visualization Engineer Intern',
    period: 'Jun – Aug 2024',
    place: 'Mumbai',
    points: [
      'Led the migration of enterprise analytics from Qlik to Tableau and rebuilt interactive dashboards for leadership and business units.',
      'Connected workflow tooling with MS Project to send scheduled and event-based reminders to internal users and external vendors.',
    ],
  },
];
