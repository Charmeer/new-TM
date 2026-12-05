import type { ReactNode } from "react";
import { Compass } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="py-14 px-4 text-center max-w-lg mx-auto flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-[#FFEBAF] text-[#163E48] flex items-center justify-center">
        {icon ?? <Compass className="w-6 h-6 text-[#1F4F5B]" aria-hidden="true" />}
      </div>
      <div className="space-y-1.5">
        <h2 className="font-display uppercase text-2xl sm:text-3xl tracking-wide text-[#163E48]">
          {title}
        </h2>
        <p className="text-base text-[#2A5C69] leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
