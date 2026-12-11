'use client';
import { useRef, useState } from 'react';
import type { MascotState } from '@/lib/mascot/machine';
import { site } from '@/content/site';
import { NeonTitle, type Buzz } from '../NeonTitle';
import styles from './sections.module.css';
import { useSignWalk } from './useSignWalk';

const SIZE = 220;

export const HOME_SLOTS = ['title', 'tagline'] as const;

type Props = { revealed: 'all' | ReadonlySet<string>; mascot: React.ReactNode; onPose(s: MascotState): void };

// Home: the name as a neon sign with the mascot leaning on its last letter, and the tagline as a second, dimmer tube.
// Every so often the mascot walks along the tops of the letters, and each one stutters as he steps on it;
// hovering a letter does the same.
export function Home({ revealed, mascot, onPose }: Props) {
  const on = (id: string) => revealed === 'all' || revealed.has(id);
  const slot = (id: string) => ({ 'data-slot': id, 'data-on': on(id), className: styles.slot });
  const [buzz, setBuzz] = useState<Buzz | null>(null);

  const sign = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const step = (i: number) => setBuzz({ i, n: performance.now() });
  useSignWalk(revealed === 'all', sign, spot, site.name, SIZE, onPose, step);

  return (
    <section id="home" aria-label="Home" className={styles.home}>
      <div ref={sign} className={styles.sign}>
        <div {...slot('title')} className={`${styles.slot} ${styles.signName}`}>
          <h1 className={styles.srOnly}>{site.name}, {site.formalName}</h1>
          <NeonTitle text={site.name} size={SIZE} buzz={buzz} />
        </div>
        <div ref={spot} className={styles.homeMascot}>{mascot}</div>
      </div>
      <p {...slot('tagline')} data-content>
        <span className={styles.tagline}>{site.tagline}</span>
      </p>
    </section>
  );
}
