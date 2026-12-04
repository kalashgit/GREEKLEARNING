import { ROLE_LABEL, ROLE_STYLE, type Role } from '../lib/lexicon';

export function Legend() {
  const roles: Role[] = ['verb', 'body', 'possessive', 'article', 'prep'];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/60 dark:text-white/60">
      {roles.map(r => (
        <span key={r} className="flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 rounded-sm border ${ROLE_STYLE[r]}`} />{ROLE_LABEL[r]}
        </span>
      ))}
    </div>
  );
}
