import * as React from "react";
import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">>(
  ({ className, ...props }, ref) => (
    <input
      type="checkbox"
      ref={ref}
      className={cn("mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-[hsl(var(--primary))]", className)}
      {...props}
    />
  ),
);
Checkbox.displayName = "Checkbox";
export { Checkbox };
