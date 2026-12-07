import { BlockContent, type ComponentBlock } from '@/entities/plan';
import { XpWeekChart } from '@/widgets/xp-week-chart';
import { MicroBreaks } from '@/widgets/micro-breaks';
import { NextTaskWidget } from './NextTaskWidget';

interface CanvasBlockProps {
  day: number;
  block: ComponentBlock;
  change: (next: ComponentBlock) => void;
}

export function CanvasBlock({ day, block, change }: CanvasBlockProps) {
  switch (block.kind) {
    case 'chart':
      return <XpWeekChart day={day} title={block.label} />;
    case 'upcoming':
      return <NextTaskWidget day={day} title={block.label} />;
    case 'breaks':
      return <MicroBreaks day={day} title={block.label} />;
    default:
      return <BlockContent block={block} change={change} />;
  }
}
