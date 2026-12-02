import type { ReactNode } from 'react';
import styles from './glass.module.css';

export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `${styles.glass} ${className}` : styles.glass}>{children}</div>;
}
