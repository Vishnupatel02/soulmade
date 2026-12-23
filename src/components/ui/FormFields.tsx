import React from "react";

interface BaseFieldProps {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
}

export interface TextFieldProps
  extends BaseFieldProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> {}

export function TextField({
  id,
  label,
  helperText,
  error,
  className = "",
  ...props
}: TextFieldProps) {
  const describedBy = [
    helperText ? `${id}-helper` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`min-h-[44px] w-full rounded-[2px] border bg-cotton-50 px-3 py-2 text-ink placeholder:text-ink-soft/70 ${
          error ? "border-madder" : "border-cotton-200"
        } ${className}`}
        {...props}
      />
      {helperText && !error && (
        <p id={`${id}-helper`} className="text-[0.875rem] text-ink-soft">
          {helperText}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[0.875rem] text-madder">
          {error}
        </p>
      )}
    </div>
  );
}

export interface TextAreaProps
  extends BaseFieldProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {}

export function TextArea({
  id,
  label,
  helperText,
  error,
  className = "",
  rows = 4,
  ...props
}: TextAreaProps) {
  const describedBy = [
    helperText ? `${id}-helper` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink"
      >
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`w-full rounded-[2px] border bg-cotton-50 px-3 py-2 text-ink placeholder:text-ink-soft/70 ${
          error ? "border-madder" : "border-cotton-200"
        } ${className}`}
        {...props}
      />
      {helperText && !error && (
        <p id={`${id}-helper`} className="text-[0.875rem] text-ink-soft">
          {helperText}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[0.875rem] text-madder">
          {error}
        </p>
      )}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps
  extends BaseFieldProps,
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  options: SelectOption[];
}

export function SelectField({
  id,
  label,
  options,
  helperText,
  error,
  className = "",
  ...props
}: SelectFieldProps) {
  const describedBy = [
    helperText ? `${id}-helper` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink"
      >
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`min-h-[44px] w-full rounded-[2px] border bg-cotton-50 px-3 py-2 text-ink ${
          error ? "border-madder" : "border-cotton-200"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {helperText && !error && (
        <p id={`${id}-helper`} className="text-[0.875rem] text-ink-soft">
          {helperText}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[0.875rem] text-madder">
          {error}
        </p>
      )}
    </div>
  );
}
