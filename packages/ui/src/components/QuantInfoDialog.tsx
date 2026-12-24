"use client";

/**
 * @file packages/ui/src/components/QuantInfoDialog.tsx
 * @description Accessible guide modal and trigger button wrapping @yuva-devlab/ui Dialog and Button.
 */

import { Info } from "lucide-react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Text,
} from "@yuva-devlab/ui";

export interface QuantGuideItem {
  readonly term: string;
  readonly tag?: string;
  readonly explanation: string;
  readonly detail?: string;
  readonly example?: string;
}

export interface QuantInfoButtonProps {
  label: string;
  onClick: () => void;
}

export function QuantInfoButton({ label, onClick }: QuantInfoButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="qa-info-btn"
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <Info size={16} aria-hidden="true" />
    </Button>
  );
}

export interface QuantInfoDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  detailPrefix: string;
  examplePrefix: string;
  closeLabel: string;
  footer: string;
  items: readonly QuantGuideItem[];
}

export function QuantInfoDialog({
  open,
  onClose,
  title,
  description,
  detailPrefix,
  examplePrefix,
  footer,
  items,
}: QuantInfoDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <DialogBody className="qa-dialog-body">
          {items.map((item) => (
            <article key={item.term} className="qa-guide-item">
              <div className="qa-guide-item-head">
                <Text className="qa-guide-term">{item.term}</Text>
                {item.tag ? <span className="qa-guide-tag">{item.tag}</span> : null}
              </div>
              <Text className="qa-guide-text">{item.explanation}</Text>
              {item.detail ? (
                <Text className="qa-guide-detail">
                  <strong>{detailPrefix}</strong> {item.detail}
                </Text>
              ) : null}
              {item.example ? (
                <Text className="qa-guide-example">
                  <strong>{examplePrefix}</strong> {item.example}
                </Text>
              ) : null}
            </article>
          ))}
        </DialogBody>

        <DialogFooter>
          <Text className="qa-guide-example">{footer}</Text>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
