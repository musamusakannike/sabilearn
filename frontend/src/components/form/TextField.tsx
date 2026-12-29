'use client';

import React, { useId, useState } from 'react';

interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}

/** Labelled input for redesigned screens. Password fields get a show/hide button. */
export default function TextField({ label, error, hint, type = 'text', ...props }: TextFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const note = error || hint;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold text-(--ink-900)">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className="field"
          style={isPassword ? { paddingRight: 72 } : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 w-16 font-semibold text-(--ink-700) hover:text-(--ink-900) hover:underline"
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'font-medium text-(--danger-text)' : 'text-(--ink-700)'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
