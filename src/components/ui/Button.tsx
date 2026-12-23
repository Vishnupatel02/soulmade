import React from "react";
import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "marigold" | "quiet";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-indigo-vat text-cotton-50 hover:bg-indigo-vat-hover border border-indigo-vat",
  secondary:
    "bg-cotton-100 text-ink hover:bg-cotton-200 border border-cotton-200",
  marigold:
    "bg-marigold text-ink hover:bg-marigold-hover border border-marigold font-bold",
  quiet:
    "bg-transparent text-ink hover:bg-cotton-100 border border-transparent underline-offset-4 hover:underline",
};

const BASE_CLASSES =
  "inline-flex min-h-[44px] items-center justify-center rounded-[4px] px-5 py-2.5 text-[0.875rem] font-bold tracking-[0.01em] transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  isLoading = false,
  className = "",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? "Please wait..." : children}
    </button>
  );
}

export interface LinkButtonProps
  extends React.ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}

export function LinkButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
