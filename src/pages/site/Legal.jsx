import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import RichText, { legalVars } from '../../components/RichText';
import { useStore } from '../../store/StoreContext';
import { LEGAL_DOCS } from '../../data/legal';
import { APP_NAME } from '../../config';
import { cn } from '../../lib/utils';

/** Public policy page (Terms, Privacy, Refund). Content is edited in Admin → Policies. */
export default function Legal({ doc }) {
  const { settings } = useStore();
  const page = settings.legal[doc];

  useEffect(() => {
    document.title = `${page.title} · ${APP_NAME}`;
    return () => { document.title = APP_NAME; };
  }, [page.title]);

  return (
    <div className="container-x grid gap-10 py-10 md:py-14 lg:grid-cols-[220px_1fr]">
      <nav className="flex gap-2 overflow-x-auto lg:sticky lg:top-32 lg:flex-col lg:self-start">
        {LEGAL_DOCS.map((d) => (
          <NavLink
            key={d.id}
            to={d.path}
            className={({ isActive }) => cn('whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition', isActive ? 'bg-brand-50 text-brand-700' : 'text-zinc-600 hover:bg-zinc-100')}
          >
            {d.label}
          </NavLink>
        ))}
      </nav>
      <article className="max-w-3xl">
        <h1 className="text-3xl font-bold md:text-4xl">{page.title}</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Last updated {new Date(page.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <div className="mt-8">
          <RichText text={page.body} vars={legalVars(settings)} />
        </div>
      </article>
    </div>
  );
}
