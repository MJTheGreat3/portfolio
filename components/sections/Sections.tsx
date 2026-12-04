import type { ReactNode } from 'react';
import { projects } from '@/content/projects';
import { experience } from '@/content/experience';
import { beyond, skills } from '@/content/more';
import { site } from '@/content/site';
import { ProjectCard } from '../ProjectCard';
import styles from './sections.module.css';

type Slot = { mascot: ReactNode };

// Each section reserves its own column for the mascot, so he hops between slots and never sits on top of text.
function Section({ id, title, mascot, children }: { id: string; title: string } & Slot & { children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <div className={styles.mascotSlot}>{mascot}</div>
      <div className={styles.sectionBody}>
        <h2 id={`${id}-title`} className={styles.sectionTitle} data-content>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function Projects({ mascot }: Slot) {
  return (
    <Section id="projects" title="Things I have built" mascot={mascot}>
      <div className={styles.cards}>
        {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
    </Section>
  );
}

export function Experience({ mascot }: Slot) {
  return (
    <Section id="experience" title="Where I have worked" mascot={mascot}>
      <ol className={`${styles.rows} ${styles.timeline}`}>
        {experience.map((e) => (
          <li key={e.org} className={styles.row}>
            <div>
              <h3 className={styles.cardTitle}>{e.org}</h3>
              <p className={styles.meta} data-content>{e.period}</p>
            </div>
            <div className={styles.rowBody}>
              <p className={styles.audience} data-content>{e.role} · {e.place}</p>
              <ul className={styles.points}>
                {e.points.map((pt) => <li key={pt} data-content>{pt}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Skills({ mascot }: Slot) {
  return (
    <Section id="skills" title="What I build with" mascot={mascot}>
      <div className={styles.rows}>
        {skills.map((g) => (
          <div key={g.group} className={styles.row}>
            <h3 className={styles.cardTitle}>{g.group}</h3>
            <ul className={styles.chips}>{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function BeyondCode({ mascot }: Slot) {
  return (
    <Section id="beyond" title="Beyond code" mascot={mascot}>
      <div className={styles.rows}>
        {beyond.map((b) => (
          <article key={b.id} id={`beyond-${b.id}`} data-sub={b.sub} className={styles.row}>
            <h3 className={styles.cardTitle}>{b.title}</h3>
            <p className={styles.blurb} data-content>{b.text}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Contact({ mascot }: Slot) {
  return (
    <Section id="contact" title="Let's build something" mascot={mascot}>
      <p className={styles.best} data-content>
        I am looking for software engineering and product roles. The fastest way to reach me is email.
      </p>
      <div className={styles.cta}>
        <a className={styles.primary} href={`mailto:${site.email}`}>Email me</a>
        <a className={styles.secondary} href="/cv.pdf" download>Download CV</a>
        <a className={styles.secondary} href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className={styles.secondary} href={site.github} target="_blank" rel="noreferrer">GitHub</a>
      </div>
      <p className={styles.footer} data-content>{site.formalName} · {site.school}</p>
    </Section>
  );
}
