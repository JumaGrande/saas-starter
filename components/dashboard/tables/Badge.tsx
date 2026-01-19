import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type BadgeVariant = "light" | "solid";
type BadgeSize = "sm" | "md";
type BadgeColor = "primary" | "success" | "error" | "warning" | "info" | "light" | "dark";

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  color?: BadgeColor;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const sizeStyles = {
  sm: "text-xs",
  md: "text-sm",
};

const variants = {
  light: {
    primary: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    success: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-500",
    error: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-500",
    warning: "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/15 dark:text-orange-400",
    info: "bg-sky-50 text-sky-500 dark:bg-sky-500/15 dark:text-sky-500",
    light: "bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80",
    dark: "bg-gray-500 text-white dark:bg-white/5 dark:text-white",
  },
  solid: {
    primary: "bg-blue-500 text-white",
    success: "bg-green-500 text-white",
    error: "bg-red-500 text-white",
    warning: "bg-yellow-500 text-white",
    info: "bg-sky-500 text-white",
    light: "bg-gray-400 text-white dark:bg-white/5 dark:text-white/80",
    dark: "bg-gray-700 text-white",
  },
};

export default function Badge({
  variant = "light",
  color = "primary",
  size = "md",
  startIcon,
  endIcon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 justify-center gap-1 rounded-full font-medium",
        sizeStyles[size],
        variants[variant][color],
        className
      )}
    >
      {startIcon && <span className="mr-1">{startIcon}</span>}
      {children}
      {endIcon && <span className="ml-1">{endIcon}</span>}
    </span>
  );
}
