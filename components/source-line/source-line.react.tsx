import type { ReactNode } from "react";
import { AwayLink } from "../link/link.react.tsx";

// A figure's source, under it: "Source: stripe.com ↗", or "Source: stripe.com, read October 2026 ↗"
// when the site dates its reading. Every statistic names where it came from, as a link to that page.

// The name a source line shows for an address: its host, without "www.".
export function citation(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

export interface SourceLineProps {
  href: string;
  // When it was read: "October 2026". Omit it and the line names only the source.
  read?: ReactNode;
  // The source's name. Default: the address's host.
  name?: ReactNode;
}

export function SourceLine({ href, read, name }: SourceLineProps) {
  return (
    <p className="cap-source-line">
      <AwayLink href={href}>
        Source: {name ?? citation(href)}
        {read != null ? <>, read {read}</> : null}
      </AwayLink>
    </p>
  );
}
