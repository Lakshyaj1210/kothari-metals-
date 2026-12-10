export interface ParsedPhone {
  label: string;
  href: string;
}

/**
 * Normalizes an Indian display phone number (e.g. "+91-33-40220700", "022-27401452")
 * to an E.164 tel: href ("tel:+913340220700", "tel:+912227401452").
 */
function toE164Href(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  if (trimmed.startsWith('+') || (digits.startsWith('91') && digits.length >= 12)) {
    return `tel:+${digits}`;
  }

  // Drop leading STD trunk '0' (e.g. 022-27401452 -> +912227401452)
  const national = digits.startsWith('0') ? digits.slice(1) : digits;
  return `tel:+91${national}`;
}

/**
 * Parses corporate phone display strings into one or more individual tappable links.
 * Handles parenthetical notes ("+91-33-40220700 (30 lines)"),
 * trailing digit suffixes ("+91-33-24566921/22", "+91-44-25590200 / 3153"),
 * and equal-length alternate numbers ("+91-124-4010524 / 4222234").
 */
export function parsePhones(display: string): ParsedPhone[] {
  const noteMatch = /\(([^)]+)\)/.exec(display);
  const note = noteMatch ? ` (${noteMatch[1]!.trim()})` : '';
  const core = display.replace(/\([^)]*\)/g, '').trim();
  if (!core) return [];

  const parts = core
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    const first = parts[0] ?? core;
    const href = toE164Href(first);
    return href ? [{ label: `${first}${note}`, href }] : [];
  }

  const base = parts[0]!;
  // Split first number into STD/country prefix + trailing local subscriber digits
  const match = /^(.*?[- ])(\d+)$/.exec(base);
  const prefix = match?.[1] ?? '';
  const localDigits = match?.[2] ?? base.replace(/\D/g, '');

  return parts
    .map((part, idx) => {
      if (idx === 0) {
        return {
          label: `${base}${note}`,
          href: toE164Href(base),
        };
      }

      const suffixDigits = part.replace(/\D/g, '');
      let resolved: string;
      if (part.startsWith('+') || part.startsWith('0') || /[- ]/.test(part)) {
        resolved = part;
      } else if (suffixDigits.length < localDigits.length) {
        const mergedLocal =
          localDigits.slice(0, localDigits.length - suffixDigits.length) + suffixDigits;
        resolved = `${prefix}${mergedLocal}`;
      } else {
        resolved = `${prefix}${suffixDigits}`;
      }

      return {
        label: resolved,
        href: toE164Href(resolved),
      };
    })
    .filter((item) => item.href.length > 0);
}
