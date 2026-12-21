/**
 * @file packages/ui/src/components/QuantPageHeader.tsx
 * @description Standard page heading and subtitle component.
 */

export interface QuantPageHeaderProps {
  title: string;
  subtitle: string;
}

export function QuantPageHeader({ title, subtitle }: QuantPageHeaderProps) {
  return (
    <section className="qa-page-header">
      <h1 className="qa-page-title">{title}</h1>
      <p className="qa-page-subtitle">{subtitle}</p>
    </section>
  );
}
