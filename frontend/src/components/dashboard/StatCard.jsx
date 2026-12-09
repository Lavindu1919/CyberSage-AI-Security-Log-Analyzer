
import { Activity } from 'lucide-react';

export default function StatCard({
  title,
  value,
  description,
  icon: Icon = Activity
}) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <Icon className="h-5 w-5 text-blue-400" />
      </div>

      <h2 className="mt-4 text-3xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}
