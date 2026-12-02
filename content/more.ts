import type { Sub } from '@/lib/sections';

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'C', 'Java', 'Kotlin', 'Swift', 'SQL', 'Lua'] },
  { group: 'Product and web', items: ['React', 'Next.js', 'React Native', 'Tauri', 'Node.js', 'Express', 'Spring Boot'] },
  { group: 'Data and ML', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'LangChain', 'CLIP', 'YOLO', 'Open3D-ML', 'Tableau'] },
  { group: 'Systems and infra', items: ['PostgreSQL', 'PostGIS', 'MongoDB', 'Docker', 'Jenkins', 'Linux', 'Git'] },
];

// No numbers from the resume (spec section 9). Reading list: classics and Harari, per Matt.
export const beyond: { id: string; sub?: Sub; title: string; text: string; placeholder?: boolean }[] = [
  { id: 'dance', sub: 'dance', title: 'Dance', text: "Core member and treasurer of Impulse, the IIIT Bangalore dance club. I help lead the crew, plan our events and look after the club's finances." },
  { id: 'sports', sub: 'sports', title: 'Basketball and football', text: 'My favourite NBA and football teams and players live in Kaizen, with fixtures and live scores.' },
  { id: 'gym', sub: 'gym', title: 'Gym', text: 'I log my workouts, routines and personal records in Kaizen.' },
  { id: 'travel', sub: 'travel', title: 'Travel', text: 'Unfog maps the routes and places from my trips.' },
  { id: 'music', title: 'Music', text: 'Kaizen has a Spotify player on a spinning disc, with synced lyrics.' },
  { id: 'books', title: 'Books', text: 'Classics like 1984, Crime and Punishment and The Great Gatsby, and Yuval Noah Harari: Sapiens, Homo Deus, 21 Lessons for the 21st Century and Nexus.' },
  { id: 'fest', title: 'Synergy tech fest', text: 'On the organising committee of the college tech fest, handling logistics, registrations and cross-team operations.' },
];
