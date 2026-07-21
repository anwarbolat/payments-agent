import type { ReactNode } from "react";
import Link from "carbon-react/lib/components/link";

/** Matches emails and UK-style spaced phone numbers in chat copy */
const LINKABLE_CONTACT =
  /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(0\d{2,4}\s\d{3}\s\d{3,4})/g;

/**
 * Turns email addresses and phone numbers in plain chat text into Carbon links
 * (`mailto:` / `tel:`). Everything else stays as text, including newlines via CSS.
 */
export function linkifyMessageContent(content: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  LINKABLE_CONTACT.lastIndex = 0;

  while ((match = LINKABLE_CONTACT.exec(content)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(content.slice(lastIndex, match.index));
    }

    const email = match[1];
    const phone = match[2];

    if (email) {
      nodes.push(
        <Link
          key={`email-${key++}`}
          href={`mailto:${email}`}
          className="sage-copilot-message__contact-link"
        >
          {email}
        </Link>
      );
    } else if (phone) {
      const telHref = `tel:${phone.replace(/\s+/g, "")}`;
      nodes.push(
        <Link
          key={`phone-${key++}`}
          href={telHref}
          className="sage-copilot-message__contact-link"
        >
          {phone}
        </Link>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    nodes.push(content.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : [content];
}
