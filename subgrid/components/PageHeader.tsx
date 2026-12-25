import type { ReactNode } from "react";

export function PageHeader({
  kicker,
  title,
  lead,
  actions,
}: {
  kicker: string;
  title: string;
  lead: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header__copy">
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="page-header__lead">{lead}</p>
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  );
}
