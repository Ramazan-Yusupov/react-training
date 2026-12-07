// @vitest-environment jsdom

import { createInitialProgress, useProgressStore } from '@/entities/progress';
import { usePlanStore } from '@/entities/plan';
import { useMicroBreakStore } from '@/entities/micro-breaks';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/entities/settings';
import { todayISO } from '@/shared/lib';
import { Toaster } from '@/shared/ui';
import { restore, snapshot, validateBackup } from '@/features/backup';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TodayPage } from './TodayPage';

const renderDay1 = () =>
  render(
    <MemoryRouter initialEntries={['/?day=1']}>
      <TodayPage />
      <Toaster />
    </MemoryRouter>,
  );

beforeEach(() => {
  usePlanStore.getState().reset();
  useProgressStore.setState({
    ...createInitialProgress(),
    startDate: todayISO(),
  });

  useSettingsStore.setState({ ...DEFAULT_SETTINGS });

  useMicroBreakStore.getState().reset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('страница «Сегодня»', () => {
  it('восстанавливает частичный результат и начисляет награду только при достижении цели', () => {
    usePlanStore.getState().addTask(1, null, { title: 'Прочитать страницы', target: 10, xp: 25 }, 'day');
    renderDay1();
    const increment = () => screen.getByRole<HTMLButtonElement>('button', {
      name: 'Увеличить результат: Прочитать страницы',
    });
    for (let i = 0; i < 4; i++) fireEvent.click(increment());
    const backup = JSON.parse(JSON.stringify(snapshot()));
    expect(validateBackup(backup)).toBe(true);
    act(() => {
      useProgressStore.getState().reset();
      restore(backup);
    });
    expect(screen.getByText('4 из 10')).toBeTruthy();
    expect(screen.getByText('За день: 0 XP')).toBeTruthy();
    for (let i = 4; i < 10; i++) fireEvent.click(increment());
    expect(increment().disabled).toBe(true);
    expect(screen.getByText('За день: 25 XP')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Уменьшить результат: Прочитать страницы' }));
    expect(screen.getByText('За день: 0 XP')).toBeTruthy();
    fireEvent.click(increment());
    expect(screen.getByText('За день: 25 XP')).toBeTruthy();
  });

  it('сохраняет последние символы заметки при немедленном уходе со страницы', () => {
    usePlanStore.getState().addWidget(1, 'day-notes', 'day');
    const page = renderDay1();
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать заметки дня' }));
    fireEvent.change(screen.getByLabelText('Текст заметки'), { target: { value: 'Последние слова' } });
    page.unmount();
    renderDay1();
    expect(screen.getByText('Последние слова', { selector: 'p' })).toBeTruthy();
  });

  it('показывает первый день и стартовую задачу', () => {
    renderDay1();

    expect(screen.getByRole('button', { name: 'Следующий месяц' })).toBeTruthy();
    expect(screen.getByText('Создать план')).toBeTruthy();
    expect(screen.queryByText(/Отжимания/)).toBeNull();
    expect(screen.queryByText(/Турник/)).toBeNull();
    expect(screen.queryByText(/План начнётся/)).toBeNull();
  });

  it('отметка стартовой задачи сохраняется и начисляет XP', () => {
    renderDay1();

    fireEvent.click(screen.getByRole('checkbox', { name: /Создать план/ }));

    const completed = Object.values(useProgressStore.getState().completed);

    expect(completed.length).toBe(1);
    expect(completed[0]).toBeTruthy();
    expect(screen.getByText('За день: 15 XP')).toBeTruthy();
  });

  it('выполнение обязательной задачи закрывает день', () => {
    renderDay1();

    fireEvent.click(screen.getByRole('checkbox', { name: /Создать план/ }));

    expect(screen.getByText(/1 из 1/)).toBeTruthy();
    expect(screen.getByText('За день: 15 XP')).toBeTruthy();
  });

  it('пересчитывает XP при изменении награды, повторной отметке и удалении задачи', () => {
    renderDay1();
    const toggle = () => fireEvent.click(screen.getByRole('checkbox', { name: /Создать план/ }));
    const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    const expectXp = (xp: number) => expect(screen.getByText(`За день: ${xp} XP`)).toBeTruthy();

    toggle();
    expectXp(15);
    click('Редактировать задачу Создать план');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Награда (XP)' }), { target: { value: '999' } });
    click('Только выбранный день');
    expectXp(1009);
    toggle();
    expectXp(0);
    toggle();
    expectXp(1009);
    click('Удалить задачу Создать план');
    click('Только выбранный день');
    expectXp(0);
  });

  it('виджет микро-пауз добавляется и засчитывает выполнение', () => {
    renderDay1();

    fireEvent.click(screen.getByRole('button', { name: 'Добавить карточку, виджет, задачу' }));

    fireEvent.click(screen.getByRole('button', { name: 'Виджет' }));
    fireEvent.click(screen.getByRole('button', { name: 'Микро-паузы' }));
    fireEvent.click(screen.getByRole('button', { name: 'Только выбранный день' }));

    fireEvent.click(screen.getByText('Бросить кубик'));

    const enabledBreaks = useMicroBreakStore.getState().items.filter((item) => item.enabled);

    expect(enabledBreaks.length).toBeGreaterThan(0);

    const visibleBreak = enabledBreaks.find((item) =>
      screen.queryAllByText(item.text).some((element) => !element.closest('dialog:not([open])')),
    );

    expect(visibleBreak).toBeTruthy();

    fireEvent.click(screen.getByText('Сделал'));

    expect(useProgressStore.getState().microBreaks[1]).toBe(1);
    expect(screen.getByText('+2 XP')).toBeTruthy();
  });

});
