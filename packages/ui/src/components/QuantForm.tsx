/**
 * @file packages/ui/src/components/QuantForm.tsx
 * @description Semantic form primitives (field wrapper, input, select, textarea, and action button).
 */

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

export interface QuantFieldProps {
  id: string;
  label: string;
  children: ReactNode;
}

export function QuantField({ id, label, children }: QuantFieldProps) {
  return (
    <div className="qa-field">
      <label htmlFor={id} className="qa-field-label">
        {label}
      </label>
      {children}
    </div>
  );
}

export function QuantInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="qa-input" {...props} />;
}

export function QuantSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="qa-select" {...props} />;
}

export function QuantTextarea(
  props: TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return <textarea className="qa-textarea" {...props} />;
}

export function QuantButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className="qa-btn" {...props} />;
}
