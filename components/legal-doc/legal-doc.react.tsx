import { useId, type ReactNode } from "react";
import { formatDate } from "../time/time.ts";
import { RichText } from "../trusted-html/trusted-html.react.tsx";

// A legal or policy page (legal-doc.md). The numbers and contents come from the one `sections` list, so they cannot drift apart.

// A section's text is `body` (React) or `html` (trusted markup the site's own server wrote, such as Prelum's privacy page, never visitor text; it renders through RichText, which does not sanitize);
// `html` wins when both are given.
export interface LegalSection {
  id: string;
  title: string;
  body?: ReactNode;
  html?: string;
}

export interface LegalDocProps {
  title: ReactNode;
  // The day the text last changed, YYYY-MM-DD; the sitemap's lastmod should match.
  updated: string;
  sections: readonly LegalSection[];
  intro?: ReactNode;
  outro?: ReactNode;
  contentsLabel?: string;
  updatedLabel?: string;
  headingLevel?: "h1" | "h2";
  className?: string;
}

export function updatedWords(updated: string): string {
  return formatDate(updated) ?? updated;
}

export function LegalDoc(props: LegalDocProps) {
  const {
    title,
    updated,
    sections,
    intro,
    outro,
    contentsLabel = "Contents",
    updatedLabel = "Last updated",
    headingLevel: H = "h1",
    className,
  } = props;
  const contentsId = useId();
  const S = H === "h1" ? "h2" : "h3";
  return (
    <article className={className ? `cap-legal ${className}` : "cap-legal"}>
      <header className="cap-legal-head">
        <H className="cap-legal-title">{title}</H>
        <p className="cap-legal-updated">
          {updatedLabel} <time dateTime={updated}>{updatedWords(updated)}</time>
        </p>
      </header>
      {intro ? <div className="cap-legal-intro">{intro}</div> : null}
      {sections.length > 1 ? (
        <nav className="cap-legal-contents" aria-labelledby={contentsId}>
          <S id={contentsId} className="cap-legal-contents-title">
            {contentsLabel}
          </S>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <ol className="cap-legal-sections">
        {sections.map((s, i) => (
          <li key={s.id}>
            <section aria-labelledby={s.id}>
              <S id={s.id} className="cap-legal-section-title">
                <span className="cap-legal-num">{i + 1}.</span> {s.title}
              </S>
              <div className="cap-legal-body">
                {s.html === undefined ? s.body : <RichText html={s.html} />}
              </div>
            </section>
          </li>
        ))}
      </ol>
      {outro ? <div className="cap-legal-outro">{outro}</div> : null}
    </article>
  );
}
