import type { LucideIcon } from 'lucide-react';

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Placeholder for admin sections that are planned but not built yet. */
export function ComingSoon({ icon: Icon, title, description }: ComingSoonProps) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-[#24324A] bg-[#18243A]/60 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-700/70 bg-blue-950 text-[#60A5FA]">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-[16px] font-bold text-white">{title} is coming soon</h2>
      <p className="mt-1.5 max-w-md text-[12.5px] text-slate-400">{description}</p>
    </div>
  );
}
