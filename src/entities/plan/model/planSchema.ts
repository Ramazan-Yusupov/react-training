import { z } from 'zod';

export const blockSchema = z.object({
  id: z.string(),
  kind: z.enum(['heading', 'text', 'check', 'counter', 'note', 'chart', 'upcoming', 'breaks']),
  label: z.string(),
  value: z.number().int().nonnegative().optional(),
  note: z.string().optional(),
});
export const componentLayoutSchema = z.object({
  titleRight: z.boolean(),
  addAbove: z.boolean(),
  showTasks: z.boolean(),
  blocks: z.array(blockSchema),
});
export type ComponentLayout = z.infer<typeof componentLayoutSchema>;
export type ComponentBlock = z.infer<typeof blockSchema>;
export const componentTemplateSchema = z.object({
  id: z.string(), title: z.string().trim().min(1), layout: componentLayoutSchema,
  checklist: z.boolean(), tasks: z.array(z.string().trim().min(1).max(100)).max(10),
});
export type ComponentTemplate = z.infer<typeof componentTemplateSchema>;
export const planGroupSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1),
  checklist: z.boolean().optional(),
  layout: componentLayoutSchema.optional(),
});

export const planTaskSchema = z.object({
  id: z.string(),
  originId: z.string().optional(),
  title: z.string().trim().min(1),
  durationMin: z.number().min(0),
  xp: z.number().min(0),
  required: z.boolean(),
  groupId: z.string().nullable(),
  scheduledTime: z.string().optional(),
  target: z.number().int().positive().optional(),
});

/** Типы доступных пользовательских виджетов. */
export const planWidgetTypeSchema = z.enum(['micro-breaks', 'day-notes', 'xp-by-days', 'next-task', 'day-goal']);

/** Экземпляр виджета в пользовательском плане. */
export const planWidgetSchema = z.object({
  id: z.string(),
  /**
   * Общий идентификатор серии.
   * У каждого дня собственный id, но экземпляры, созданные
   * командой «Во всех днях», имеют одинаковый seriesId.
   */
  seriesId: z.string().optional(),
  type: planWidgetTypeSchema,
  enabled: z.boolean().default(true),
  notes: z.string().default(''),
  goal: z.object({ title: z.string().trim().min(1), done: z.boolean() }).optional(),
});

/** Элементы верхнего уровня в порядке отображения дня. */
export const planContentOrderItemSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('group'),
    id: z.string(),
  }),
  z.object({
    type: z.literal('task'),
    id: z.string(),
  }),
  z.object({
    type: z.literal('widget'),
    id: z.string(),
  }),
]);

export const planDaySchema = z.object({
  day: z.number().int().positive(),
  groups: z.array(planGroupSchema),
  tasks: z.array(planTaskSchema),
  widgets: z.array(planWidgetSchema).default([]),
  contentOrder: z.array(planContentOrderItemSchema).optional(),
});

export const planTemplateSchema = z.object({
  components: z.array(componentTemplateSchema).optional(),
  id: z.string(),
  title: z.string().trim().min(1),
  description: z.string(),
  days: z.array(planDaySchema).min(1),
});

export const userPlanSchema = z.object({
  schemaVersion: z.number(),
  calendarStartDate: z.iso.date().optional(),
  template: planTemplateSchema,
  dayOverrides: z.record(z.string(), planDaySchema),
});

export type PlanGroup = z.infer<typeof planGroupSchema>;
export type PlanTask = z.infer<typeof planTaskSchema>;
export type PlanWidget = z.infer<typeof planWidgetSchema>;
export type PlanWidgetType = z.infer<typeof planWidgetTypeSchema>;
export type PlanContentOrderItem = z.infer<typeof planContentOrderItemSchema>;
export type PlanDay = z.infer<typeof planDaySchema>;
export type PlanTemplate = z.infer<typeof planTemplateSchema>;
export type UserPlanData = z.infer<typeof userPlanSchema>;
