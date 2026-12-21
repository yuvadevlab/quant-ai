/**
 * @file packages/ui/src/components/QuantForm.tsx
 * @description Semantic form primitives wrapping @yuva-devlab/ui Label, Input, Select, Textarea, and Button.
 */

import type { ComponentProps, ReactNode } from "react";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@yuva-devlab/ui";

export interface QuantFieldProps {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}

export function QuantField({ id, label, hint, children }: QuantFieldProps) {
  return (
    <div className="qa-field">
      <Label htmlFor={id} className="qa-field-label">
        {label}
      </Label>
      {children}
      {hint !== undefined ? <span className="qa-hint">{hint}</span> : null}
    </div>
  );
}

export function QuantInput(props: ComponentProps<typeof Input>) {
  return <Input className="qa-input" {...props} />;
}

export interface QuantSelectOption {
  readonly value: string;
  readonly label: string;
}

export interface QuantSelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly QuantSelectOption[];
  placeholder?: string;
}

export function QuantSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder,
}: QuantSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger id={id} className="qa-select">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function QuantTextarea(props: ComponentProps<typeof Textarea>) {
  return <Textarea className="qa-textarea" {...props} />;
}

export function QuantButton({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      className={className ? `qa-btn ${className}` : "qa-btn"}
      {...props}
    />
  );
}
