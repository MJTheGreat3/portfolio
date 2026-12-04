import type { Project } from '@/content/projects';
import styles from './sections/sections.module.css';
import { ThinkingOrb } from './ThinkingOrb';

export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <article className={styles.card} data-project={p.id}>
      <h3 className={styles.cardTitle}>{p.title}</h3>
      <p className={styles.audience} data-content>For: {p.audience}</p>
      <p className={styles.blurb} data-content>{p.blurb}</p>
      <p className={styles.decision} data-content>
        <span className={styles.label}>Key decision</span> {p.decision}
      </p>
      <ul className={styles.chips} aria-label="Stack">
        {p.stack.map((s) => <li key={s}>{s}</li>)}
      </ul>
      <div className={styles.cardLinks}>
        {p.proof.kind === 'placeholder' ? (
          <span className={styles.placeholder}><ThinkingOrb size={18} label="In progress" />{p.proof.label}</span>
        ) : (
          <a className={styles.primary} href={p.proof.url} target="_blank" rel="noreferrer">{p.proof.label}</a>
        )}
        <a className={styles.secondary} href={p.repo} target="_blank" rel="noreferrer">Code</a>
      </div>
    </article>
  );
}
