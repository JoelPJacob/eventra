import { Fragment } from 'react';

/*
 * Renders the small text format used by the policy pages (see data/legal.js):
 *   ## Heading   ### Sub-heading   - bullet   1. numbered   **bold**   blank line = new paragraph
 * Everything becomes React elements. Raw HTML is never inserted, so admin-entered text can't run scripts.
 * `vars` fills {{placeholders}}.
 */
export function fillVars(text, vars = {}) {
  return text.replace(/\{\{(\w+)\}\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== '' ? String(vars[k]) : m));
}

const inline = (t) =>
  t.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i} className="font-semibold text-zinc-900">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );

export default function RichText({ text = '', vars }) {
  const lines = fillVars(text, vars).replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) blocks.push({ t: 'p', text: para.join(' ') });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    const h = line.match(/^(#{2,3})\s+(.*)$/);
    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    if (!line) { flushPara(); flushList(); }
    else if (h) { flushPara(); flushList(); blocks.push({ t: h[1].length === 2 ? 'h2' : 'h3', text: h[2] }); }
    else if (ul || ol) {
      flushPara();
      const t = ul ? 'ul' : 'ol';
      if (!list || list.t !== t) { flushList(); list = { t, items: [] }; }
      list.items.push((ul || ol)[1]);
    } else { flushList(); para.push(line); }
  }
  flushPara();
  flushList();

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-zinc-600">
      {blocks.map((b, i) => {
        if (b.t === 'h2') return <h2 key={i} className="pt-4 text-xl font-bold text-zinc-900">{inline(b.text)}</h2>;
        if (b.t === 'h3') return <h3 key={i} className="pt-2 text-base font-semibold text-zinc-900">{inline(b.text)}</h3>;
        if (b.t === 'p') return <p key={i}>{inline(b.text)}</p>;
        const L = b.t === 'ul' ? 'ul' : 'ol';
        return (
          <L key={i} className={b.t === 'ul' ? 'list-disc space-y-1.5 pl-5 marker:text-brand-500' : 'list-decimal space-y-1.5 pl-5 marker:text-brand-600'}>
            {b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}
          </L>
        );
      })}
    </div>
  );
}

/** Placeholder values for policy text, from the Super Admin's settings. */
export const legalVars = (settings) => ({
  company: settings.company.legalName,
  email: settings.company.supportEmail,
  phone: settings.company.supportPhone,
  address: settings.company.address,
  website: settings.company.website,
  grievanceOfficer: settings.company.grievanceOfficer,
  cancellationHours: settings.booking.cancellationHours,
});
