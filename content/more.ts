import type { Sub } from '@/lib/sections';

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'C', 'Java', 'Kotlin', 'Swift', 'SQL', 'Lua'] },
  { group: 'Product and web', items: ['React', 'Next.js', 'React Native', 'Tauri', 'Node.js', 'Express', 'Spring Boot'] },
  { group: 'Data and ML', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'LangChain', 'CLIP', 'YOLO', 'Open3D-ML', 'Tableau'] },
  { group: 'Systems and infra', items: ['PostgreSQL', 'PostGIS', 'MongoDB', 'Docker', 'Jenkins', 'Linux', 'Git'] },
];

// No numbers from the resume (spec section 9). The reading list is a placeholder until Matt supplies titles.
export const beyond: { id: string; sub?: Sub; title: string; text: string; placeholder?: boolean }[] = [
  { id: 'dance', sub: 'dance', title: 'Dance', text: 'Core member and treasurer of Impulse, the IIIT Bangalore dance club. I help run the crew, the schedule and the money behind every performance.' },
  { id: 'sports', sub: 'sports', title: 'Basketball and football', text: 'I follow the NBA and football closely, and Kaizen even tracks my teams and players.' },
  { id: 'gym', sub: 'gym', title: 'Gym', text: 'Lifting keeps me steady. Kaizen logs my workouts, routines and personal records.' },
  { id: 'travel', sub: 'travel', title: 'Travel', text: 'I like seeing how much of the map I have actually covered, which is why I built Unfog.' },
  { id: 'music', title: 'Music', text: 'Always something playing while I build. Kaizen has its own spinning-disc player for it.' },
  { id: 'books', title: 'Books', text: 'What I am reading right now.', placeholder: true },
  { id: 'fest', title: 'Synergy tech fest', text: 'On the organising committee of the college tech fest, handling logistics, registrations and cross-team operations.' },
];
