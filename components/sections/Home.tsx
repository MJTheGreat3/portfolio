'use client';
import { useEffect, useState } from 'react';
import { site } from '@/content/site';
import { NeonTitle, type Buzz } from '../NeonTitle';
import styles from './sections.module.css';

export const HOME_SLOTS = ['title', 'tagline'] as const;

type Props = { revealed: 'all' | ReadonlySet<string>; mascot: React.ReactNode; onTap?(): void };

// Home: the name as a neon sign with the mascot leaning on its last letter, and the tagline as a second, dimmer tube.
// Every so often the mascot taps the sign and that letter stutters; hovering a letter does the same.
export function Home({ revealed, mascot, onTap }: Props) {
  const on = (id: string) => revealed === 'all' || revealed.has(id);
  const slot = (id: string) => ({ 'data-slot': id, 'data-on': on(id), className: styles.slot });
  const [buzz, setBuzz] = useState<Buzz | null>(null);

  useEffect(() => {
    if (revealed !== 'all' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let hit = 0;
    const id = window.setInterval(() => {
      onTap?.();
      hit = window.setTimeout(() => setBuzz({ i: site.name.length - 1, n: performance.now() }), 180); // the tap lands, then the tube reacts
    }, 7000);
    return () => { window.clearInterval(id); window.clearTimeout(hit); };
  }, [revealed, onTap]);

  return (
    <section id="home" aria-label="Home" className={styles.home}>
      <div className={styles.sign}>
        <div {...slot('title')} className={`${styles.slot} ${styles.signName}`}>
          <h1 className={styles.srOnly}>{site.name}, {site.formalName}</h1>
          <NeonTitle text={site.name} size={220} buzz={buzz} />
        </div>
        <div className={styles.homeMascot}>{mascot}</div>
      </div>
      <p {...slot('tagline')} data-content>
        <span className={styles.tagline}>{site.tagline}</span>
      </p>
    </section>
  );
}
