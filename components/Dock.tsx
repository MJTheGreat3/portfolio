'use client';
import { sections, type SectionId } from '@/lib/sections';
import { GlassPanel } from './glass/GlassPanel';
import { Icon } from './Icon';
import styles from './Dock.module.css';

type Props = {
  active: SectionId;
  onSelect(id: SectionId): void;
  muted: boolean;
  onToggleMute(): void;
  onReplay(): void;
};

function Item({ label, icon, onClick, current, pressed }: { label: string; icon: string; onClick(): void; current?: boolean; pressed?: boolean }) {
  return (
    <li className={styles.item}>
      <button
        type="button"
        className={styles.button}
        aria-label={label}
        aria-current={current ? 'true' : undefined}
        aria-pressed={pressed}
        onClick={onClick}
      >
        <Icon name={icon} />
      </button>
      <span className={styles.label} aria-hidden="true">{label}</span>
    </li>
  );
}

export function Dock({ active, onSelect, muted, onToggleMute, onReplay }: Props) {
  return (
    <nav aria-label="Sections" className={styles.dock}>
      <GlassPanel className={styles.panel}>
        <ul className={styles.list}>
          {sections.map((s) => (
            <Item key={s.id} label={s.label} icon={s.icon} current={s.id === active} onClick={() => onSelect(s.id)} />
          ))}
          <li className={styles.rule} aria-hidden="true" />
          <Item label="Sound" icon={muted ? 'soundOff' : 'soundOn'} pressed={!muted} onClick={onToggleMute} />
          <Item label="Replay intro" icon="replay" onClick={onReplay} />
        </ul>
      </GlassPanel>
    </nav>
  );
}
