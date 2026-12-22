/**
 * F136: what a site is for, and the free templates that fit. "Something
 * else" (and "See all") shows every template. A test keeps every free
 * template in at least one kind.
 */
export interface SiteKind {
  id: string;
  label: string;
  /** Template ids, best fit first; empty: all of them. */
  fits: string[];
}

export const siteKinds: SiteKind[] = [
  { id: "food", label: "Food and drink", fits: ["bistro", "corner"] },
  { id: "travel", label: "Places to stay and events", fits: ["stay", "gather"] },
  { id: "health", label: "Health and care", fits: ["clinic", "community"] },
  { id: "trades", label: "Trades and services", fits: ["trades", "signal"] },
  { id: "advice", label: "Law, money and advice", fits: ["counsel", "harbour"] },
  { id: "portfolio", label: "Portfolio or studio", fits: ["portfolio", "showcase", "harbour"] },
  { id: "learning", label: "Courses, clubs and charities", fits: ["academy", "community"] },
  { id: "product", label: "App or product", fits: ["launch", "signal"] },
  { id: "writing", label: "Writing or a newsletter", fits: ["writer"] },
  { id: "other", label: "Something else", fits: [] },
];

/** Who each template is for, in a few words (its own description says more). */
const audiences: Record<string, string> = {
  academy: "Schools, tutors and workshops",
  bistro: "Restaurants and wine bars",
  clinic: "Physios, dentists and small clinics",
  community: "Charities, gardens and clubs",
  corner: "Bakeries, cafés and shops",
  counsel: "Law, tax and advice",
  gather: "Fairs, festivals and conferences",
  harbour: "Architects and calm studios",
  launch: "Apps and software",
  portfolio: "Freelance designers",
  showcase: "Photographers",
  signal: "Agencies and live events",
  stay: "Guesthouses and small hotels",
  trades: "Plumbers, electricians and builders",
  writer: "Newsletters and essays",
};
export const audienceOf = (id: string): string | null => audiences[id] ?? null;

/** The template ids to offer for a kind, out of the ones there are. */
export function fitting(kind: SiteKind, available: string[]): string[] {
  const fits = kind.fits.filter((id) => available.includes(id));
  return fits.length ? fits : available;
}
