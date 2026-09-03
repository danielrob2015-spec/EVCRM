export function customerTitle(name: string, city: string | null | undefined): string {
  if (!city) return name;
  if (name.toLowerCase().includes(city.toLowerCase())) return name;
  return `${name} ${city}`;
}

export const VISIT_KIND_LABELS: Record<string, string> = {
  in_person: "In person",
  phone: "Phone",
  email: "Email",
};

export function visitKindLabel(kind: string): string {
  return VISIT_KIND_LABELS[kind] ?? kind;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function digitsOnly(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export function telHref(phone: string): string {
  return `tel:${digitsOnly(phone)}`;
}

export function smsHref(phone: string): string {
  return `sms:${digitsOnly(phone)}`;
}

export function mailHref(email: string): string {
  return `mailto:${email}`;
}

export function mapsHref(name: string, city: string, state: string): string {
  const q = encodeURIComponent([name, city, state].filter(Boolean).join(", "));
  return `https://maps.google.com/?q=${q}`;
}

export function vCard(opts: {
  name: string;
  org?: string;
  title?: string;
  phone?: string;
  email?: string;
}): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${opts.name}`,
    opts.org ? `ORG:${opts.org}` : "",
    opts.title ? `TITLE:${opts.title}` : "",
    opts.phone ? `TEL;TYPE=CELL:${opts.phone}` : "",
    opts.email ? `EMAIL:${opts.email}` : "",
    "END:VCARD",
  ].filter(Boolean);
  return lines.join("\n");
}
