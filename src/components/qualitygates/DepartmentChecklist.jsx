import { CheckCircle2, Circle } from 'lucide-react';

// Readiness checklist grouped by the department that must sign off, with per-department progress.
export default function DepartmentChecklist({ items = [], onToggle }) {
  const groups = [];
  items.forEach((item) => {
    const dept = item.dept || 'General';
    let group = groups.find((g) => g.name === dept);
    if (!group) {
      group = { name: dept, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  });

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const done = group.items.filter((i) => i.checked).length;
        const complete = done === group.items.length;
        return (
          <div
            key={group.name}
            className="rounded-lg border px-3 py-2"
            style={{ borderColor: 'rgba(202, 220, 252, 0.12)', background: 'rgba(15, 23, 42, 0.35)' }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#5eead4' }}>
                {group.name}
              </span>
              <span className="text-xs font-medium" style={{ color: complete ? '#4ade80' : '#64748B' }}>
                {done}/{group.items.length}
              </span>
            </div>
            {group.items.map((item, idx) => (
              <button
                key={item.id || idx}
                onClick={() => onToggle(item)}
                className="w-full flex items-start gap-2 py-1 text-left group"
              >
                {item.checked
                  ? <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                  : <Circle className="w-4 h-4 text-slate-600 group-hover:text-slate-400 mt-0.5 shrink-0" />}
                <span className="text-sm" style={{ color: item.checked ? '#CADCFC' : '#94A3B8' }}>
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}