import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-display font-semibold">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn("comic-input", error && "border-snoopy-red", className)}
          {...props}
        />
        {error && <p className="text-sm text-snoopy-red">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
