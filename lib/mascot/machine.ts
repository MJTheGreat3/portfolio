export type MascotState = 'idle' | 'look' | 'nod' | 'shrug' | 'dance' | 'hop' | 'walk';
export type Face = 'neutral' | 'happy' | 'surprised' | 'thinking';
export type MascotEvent = 'hoverProject' | 'error' | 'enterDance' | 'scrollAnchor' | 'cursorMove' | 'idleLong' | 'reset';

export function mascotReducer(s: MascotState, e: MascotEvent): MascotState {
  switch (e) {
    case 'reset':
    case 'idleLong': return 'idle';
    case 'enterDance': return 'dance';
    case 'error': return 'shrug';
    case 'scrollAnchor': return 'hop';
    case 'hoverProject': return s === 'dance' ? s : 'nod';
    case 'cursorMove': return s === 'idle' || s === 'look' ? 'look' : s;
  }
}

export const faceFor: Record<MascotState, Face> = {
  idle: 'neutral', look: 'neutral', nod: 'happy', shrug: 'thinking', dance: 'happy', hop: 'surprised', walk: 'neutral',
};
