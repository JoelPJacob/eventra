import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

/*
 * Branded dropdown that replaces the native <select>, whose open list is drawn by the
 * OS and can't be styled.
 *
 *   <Select value={v} onChange={setV} options={[{ value: 'a', label: 'A' }, 'B']} />
 *
 * Options may be strings or { value, label }. onChange receives the value, not an event.
 * The menu is rendered in a portal with fixed positioning so it isn't clipped by
 * scrolling containers such as <Modal>. Keyboard: ↑ ↓ Home End Enter Space Esc Tab,
 * and typing a letter jumps to the next matching option.
 */
export default function Select({ value, onChange, options, className, placeholder = 'Select…', 'aria-label': ariaLabel, id }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const selected = opts.find((o) => o.value === value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const listId = useId();

  const place = () => {
    const r = btnRef.current.getBoundingClientRect();
    const menuH = Math.min(opts.length * 40 + 12, 288);
    const below = window.innerHeight - r.bottom;
    const up = below < menuH + 12 && r.top > below;
    setPos({ left: r.left, width: r.width, ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) });
  };

  const openMenu = () => {
    place();
    setActive(Math.max(0, opts.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const close = (focus = true) => {
    setOpen(false);
    if (focus) btnRef.current?.focus();
  };
  const choose = (i) => {
    if (opts[i]) onChange(opts[i].value);
    close();
  };

  // Close on outside click, and follow the button when the page scrolls or resizes.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!btnRef.current?.contains(e.target) && !menuRef.current?.contains(e.target)) close(false);
    };
    const onMove = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      place();
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', onMove, true);
      window.removeEventListener('resize', onMove);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // The menu can be wider than the button: shift it left if it would run off-screen.
  useLayoutEffect(() => {
    if (!open || !pos || !menuRef.current) return;
    const { width } = menuRef.current.getBoundingClientRect();
    const maxLeft = window.innerWidth - width - 8;
    if (pos.left > maxLeft) setPos((p) => ({ ...p, left: Math.max(8, maxLeft) }));
  }, [open, pos]);

  // Keep the highlighted option in view.
  useLayoutEffect(() => {
    if (open) menuRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    const last = opts.length - 1;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') close(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(last, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(last); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const order = [...opts.keys()].map((n) => (active + 1 + n) % opts.length);
      const hit = order.find((n) => String(opts[n].label).toLowerCase().startsWith(k));
      if (hit !== undefined) setActive(hit);
    }
  };

  return (
    <>
      <button
        ref={btnRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cn('input flex items-center justify-between gap-2 text-left', open && 'border-brand-500 ring-4 ring-brand-500/15', className)}
      >
        <span className={cn('truncate', !selected && 'text-zinc-400')}>{selected ? selected.label : placeholder}</span>
        <ChevronDown className={cn('size-4 shrink-0 text-zinc-500 transition-transform', open && 'rotate-180 text-brand-600')} />
      </button>

      {open && pos && createPortal(
        <ul
          ref={menuRef}
          id={listId}
          role="listbox"
          style={{ left: pos.left, top: pos.top, bottom: pos.bottom, minWidth: pos.width }}
          className="fixed z-[70] max-h-72 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl shadow-zinc-900/10 animate-fade-in"
        >
          {opts.map((o, i) => {
            const isSel = o.value === value;
            return (
              <li
                key={o.value}
                data-i={i}
                role="option"
                aria-selected={isSel}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors',
                  i === active ? 'bg-brand-50 text-brand-700' : 'text-zinc-700',
                  isSel && 'font-semibold text-brand-700',
                )}
              >
                {o.label}
                {isSel ? <Check className="size-4 text-brand-600" /> : <span className="size-4" />}
              </li>
            );
          })}
        </ul>,
        document.body,
      )}
    </>
  );
}
