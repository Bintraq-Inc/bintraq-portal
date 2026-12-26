import type { ReactElement, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export interface PanelProps {
  title: string;
  description?: string;
  link?: { to: string; label: string };
  /** Glossy round section icon (guide §8.5). */
  icon?: ReactNode;
  tone?: 'teal' | 'lime' | 'brand';
  children: ReactNode;
}

/** Glass card with a heading row (guide §8.1). Cards never blur. */
export function Panel({ title, description, link, icon, tone, children }: PanelProps): ReactElement {
  return (
    <section aria-label={title} className="liquid dash-panel" data-tone={tone}>
      <div className="dash-panel-heading">
        <div className="dash-section-title">
          {icon && (
            <span className="dash-line-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
        </div>
        {link && (
          <Link to={link.to}>
            {link.label}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
