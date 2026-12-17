import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  addDays,
  addMonths,
  addYears,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  setMonth,
  setYear,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { cn } from '@/components/utilities';
import { AUTH_INPUT } from '@/layouts/AuthLayout/authStyles';
import { EARLIEST_BIRTH_YEAR, parseIsoDate, toIsoDate } from '../signUpProfile';

const MONTH_NAMES = Array.from({ length: 12 }, (_, month) =>
  format(new Date(2000, month, 1), 'MMMM'),
);
/** Sunday first, as the grid is laid out. */
const WEEKDAYS = Array.from({ length: 7 }, (_, day) => {
  const date = new Date(2023, 0, 1 + day); // 1 Jan 2023 was a Sunday
  return { short: format(date, 'EEEEEE'), long: format(date, 'EEEE') };
});

const NAV_BUTTON =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:pointer-events-none disabled:opacity-30';
const SELECT =
  'h-8 min-w-0 rounded-full border bg-white/[0.04] pl-3 pr-2 text-sm text-white [color-scheme:dark] transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60';

/** Where a key moves the highlighted day in the grid. */
const KEY_MOVES: Record<string, (date: Date, shift: boolean) => Date> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  Home: (date) => startOfWeek(date),
  End: (date) => endOfWeek(date),
  PageUp: (date, shift) => (shift ? addYears(date, -1) : addMonths(date, -1)),
  PageDown: (date, shift) => (shift ? addYears(date, 1) : addMonths(date, 1)),
};

type BirthdayPickerProps = {
  id: string;
  /** `YYYY-MM-DD`, or empty. */
  value: string;
  onChange: (value: string) => void;
  /** The visible label's id: the button is named by it plus its value. */
  labelId: string;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
};

/**
 * A birthday field in the auth pages' look: a button showing the date that
 * opens a month calendar, with month and year pickers so a birth year decades
 * back is two choices away. Any day up to today can be chosen; the form
 * decides what age it accepts (and says so), so the calendar doesn't hint at
 * the cut-off.
 *
 * Keyboard: arrows move a day or a week, Home/End go to the week's ends,
 * PageUp/PageDown change the month (with Shift, the year), Enter or Space
 * chooses, Escape closes.
 */
export const BirthdayPicker = ({
  id,
  value,
  onChange,
  labelId,
  invalid,
  describedBy,
  disabled,
  buttonRef,
}: BirthdayPickerProps) => {
  const today = useMemo(() => startOfDay(new Date()), []);
  const earliest = useMemo(() => new Date(EARLIEST_BIRTH_YEAR, 0, 1), []);
  const selected = parseIsoDate(value);

  const [open, setOpen] = useState(false);
  /** The highlighted day; the calendar shows its month. */
  const [focused, setFocused] = useState<Date>(() => selected ?? today);
  /** Move the browser's focus to the highlighted day after the next render. */
  const focusDayRef = useRef(false);
  const gridRef = useRef<HTMLTableElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const valueId = useId();
  const gridLabelId = useId();
  const monthId = useId();
  const yearId = useId();

  // Render the calendar inside the page's themed root, not loose in <body>,
  // so it picks up the same colours and fonts as the form.
  const [container, setContainer] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    setContainer(
      triggerRef.current?.closest<HTMLElement>('.dashboard-root') ?? null,
    );
  }, []);

  const clamp = useCallback(
    (date: Date) =>
      date > today ? today : date < earliest ? earliest : startOfDay(date),
    [earliest, today],
  );

  const focusHighlightedDay = useCallback(() => {
    gridRef.current
      ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
      ?.focus();
  }, []);

  useEffect(() => {
    if (!open || !focusDayRef.current) return;
    focusDayRef.current = false;
    focusHighlightedDay();
  }, [focused, focusHighlightedDay, open]);

  const onOpenChange = (next: boolean) => {
    if (next) setFocused(clamp(selected ?? today));
    setOpen(next);
  };

  const choose = (date: Date) => {
    onChange(toIsoDate(date));
    setOpen(false);
  };

  const onDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const move = KEY_MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    focusDayRef.current = true;
    setFocused((current) => clamp(move(current, event.shiftKey)));
  };

  const view = startOfMonth(focused);
  const weeks: Date[][] = [];
  const lastDay = endOfWeek(endOfMonth(view));
  let cursor = startOfWeek(view);
  while (cursor <= lastDay) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }

  const years = useMemo(() => {
    const list: number[] = [];
    for (let year = today.getFullYear(); year >= EARLIEST_BIRTH_YEAR; year--) {
      list.push(year);
    }
    return list;
  }, [today]);

  const atFirstMonth = isSameMonth(view, earliest);
  const atLastMonth = isSameMonth(view, today);

  const setTriggerRef = (node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    if (typeof buttonRef === 'function') buttonRef(node);
    else if (buttonRef) {
      (buttonRef as { current: HTMLButtonElement | null }).current = node;
    }
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <button
          ref={setTriggerRef}
          id={id}
          type="button"
          disabled={disabled}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            AUTH_INPUT,
            'flex items-center justify-between gap-3 text-left',
            invalid && 'ring-1 ring-danger-light/70',
          )}
        >
          <span
            id={valueId}
            className={cn('truncate', !selected && 'text-white/35')}
          >
            {selected
              ? format(selected, 'MMMM d, yyyy')
              : 'Select your birthday'}
          </span>
          <CalendarDays aria-hidden className="size-4 shrink-0 text-white/55" />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal container={container ?? undefined}>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label="Choose your birthday"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            focusHighlightedDay();
          }}
          className="z-50 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border bg-[#1b1b1f] p-3 text-white shadow-[0_24px_48px_-16px_rgba(0,0,0,0.85)] outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
          // `.dashboard-root` resets border colours: set this one inline.
          style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={NAV_BUTTON}
              disabled={atFirstMonth}
              aria-label="Previous month"
              onClick={() =>
                setFocused((current) => clamp(addMonths(current, -1)))
              }
            >
              <ChevronLeft aria-hidden className="size-4" />
            </button>

            <div className="flex min-w-0 flex-1 justify-center gap-1.5">
              <label htmlFor={monthId} className="sr-only">
                Month
              </label>
              <select
                id={monthId}
                className={cn(SELECT, 'flex-1')}
                value={view.getMonth()}
                onChange={(event) =>
                  setFocused((current) =>
                    clamp(setMonth(current, Number(event.target.value))),
                  )
                }
              >
                {MONTH_NAMES.map((name, month) => (
                  <option
                    key={name}
                    value={month}
                    disabled={
                      view.getFullYear() === today.getFullYear() &&
                      month > today.getMonth()
                    }
                  >
                    {name}
                  </option>
                ))}
              </select>
              <label htmlFor={yearId} className="sr-only">
                Year
              </label>
              <select
                id={yearId}
                className={SELECT}
                value={view.getFullYear()}
                onChange={(event) =>
                  setFocused((current) =>
                    clamp(setYear(current, Number(event.target.value))),
                  )
                }
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className={NAV_BUTTON}
              disabled={atLastMonth}
              aria-label="Next month"
              onClick={() =>
                setFocused((current) => clamp(addMonths(current, 1)))
              }
            >
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>

          <span id={gridLabelId} className="sr-only" aria-live="polite">
            {format(view, 'MMMM yyyy')}
          </span>
          <table
            ref={gridRef}
            role="grid"
            aria-labelledby={gridLabelId}
            className="mt-3 w-full border-collapse"
          >
            <thead>
              <tr>
                {WEEKDAYS.map((weekday) => (
                  <th
                    key={weekday.long}
                    scope="col"
                    abbr={weekday.long}
                    className="pb-1 text-center text-xs font-normal text-white/40"
                  >
                    {weekday.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0].getTime()}>
                  {week.map((day) => {
                    if (!isSameMonth(day, view)) {
                      return <td key={day.getTime()} role="gridcell" />;
                    }
                    const isSelected = selected
                      ? isSameDay(day, selected)
                      : false;
                    const isToday = isSameDay(day, today);
                    return (
                      <td
                        key={day.getTime()}
                        role="gridcell"
                        aria-selected={isSelected}
                        className="p-0.5 text-center"
                      >
                        <button
                          type="button"
                          tabIndex={isSameDay(day, focused) ? 0 : -1}
                          disabled={day > today}
                          aria-label={format(day, 'EEEE, MMMM d, yyyy')}
                          aria-current={isToday ? 'date' : undefined}
                          onClick={() => choose(day)}
                          onKeyDown={onDayKeyDown}
                          className={cn(
                            'inline-flex size-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:pointer-events-none disabled:text-white/20',
                            isSelected
                              ? 'bg-white font-medium text-black'
                              : 'text-white/80 hover:bg-white/[0.08] hover:text-white',
                            isToday && !isSelected && 'ring-1 ring-white/25',
                          )}
                        >
                          {day.getDate()}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};
