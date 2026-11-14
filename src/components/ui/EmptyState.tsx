import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl bg-surface border border-dashed border-surface-border p-8 sm:p-12 text-center",
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 border border-surface-border text-pitch mb-4 shadow-inner">
        <Icon className="h-8 w-8 text-pitch" />
      </div>

      <h3 className="text-base sm:text-lg font-bold text-white font-display">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-slate-400 leading-relaxed">
        {description}
      </p>

      {(actionLabel && (actionHref || onAction)) && (
        <div className="mt-6">
          {actionHref ? (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-2 rounded-xl bg-pitch px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-pitch/25 hover:bg-pitch-hover transition-all hover:scale-105"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              onClick={onAction}
              className="inline-flex items-center gap-2 rounded-xl bg-pitch px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-pitch/25 hover:bg-pitch-hover transition-all hover:scale-105"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
