import type { ReactNode } from 'react';
import type { ComponentBlock, ComponentLayout } from '../model/planSchema';
import { Button, Checkbox } from '@/shared/ui';

export function BlockContent({ block, change }: {
  block: ComponentBlock; change?: (block: ComponentBlock) => void;
}) {
  const label = block.label;
  const value = block.value ?? 0;
  switch (block.kind) {
    case 'heading': return <h4 className="font-semibold text-blue-300">{label}</h4>;
    case 'text': return <p className="whitespace-pre-wrap text-sm text-gray-300">{label}</p>;
    case 'check': return <Checkbox label={label} checked={!!value} disabled={!change}
      onChange={e => change?.({ ...block, value: Number(e.target.checked) })} />;
    case 'note': return <label className="grid gap-1 text-sm">{label}
      <textarea className="rounded-lg border border-slate-700 bg-transparent p-2" rows={2}
        readOnly={!change} value={block.note ?? ''} onChange={e => change?.({ ...block, note: e.target.value })} />
    </label>;
    case 'counter': return <div className="flex flex-wrap items-center gap-2 text-sm"><span>{label}</span>
      <Button size="sm" aria-label={`Уменьшить: ${label}`} disabled={!change || !value}
        onClick={() => change?.({ ...block, value: value - 1 })}>−</Button>
      <output>{value}</output>
      <Button size="sm" aria-label={`Увеличить: ${label}`} disabled={!change}
        onClick={() => change?.({ ...block, value: value + 1 })}>+</Button>
    </div>;
  }
}

export function ComponentCard({ layout, title, actions, blocks, tasks, add }: {
  layout?: ComponentLayout; title: ReactNode; actions?: ReactNode; blocks?: ReactNode;
  tasks?: ReactNode; add?: ReactNode;
}) {
  return <section className="flex min-w-0 flex-col gap-3 rounded-2xl border-2 border-slate-800 bg-neutral-950 p-3 pl-10">
    <div className={`flex min-w-0 items-center justify-between gap-2 ${layout?.titleRight ? 'flex-row-reverse text-right' : ''}`}>
      <div className="min-w-0 flex-1">{title}</div>{actions}
    </div>
    {blocks}
    {layout?.addAbove && add}
    {tasks}
    {!layout?.addAbove && add}
  </section>;
}
