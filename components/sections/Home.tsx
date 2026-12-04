'use client';
import { site } from '@/content/site';
import { NeonTitle } from '../NeonTitle';
import styles from './sections.module.css';

export const HOME_SLOTS = ['title', 'tagline', 'best', 'proof', 'cta'] as const;

type Props = { revealed: 'all' | ReadonlySet<string>; mascot: React.ReactNode };

// Home (spec 3.3): neon title, tagline, what Matt does best, three proof points, calls to action, mascot at the centre.
export function Home({ revealed, mascot }: Props) {
  const on = (id: string) => revealed === 'all' || revealed.has(id);
  const slot = (id: string) => ({ 'data-slot': id, 'data-on': on(id), className: styles.slot });
  return (
    <section id="home" aria-label="Home" className={styles.home}>
      <div className={styles.homeText}>
        <div {...slot('title')}>
          <h1 className={styles.srOnly}>{site.name}, {site.formalName}</h1>
          <NeonTitle text={site.name} size={150} />
        </div>
        <p {...slot('tagline')} data-content>
          <span className={styles.tagline}>{site.tagline}</span>
        </p>
        <p {...slot('best')} data-content>
          <span className={styles.best}>{site.bestAt}</span>
        </p>
      </div>
      <div className={styles.homeMascot}>{mascot}</div>
      <div className={styles.homeSide}>
        <ul {...slot('proof')} data-content className={`${styles.slot} ${styles.proof}`}>
          {site.proofPoints.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <div {...slot('cta')} className={`${styles.slot} ${styles.cta}`}>
          <a href="#projects" className={styles.primary}>See projects</a>
          <a href="/cv.pdf" className={styles.secondary} download>Download CV</a>
        </div>
      </div>
    </section>
  );
}
