import type { LucideIcon } from 'lucide-react';

const TONES = {
  blue: { icon: 'border-blue-200 bg-blue-50 text-blue-600', value: 'text-blue-600' },
  amber: { icon: 'border-amber-200 bg-amber-50 text-amber-700', value: 'text-amber-700' },
  emerald: {
    icon: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    value: 'text-emerald-700',
  },
  red: { icon: 'border-red-200 bg-red-50 text-red-700', value: 'text-red-700' },
  slate: { icon: 'border-[#2589F5]/35 bg-blue-50 text-blue-600', value: 'text-slate-900' },
} as const;

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  note?: string;
}

export function StatCard({ label, value, icon: Icon, tone = 'slate', note }: StatCardProps) {
  const colors = TONES[tone];

  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4">
      <div className="min-w-0">
        <p className="text-[12px] text-slate-500">{label}</p>
        <p className={`mt-1 text-[26px] font-bold leading-none ${colors.value}`}>{value}</p>
        {note && <p className="mt-1.5 truncate text-[11px] text-slate-500">{note}</p>}
      </div>
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${colors.icon}`}
      >
        <Icon className="h-4 w-4" />
      </div>
    </div>
  );
}
