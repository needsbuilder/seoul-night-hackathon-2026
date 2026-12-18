/** Shared button and field styles built only from design tokens. */
const base =
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const btn = {
  primary: `${base} bg-ink px-4 py-2.5 text-surface hover:bg-ink-2`,
  secondary: `${base} border border-line-strong bg-surface px-4 py-2.5 text-ink hover:bg-sunken`,
  accent: `${base} bg-accent px-4 py-2.5 text-surface hover:bg-ink`,
  nightPrimary: `${base} bg-accent-bright px-3.5 py-2 text-night hover:bg-night-ink`,
  nightSecondary: `${base} border border-night-line bg-night-2 px-3.5 py-2 text-night-ink hover:bg-night-3`,
};

export const field =
  "w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";
