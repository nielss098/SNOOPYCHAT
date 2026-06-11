"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const variants = {
  primary: "comic-btn-primary",
  secondary: "comic-btn-secondary",
  danger: "comic-btn-danger",
  ghost: "px-4 py-2 font-display font-semibold hover:bg-snoopy-yellow-soft rounded-xl transition-colors",
};

const sizes = {
  sm: "text-sm px-3 py-1.5",
  md: "",
  lg: "text-lg px-6 py-3",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          variants[variant],
          sizes[size],
          "transition-transform hover:scale-[1.02] active:scale-[0.98]",
          (disabled || loading) && "opacity-60 cursor-not-allowed hover:scale-100 active:scale-100",
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-snoopy-black border-t-transparent rounded-full animate-spin" />
            Carregando...
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
