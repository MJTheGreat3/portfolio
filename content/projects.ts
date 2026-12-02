export type Proof = { kind: 'download' | 'demo' | 'recording' | 'placeholder'; url?: string; label?: string };

export type Project = {
  id: string;
  title: string;
  audience: string;
  decision: string;
  blurb: string;
  proof: Proof;
  stack: string[];
  repo: string;
};

// Copy follows spec section 5 and the honesty rules in section 9. Do not add numbers from the resume.
export const projects: Project[] = [
  {
    id: 'kaizen',
    title: 'Kaizen',
    audience: 'Anyone who wants one private place for their whole routine, starting with me.',
    decision: 'No server of its own: data stays encrypted on your devices.',
    blurb:
      "I wanted one place for practice, gym, tasks, money and habits without handing that data to someone else's server. Kaizen is local-first: encrypted on the device and synced between laptop and phone through Google Drive or directly over LAN, with no server of its own.",
    proof: { kind: 'download', url: 'https://github.com/MJTheGreat3/Kaizen/releases', label: 'Download for macOS or Android' },
    stack: ['Tauri 2', 'React', 'TypeScript'],
    repo: 'https://github.com/MJTheGreat3/Kaizen',
  },
  {
    id: 'unfog',
    title: 'Unfog',
    audience: 'Travellers who want to see how much of the world they have actually covered.',
    decision: 'One clear idea: a map that clears as you explore, with no API key to set up.',
    blurb:
      'A travel journal that shows what you have explored. It records your routes, collects trip photos, and clears the fog on the map as you cover new ground.',
    proof: { kind: 'download', url: 'https://github.com/MJTheGreat3/Unfog/releases/latest', label: 'Download the Android app' },
    stack: ['Kotlin', 'Jetpack Compose', 'MapLibre', 'OpenFreeMap'],
    repo: 'https://github.com/MJTheGreat3/Unfog',
  },
  {
    id: 'vestique',
    title: 'Vestique',
    audience: 'Shoppers who know what they like when they see it, but not what it is called.',
    decision: 'Search by photo: find the garment first, then match it by look and by meaning.',
    blurb:
      'Multimodal fashion search. YOLO finds the garment in a photo, BLIP describes it, CLIP embeds it, and a vector search returns the closest products.',
    proof: { kind: 'placeholder', label: 'Live demo coming soon' },
    stack: ['Python', 'PyTorch', 'YOLO', 'BLIP', 'CLIP', 'Pinecone', 'Streamlit'],
    repo: 'https://github.com/MJTheGreat3/Vestique',
  },
  {
    id: 'cras',
    title: 'CRAS',
    audience: 'City planners and responders who need to know who is downstream of a contamination.',
    decision: 'Model the waterways as a network, so risk follows the water, not a radius.',
    blurb:
      'Contamination Risk Analysis System for Bangalore. It combines hydrology, elevation, land use and infrastructure data in PostGIS and pgRouting, and flags the hospitals, schools and homes exposed to a contamination scenario.',
    proof: { kind: 'placeholder', label: 'Scenario walkthrough coming soon' },
    stack: ['QGIS', 'PostGIS', 'pgRouting', 'React'],
    repo: 'https://github.com/MJTheGreat3/CRAS',
  },
  {
    id: 'traffic',
    title: 'Traffic Management System',
    audience: 'Cities like Bangalore, where signal decisions are hard to get right.',
    decision: 'Let rules react to sensor events, instead of people making every call.',
    blurb:
      'I study in Bangalore, a city where traffic is dense and signal decisions are hard to get right. I built this with Bangalore in mind, to see how far automation could take over those decisions. Three services in C++20 react to sensor events through PostgreSQL triggers and async messaging, and a rule engine decides when to extend, shorten or hold a signal. It runs as a simulator.',
    proof: { kind: 'placeholder', label: 'Simulator recording coming soon' },
    stack: ['C++20', 'PostgreSQL', 'XML'],
    repo: 'https://github.com/Dheeraj-Murthy/dm',
  },
  {
    id: 'nyai',
    title: 'NyAI: legal judgment search',
    audience: 'Law students and practitioners who cannot afford a fake citation.',
    decision: 'Users wanted verifiable citations above all, so we chose deterministic RAG over open-ended generation.',
    blurb:
      'A team of four building retrieval-augmented search over Indian Supreme Court judgments. I led the user survey of 217 respondents and the research synthesis, and drove most of the product definition.',
    proof: { kind: 'placeholder', label: 'Recorded Q&A coming soon' },
    stack: ['Python', 'PostgreSQL', 'LLMs', 'Streamlit'],
    repo: 'https://github.com/Dheeraj-Murthy/NLP_PE',
  },
];
