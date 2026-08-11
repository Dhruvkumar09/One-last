import type { ReactNode } from 'react';

export function Sheet({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/72 backdrop-blur-sm">
      <button type="button" aria-label="Close" onClick={onClose} className="h-14 w-full shrink-0" />
      <div className="glass animate-rise flex min-h-0 flex-1 flex-col rounded-t-3xl">
        <div className="safe-top flex items-center justify-between px-5 pt-4 pb-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="glass-flat rounded-full px-3.5 py-1.5 text-sm text-white/75 active:scale-95"
          >
            Done
          </button>
        </div>
        <div className="scroll-area min-h-0 flex-1 px-5 pb-6">{children}</div>
        {footer && <div className="safe-bottom border-t border-white/10 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5 first:mt-1">
      <h3 className="mb-2 text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">{title}</h3>
      <div className="glass-flat divide-y divide-white/8 rounded-2xl">{children}</div>
    </section>
  );
}

export function Row({
  label,
  hint,
  children,
  onClick,
}: {
  label: string;
  hint?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const content = (
    <>
      <div className="min-w-0 flex-1 pr-3">
        <div className="text-sm font-medium text-white/90">{label}</div>
        {hint && <div className="mt-0.5 text-xs leading-snug text-white/45">{hint}</div>}
      </div>
      {children}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="flex w-full items-center px-4 py-3 text-left active:bg-white/5">
        {content}
      </button>
    );
  }
  return <div className="flex items-center px-4 py-3">{content}</div>;
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6.5 w-11 shrink-0 rounded-full transition-colors ${on ? '' : 'bg-white/15'}`}
      style={on ? { background: 'linear-gradient(120deg, var(--accent-from), var(--accent-to))' } : undefined}
    >
      <span
        className="absolute top-0.75 h-5 w-5 rounded-full bg-white shadow transition-transform"
        style={{ transform: on ? 'translateX(22px)' : 'translateX(3px)' }}
      />
    </button>
  );
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  label,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <div className="flex w-36 shrink-0 items-center gap-2">
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full"
      />
      <span className="w-9 text-right text-xs tabular-nums text-white/55">{value}</span>
    </div>
  );
}

export function Choice<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className="glass-flat max-w-[52%] shrink-0 rounded-xl px-3 py-1.5 text-sm text-white/90 outline-none"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} className="bg-[#12142a]">
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled,
  full,
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  full?: boolean;
}) {
  const base = `rounded-xl px-4 py-2.5 text-sm font-medium transition active:scale-[0.98] disabled:opacity-40 ${full ? 'w-full' : ''}`;
  if (variant === 'primary') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${base} text-white shadow-lg`}
        style={{ background: 'linear-gradient(120deg, var(--accent-from), var(--accent-to))' }}
      >
        {children}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} glass-flat ${variant === 'danger' ? 'text-rose-300' : 'text-white/80'}`}
    >
      {children}
    </button>
  );
}
