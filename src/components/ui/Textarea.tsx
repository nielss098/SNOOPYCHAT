import { TextareaHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-display font-semibold">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn("comic-input min-h-[100px] resize-y", error && "border-snoopy-red", className)}
          {...props}
        />
        {error && <p className="text-sm text-snoopy-red">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
