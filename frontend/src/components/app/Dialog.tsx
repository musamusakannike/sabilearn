'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Shown under the title. */
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  /** "side" slides in from the right and is full height. */
  variant?: 'center' | 'side';
  wide?: boolean;
}

/** Native modal dialog: the browser handles the focus trap, Escape and returning focus. */
export default function Dialog({ open, onClose, title, description, children, footer, variant = 'center', wide }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={`app-dialog ${variant === 'side' ? 'app-dialog-side' : ''} ${wide ? 'app-dialog-wide' : ''}`}
    >
      {open && (
        <div className="flex max-h-[inherit] min-h-[inherit] flex-col">
          <header className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
            <div className="min-w-0 pt-1.5">
              <h2 id={`${id}-title`} className="font-headline text-2xl leading-tight font-bold text-(--ink-900)">
                {title}
              </h2>
              {description && <div className="mt-2 text-(--ink-700)">{description}</div>}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="icon-btn -mr-2">
              <X className="size-5" aria-hidden />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          {footer && <footer className="flex flex-col-reverse gap-3 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

interface ConfirmOptions {
  title: string;
  body: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
}

/** Replaces window.confirm: `if (await confirm({...}))`. Render `dialog` once in the component. */
export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, React.ReactNode] {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((next: ConfirmOptions) => {
    resolver.current?.(false);
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const answer = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  };

  return [
    confirm,
    <Dialog
      key="confirm"
      open={Boolean(options)}
      onClose={() => answer(false)}
      title={options?.title ?? ''}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={() => answer(false)}>
            {options?.cancelLabel ?? 'Cancel'}
          </button>
          <button type="button" className={`btn ${options?.danger ? 'btn-danger' : 'btn-gold'}`} onClick={() => answer(true)}>
            {options?.confirmLabel}
          </button>
        </>
      }
    >
      <div className="text-(--ink-700)">{options?.body}</div>
    </Dialog>,
  ];
}
